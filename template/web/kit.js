// kit.js — low-poly storybook kit (three.js). Every model: origin at ground centre, facing +x.
// One vertex-coloured material for almost everything keeps the draw calls and shader switches low.
import * as THREE from 'three';

export const C = {
  sand: 0xE9C27A, sandHi: 0xF4D9A0, sandLo: 0xD3A45E, stone: 0xEAD9B2, stone2: 0xDDC79A, ochre: 0xD9A45F, clay: 0xC98556,
  white: 0xF6EFE2, roof: 0xC9AF83, wood: 0x8A5A34, dark: 0x3F2A1D, teal: 0x2FA39A, blue: 0x3F7FBF, crimson: 0xB8383B, indigo: 0x3B4A9A,
  green: 0x4C9A62, leaf: 0x3F8F57, trunk: 0x8B6B43, camel: 0xCFA66B, camel2: 0xB98D55, gold: 0xF7B500, water: 0x2E8FB3, bread: 0xC98A3C,
};
export const SKIN = [0x5C3D2B, 0x74503A, 0x8D5E3F, 0xB07A4E, 0xC99466];
export const ROBES = [0x3B4A9A, 0xB8383B, 0x2FA39A, 0xF6EFE2, 0xE09A2B, 0x7A4FA0, 0x2F6FB8, 0x4C9A62, 0xD9664A, 0xEADFC8];

export const MAT = new THREE.MeshLambertMaterial({ vertexColors: true });
export const GOLD = new THREE.MeshLambertMaterial({ color: 0xF7B500, emissive: 0xA86A00, emissiveIntensity: 0.55 });
export const SACK = new THREE.MeshLambertMaterial({ color: 0xE2B24A, emissive: 0x8A5600, emissiveIntensity: 0.45 });
export const SACK_EMPTY = new THREE.MeshLambertMaterial({ color: 0x9C8E78 });

export function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export function M(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
  return new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
}
// geometry builder: merges primitives into one flat-shaded, vertex-coloured mesh
export class GB {
  constructor() { this.p = []; this.c = []; }
  add(geo, color, m) {
    const g = geo.index ? geo.toNonIndexed() : geo; if (m) g.applyMatrix4(m);
    const a = g.attributes.position.array, col = new THREE.Color(color);
    for (let i = 0; i < a.length; i += 3) { this.p.push(a[i], a[i + 1], a[i + 2]); this.c.push(col.r, col.g, col.b); }
    return this;
  }
  box(w, h, d, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { return this.add(new THREE.BoxGeometry(w, h, d), color, M(x, y, z, rx, ry, rz)); }
  cyl(rt, rb, h, n, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { return this.add(new THREE.CylinderGeometry(rt, rb, h, n), color, M(x, y, z, rx, ry, rz)); }
  cone(r, h, n, color, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { return this.add(new THREE.ConeGeometry(r, h, n), color, M(x, y, z, rx, ry, rz)); }
  ball(r, det, color, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) { return this.add(new THREE.IcosahedronGeometry(r, det), color, M(x, y, z, 0, 0, 0, sx, sy, sz)); }
  dome(r, color, x = 0, y = 0, z = 0) { return this.add(new THREE.SphereGeometry(r, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), color, M(x, y, z)); }
  geo() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.computeVertexNormals(); return g;
  }
  mesh(mat = MAT) { const m = new THREE.Mesh(this.geo(), mat); m.castShadow = true; m.receiveShadow = true; return m; }
}

// ───────── people
export function person(o = {}) {
  // options: robe, skin, hat, sash, crown, bigHat, scroll; 18th-century London: wig, tricorn, dress, bonnet, collar, paper, noHat
  // Silicon Valley (episode 4): toque (chef's hat), apron, shirt (colour of the shirt opening), tie, mic, cam, badge, short (short hair colour) for modern people
  // Yap, 1903 (episode 3): bare (skin-coloured chest, robe = skirt), hair, helmet (pith helmet colour), flower (hair flower colour)
  const b = new GB(), robe = o.robe ?? 0x3B4A9A, skin = o.skin ?? 0x8D5E3F, hat = o.hat ?? 0xF6EFE2;
  if (o.bare) { b.cyl(0.21, 0.3, 0.6, 7, skin, 0, 0.87, 0); b.cyl(0.3, 0.47, 0.62, 7, robe, 0, 0.31, 0); }
  else if (o.dress) b.cyl(0.2, 0.62, 1.15, 8, robe, 0, 0.575, 0); else b.cyl(0.2, 0.46, 1.15, 7, robe, 0, 0.575, 0);
  if (o.hair) { b.ball(0.3, 1, o.hair, -0.04, 1.52, 0, 1, 0.78, 1.04); if (o.flower) b.ball(0.08, 0, o.flower, 0.02, 1.62, 0.25); }
  if (o.short) b.ball(0.29, 1, o.short, -0.08, 1.56, 0, 0.92, 0.6, 1.02);   // short modern hair: leaves the face clear
  if (o.helmet) { b.ball(0.31, 1, o.helmet, 0, 1.62, 0, 1.05, 0.72, 1.05); b.cyl(0.47, 0.47, 0.04, 10, o.helmet, 0, 1.6, 0); b.cyl(0.29, 0.29, 0.05, 8, 0x8A6A3A, 0, 1.64, 0); }
  if (o.sash) b.cyl(0.3, 0.33, 0.14, 7, o.sash, 0, 0.78, 0);
  if (o.collar) b.cyl(0.22, 0.25, 0.1, 7, o.collar, 0, 1.12, 0);
  b.ball(0.28, 1, skin, 0, 1.43, 0);
  if (o.wig) { b.ball(0.32, 1, o.wig, -0.03, 1.56, 0, 1, 0.72, 1.06); b.ball(0.16, 1, o.wig, -0.06, 1.28, 0.27, 1, 1.55, 0.9); b.ball(0.16, 1, o.wig, -0.06, 1.28, -0.27, 1, 1.55, 0.9); b.ball(0.2, 1, o.wig, -0.22, 1.3, 0, 1, 1.45, 1.2); }
  if (o.crown) { b.cyl(0.25, 0.23, 0.2, 6, C.gold, 0, 1.74, 0); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; b.cone(0.06, 0.16, 4, C.gold, Math.cos(a) * 0.22, 1.9, Math.sin(a) * 0.22); } }
  else if (o.tricorn) { b.cone(0.5, 0.2, 3, o.tricorn, 0, 1.8 + (o.wig ? 0.04 : 0), 0, 0, Math.PI / 2, 0); b.cyl(0.21, 0.25, 0.2, 7, o.tricorn, 0, 1.86 + (o.wig ? 0.04 : 0), 0); }
  else if (o.bonnet) { b.ball(0.33, 1, o.bonnet, -0.04, 1.56, 0, 1.05, 0.72, 1.05); b.cyl(0.42, 0.42, 0.04, 9, o.bonnet, 0.02, 1.62, 0); }
  else if (o.bigHat) { b.ball(0.34, 1, hat, 0, 1.66, 0, 1, 0.62, 1); }
  else if (o.toque) { b.cyl(0.25, 0.23, 0.42, 8, 0xFFFFFF, 0, 1.8, 0); b.ball(0.33, 1, 0xFFFFFF, 0, 2.08, 0, 1, 0.7, 1); }
  else if (o.cowboy) { b.cyl(0.6, 0.6, 0.05, 12, o.cowboy, 0, 1.64, 0); b.cyl(0.25, 0.3, 0.36, 9, o.cowboy, 0, 1.83, 0); b.cyl(0.305, 0.305, 0.08, 9, o.band ?? 0x3A2A1E, 0, 1.7, 0); b.box(0.2, 0.06, 0.34, o.cowboy, 0, 2.02, 0); }   // episode 8: a cowboy hat (Texas, 1970s)
  else if (!o.wig && !o.noHat && !o.hair && !o.short && !o.helmet) b.cyl(0.29, 0.31, 0.18, 7, hat, 0, 1.64, 0);
  // Silicon Valley, 2026 (episode 4): shirt opening, tie, apron, a reporter's microphone, a shoulder camera, a lanyard badge
  if (o.shirt) b.box(0.07, 0.34, 0.2, o.shirt, 0.2, 1.0, 0, 0, 0, 0.12);
  if (o.tie) b.box(0.05, 0.32, 0.07, o.tie, 0.235, 0.96, 0, 0, 0, 0.12);
  if (o.apron) b.box(0.07, 0.86, 0.46, 0xFBF8F2, 0.36, 0.55, 0, 0, 0, 0.2);
  if (o.mic) { b.cyl(0.025, 0.025, 0.26, 5, 0x2A2A2A, 0.42, 1.2, 0.12, 0, 0, -0.3); b.ball(0.07, 0, 0x3A3A3A, 0.46, 1.33, 0.12); }
  if (o.cam) { b.box(0.62, 0.34, 0.3, 0x2E3238, 0.1, 1.5, 0.3); b.cyl(0.1, 0.12, 0.16, 8, 0x1A1C20, 0.46, 1.5, 0.3, 0, 0, Math.PI / 2); }
  if (o.badge) b.box(0.04, 0.16, 0.11, 0xF2F2F2, 0.24, 0.82, -0.08);
  if (o.scroll) { b.cyl(0.07, 0.07, 0.6, 6, 0xFBF3DF, 0.36, 0.95, 0, Math.PI / 2, 0, 0); b.cone(0.03, 0.42, 4, 0xFFFFFF, 0.42, 1.25, 0.18, 0, 0, -0.5); }
  if (o.paper) b.box(0.05, 0.4, 0.3, 0xFBF6E8, 0.36, 1.62, 0.18, 0, 0, -0.25);
  if (o.phone) { b.box(0.05, 0.3, 0.16, 0x22262E, 0.34, 1.42, 0.2, 0, 0, -0.2); b.box(0.06, 0.24, 0.12, 0x7FD3FF, 0.37, 1.43, 0.2, 0, 0, -0.2); b.box(0.24, 0.1, 0.1, o.robe ?? 0x3B4A9A, 0.22, 1.25, 0.2, 0, 0, 0.9); }   // episode 7: a trader looking at a phone (plain glowing screen)
  const m = b.mesh(); m.scale.setScalar(o.s ?? 1); return m;
}

// ───────── camel (legs and sacks are separate so they can move)
const LEG = new THREE.BoxGeometry(0.2, 1.4, 0.2).translate(0, -0.7, 0);
const SACKG = new THREE.IcosahedronGeometry(0.44, 1);
export function camel(o = {}) {
  const g = new THREE.Group(), col = o.color ?? C.camel, b = new GB();
  b.box(2.0, 0.86, 0.82, col, 0, 1.78, 0); b.cone(0.52, 0.75, 6, col, -0.12, 2.5, 0);
  b.box(0.34, 1.25, 0.34, col, 1.08, 2.36, 0, 0, 0, -0.5); b.box(0.66, 0.36, 0.38, col, 1.6, 2.96, 0); b.box(0.2, 0.2, 0.3, 0x3A2A1E, 1.9, 2.9, 0);
  b.box(0.1, 0.62, 0.1, col, -1.05, 1.6, 0, 0, 0, 0.25);
  b.box(1.05, 0.1, 0.96, o.cloth ?? C.crimson, -0.12, 2.24, 0); b.box(1.05, 0.5, 0.06, o.cloth ?? C.crimson, -0.12, 2.0, 0.44); b.box(1.05, 0.5, 0.06, o.cloth ?? C.crimson, -0.12, 2.0, -0.44);
  if (o.trim) { b.box(1.09, 0.08, 0.07, C.gold, -0.12, 1.78, 0.45); b.box(1.09, 0.08, 0.07, C.gold, -0.12, 1.78, -0.45); }
  const body = b.mesh(); g.add(body);
  const lm = new THREE.MeshLambertMaterial({ color: col });
  g.userData.legs = [[0.74, 0.27, 0], [0.74, -0.27, Math.PI], [-0.74, 0.27, Math.PI], [-0.74, -0.27, 0]].map(([x, z, ph]) => {
    const l = new THREE.Mesh(LEG, lm); l.position.set(x, 1.4, z); l.castShadow = true; l.userData.ph = ph; g.add(l); return l;
  });
  g.userData.sacks = [0.66, -0.66].map(z => { const s = new THREE.Mesh(SACKG, SACK); s.position.set(-0.12, 1.86, z); s.scale.set(1, 0.9, 0.82); s.castShadow = true; g.add(s); return s; });
  if (o.noSacks) g.userData.sacks.forEach(s => s.visible = false);
  g.userData.body = body;
  return g;
}

// ───────── town
export function building(w, h, d, o = {}) {
  // front (door side) faces +z when o.front = 1, -z when -1
  const b = new GB(), f = o.front ?? 1, col = o.color ?? C.stone, r = o.rand ?? Math.random;
  b.box(w, h, d, col, 0, h / 2, 0); b.box(w + 0.3, 0.34, d + 0.3, o.roof ?? C.roof, 0, h + 0.17, 0);
  for (let i = -1; i <= 1; i += 2) for (let j = -1; j <= 1; j += 2) b.box(0.5, 0.5, 0.5, o.roof ?? C.roof, i * (w / 2 - 0.1), h + 0.55, j * (d / 2 - 0.1));
  b.box(1.0, 1.8, 0.14, C.dark, (r() - 0.5) * (w - 2), 0.9, f * (d / 2 + 0.02));
  const rows = Math.max(1, Math.floor((h - 2.4) / 1.9)), cols = Math.max(1, Math.floor(w / 1.9));
  const win = [];
  for (let ry = 0; ry < rows; ry++) for (let cx = 0; cx < cols; cx++) {
    if (r() < 0.25) continue;
    const x = (cx - (cols - 1) / 2) * (w / cols), y = 2.9 + ry * 1.9;
    b.box(0.55, 0.8, 0.1, 0x5A4030, x, y, f * (d / 2 + 0.02)); win.push([x, y, f * (d / 2 + 0.09)]);
  }
  if (o.dome) { b.cyl(o.dome * 1.02, o.dome * 1.02, 0.5, 8, col, 0, h + 0.5, 0); b.dome(o.dome, o.domeColor ?? C.teal, 0, h + 0.7, 0); b.cone(0.12, 0.7, 4, C.gold, 0, h + 0.7 + o.dome + 0.25, 0); }
  if (o.awning) b.box(1.8, 0.1, 1.1, o.awning, 0, 2.25, f * (d / 2 + 0.5), f * 0.3, 0, 0);
  const m = b.mesh(); m.userData.win = win; return m;
}
export function minaret(h) {
  const b = new GB();
  b.cyl(0.85, 1.0, h * 0.62, 8, C.stone, 0, h * 0.31, 0); b.cyl(1.25, 1.1, 0.3, 8, C.stone2, 0, h * 0.62 + 0.15, 0);
  b.cyl(0.6, 0.7, h * 0.26, 8, C.white, 0, h * 0.62 + 0.3 + h * 0.13, 0); b.cyl(0.9, 0.8, 0.25, 8, C.stone2, 0, h * 0.88 + 0.42, 0);
  b.cone(0.62, h * 0.14, 8, C.teal, 0, h * 0.88 + 0.55 + h * 0.07, 0); b.ball(0.16, 0, C.gold, 0, h * 1.02 + 0.7, 0);
  return b.mesh();
}
export function stall(c1, c2, goods) {
  // counter faces +z (toward the street when placed on the north side)
  const b = new GB();
  b.box(2.6, 0.95, 1.0, C.wood, 0, 0.475, 0); b.box(2.8, 0.1, 1.2, 0xA9733F, 0, 1.0, 0);
  for (const x of [-1.25, 1.25]) for (const z of [-0.5, 0.55]) b.box(0.1, 2.5, 0.1, C.wood, x, 1.25, z);
  for (let i = 0; i < 6; i++) b.box(0.5, 0.08, 1.9, i % 2 ? c1 : c2, -1.25 + 0.25 + i * 0.5, 2.62, 0.25, 0.28, 0, 0);
  if (goods.length) for (let i = 0; i < 6; i++) b.ball(0.16, 0, goods[i % goods.length], -1.0 + i * 0.4, 1.2, -0.15 + (i % 2) * 0.22);
  return b.mesh();
}
export function palace() {
  const b = new GB();
  b.box(20, 9, 22, C.white, 12, 4.5, 0); b.box(20.5, 0.5, 22.5, C.stone2, 12, 9.25, 0);
  b.cyl(5.4, 5.4, 1.2, 10, C.white, 12, 9.9, 0); b.add(new THREE.SphereGeometry(5.2, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2), C.teal, M(12, 10.5, 0)); b.cone(0.3, 1.6, 5, C.gold, 12, 16.4, 0);
  for (const z of [-9.2, 9.2]) { b.box(4.4, 13, 4.4, C.stone, 3.4, 6.5, z); b.dome(2.2, C.teal, 3.4, 13, z); b.cone(0.16, 0.9, 4, C.gold, 3.4, 15.6, z); }
  for (let i = 0; i < 4; i++) b.box(1.3, 0.42, 13 - i * 0.6, C.stone2, -1.0 + i * 1.15, 0.21 + i * 0.42, 0);      // steps (x = -1 … 2.5)
  for (let i = 0; i < 6; i++) b.cyl(0.36, 0.42, 5.2, 7, C.stone, 2.0, 1.7 + 2.6, -5.5 + i * 2.2);
  b.box(1.2, 0.7, 13.4, C.stone2, 2.0, 7.25, 0); b.box(0.2, 4.6, 3.4, C.dark, 1.95, 4.0, 0);
  for (const z of [-3.4, 3.4]) b.box(0.08, 3.2, 1.3, C.crimson, 1.55, 5.2, z);
  return b.mesh();
}
export function pyramid(R, h) { const b = new GB(); b.cone(R, h, 4, C.sandLo, 0, h / 2 - 0.8, 0, 0, Math.PI / 4, 0); b.cone(R * 0.17, h * 0.17, 4, C.sandHi, 0, h * 0.915 - 0.8 + 0.02, 0, 0, Math.PI / 4, 0); return b.mesh(); }
export function tent(col) { const b = new GB(); b.cone(2.0, 2.5, 6, C.white, 0, 1.25, 0); b.cyl(2.03, 2.03, 0.35, 6, col, 0, 0.18, 0); b.cone(0.5, 0.5, 6, col, 0, 2.6, 0); b.box(0.06, 1.3, 0.8, C.dark, 1.5, 0.6, 0, 0, 0, 0.42); return b.mesh(); }
export function palm(h, r) {
  const b = new GB(); let x = 0;
  for (let i = 0; i < 4; i++) { b.cyl(0.2 - i * 0.02, 0.24 - i * 0.02, h / 4 + 0.05, 6, C.trunk, x, h / 8 + i * h / 4, 0, 0, 0, -0.07 * i); x += 0.12 * i; }
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 + r() * 0.5; b.box(2.2, 0.07, 0.55, i % 2 ? C.leaf : 0x57A866, x + Math.cos(a) * 0.95, h - 0.25, Math.sin(a) * 0.95, 0, -a, -0.45); }
  b.ball(0.3, 0, 0x6F4B2A, x, h - 0.1, 0);
  return b.mesh();
}
export function boat() {
  const b = new GB();
  b.box(3.4, 0.5, 1.0, C.wood, 0, 0.1, 0); b.box(0.9, 0.5, 0.7, C.wood, 1.9, 0.2, 0, 0, 0, 0.35); b.box(0.9, 0.5, 0.7, C.wood, -1.9, 0.2, 0, 0, 0, -0.35);
  b.cyl(0.06, 0.06, 3.6, 5, C.dark, 0.2, 2.0, 0); b.add(new THREE.ConeGeometry(1.5, 3.2, 3), C.white, M(-0.35, 2.3, 0, 0, 0.5, 0, 1, 1, 0.07));
  return b.mesh();
}
export function cloud(r) {
  const b = new GB(), n = 5 + Math.floor(r() * 4);
  for (let i = 0; i < n; i++) b.ball(2.2 + r() * 2.6, 1, 0xFFFFFF, (i - n / 2) * 2.6 + r() * 1.5, r() * 1.2, (r() - 0.5) * 3, 1, 0.6, 1);
  const m = new THREE.Mesh(b.geo(), new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.9 })); return m;
}
export const COIN = new THREE.CylinderGeometry(0.17, 0.17, 0.05, 8);
export const LOAF = new THREE.IcosahedronGeometry(0.2, 1);
export { SACKG };

// ───────── London, 1720 (episode 2)
// triangular prism (a pitched roof): ridge along x, length L, half-width hw, height hh, base at y = 0
export function prismGeo(L, hw, hh) {
  const x0 = -L / 2, x1 = L / 2, A = [x0, 0, -hw], B = [x0, 0, hw], Cc = [x0, hh, 0], D = [x1, 0, -hw], E = [x1, 0, hw], F = [x1, hh, 0], p = [];
  const q = (a, b, c, d) => p.push(...a, ...b, ...c, ...a, ...c, ...d);
  p.push(...A, ...B, ...Cc, ...E, ...D, ...F); q(B, E, F, Cc); q(D, A, Cc, F);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); return g;
}
// Georgian town house: ridge along x; door and windows on the +z side (o.front = 1) or the -z side (-1)
export function house(w, h, d, o = {}) {
  const b = new GB(), f = o.front ?? 1, r = o.rand ?? Math.random, col = o.color ?? 0xB8644A, trim = o.trim ?? 0xF3E9D6, rh = o.pitch ?? Math.min(2.8, d * 0.42);
  b.box(w, h, d, col, 0, h / 2, 0); b.box(w + 0.12, 0.26, d + 0.12, trim, 0, h - 0.13, 0);
  b.add(prismGeo(w + 0.4, d / 2 + 0.35, rh), o.roof ?? 0x5A5E6C, M(0, h, 0));
  for (const sx of [-1, 1]) if (r() < 0.8) b.box(0.7, 1.7, 0.9, o.chim ?? 0x8C4A36, sx * (w / 2 - 0.55), h + rh * 0.5, (r() - 0.5) * 0.8);
  const dx = (r() - 0.5) * Math.max(0, w - 2.6), fz = f * (d / 2);
  b.box(1.0, 1.9, 0.14, o.door ?? [0x2E3A4F, 0x2F5A3A, 0x6B2A2A, 0x23262E][Math.floor(r() * 4)], dx, 0.95, fz + f * 0.03); b.box(1.3, 0.14, 0.26, trim, dx, 1.98, fz + f * 0.06); b.box(1.5, 0.18, 0.8, 0x9A938A, dx, 0.09, fz + f * 0.4);
  const rows = Math.max(1, Math.floor((h - 2.0) / 1.75)), cols = Math.max(1, Math.floor(w / 1.6)), win = [];
  for (let ry = 0; ry < rows; ry++) for (let cx = 0; cx < cols; cx++) {
    const x = (cx - (cols - 1) / 2) * (w / cols), y = 2.75 + ry * 1.75;
    if (ry === 0 && Math.abs(x - dx) < 1.05) continue;
    b.box(0.74, 1.04, 0.08, trim, x, y, fz + f * 0.02); b.box(0.56, 0.86, 0.1, 0x2B3140, x, y, fz + f * 0.03); win.push([x, y, fz + f * 0.1]);
  }
  if (o.sign) { b.box(0.1, 0.1, 1.3, C.dark, dx + 1.5, 3.0, fz + f * 0.65); b.box(0.12, 0.9, 1.05, o.sign, dx + 1.5, 2.45, fz + f * 0.85); b.box(0.13, 0.5, 0.6, 0xF2D27A, dx + 1.5, 2.45, fz + f * 0.85); }
  if (o.shop) { b.box(w * 0.7, 1.5, 0.16, 0xF3E9D6, 0, 1.25, fz + f * 0.05); b.box(w * 0.66, 1.3, 0.18, 0x3A4458, 0, 1.25, fz + f * 0.06); }
  const m = b.mesh(); m.userData = { win, rh, w, h, d }; return m;
}
// tall ship, bow toward +x
export function ship(o = {}) {
  const b = new GB(), hull = o.hull ?? 0x5E3A22, sail = o.sail ?? 0xF2EBD8, dk = 0x3A2616;
  b.box(8.4, 1.5, 2.7, hull, 0, 0.75, 0); b.box(1.8, 1.3, 2.0, hull, 4.9, 0.85, 0); b.box(1.0, 1.1, 1.2, hull, 6.1, 1.0, 0);
  b.box(8.6, 0.22, 2.9, 0xC9A14A, 0, 1.55, 0); b.box(2.6, 1.4, 2.7, hull, -3.6, 2.2, 0); b.box(2.7, 0.2, 2.9, 0xC9A14A, -3.6, 2.95, 0);
  b.cyl(0.07, 0.09, 4.2, 5, dk, 7.2, 2.3, 0, 0, 0, -1.15);
  for (const [x, h] of [[-1.9, 10.5], [1.0, 12.0], [3.6, 9.0]]) {
    b.cyl(0.13, 0.17, h, 6, dk, x, 1.4 + h / 2, 0);
    b.box(0.1, h * 0.25, 3.4, sail, x + 0.14, 1.4 + h * 0.37, 0); b.box(0.1, h * 0.2, 2.6, sail, x + 0.14, 1.4 + h * 0.65, 0);
    b.box(0.1, 0.1, 3.8, dk, x, 1.4 + h * 0.51, 0); b.box(0.1, 0.1, 3.0, dk, x, 1.4 + h * 0.77, 0);
    b.box(0.04, 0.34, 0.9, o.flag ?? C.crimson, x, 1.4 + h + 0.2, 0.45);
  }
  return b.mesh();
}
// a domed cathedral (west front toward -x)
export function cathedral() {
  const b = new GB(), st = 0xE8E2D0, st2 = 0xD5CCB6, lead = 0x7D978F;
  b.box(34, 9, 11, st, 0, 4.5, 0); b.box(11, 9, 30, st, 2, 4.5, 0); b.box(34.4, 0.6, 11.4, st2, 0, 9.3, 0); b.box(11.4, 0.6, 30.4, st2, 2, 9.3, 0);
  b.add(prismGeo(34, 5.6, 3.0), lead, M(0, 9.6, 0)); b.add(prismGeo(30, 5.6, 3.0), lead, M(2, 9.6, 0, 0, Math.PI / 2, 0));
  b.cyl(7.2, 7.4, 6, 16, st, 2, 12.5, 0); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; b.cyl(0.35, 0.35, 5.4, 6, st2, 2 + Math.cos(a) * 7.8, 12.3, Math.sin(a) * 7.8); }
  b.cyl(8.2, 8.2, 0.6, 16, st2, 2, 15.4, 0); b.cyl(6.6, 6.8, 3.4, 16, st, 2, 17.2, 0);
  b.add(new THREE.SphereGeometry(6.6, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), lead, M(2, 18.9, 0, 0, 0, 0, 1, 1.25, 1));
  b.cyl(1.3, 1.5, 3.2, 8, st, 2, 28.7, 0); b.cone(1.0, 2.2, 8, lead, 2, 31.4, 0); b.ball(0.5, 1, C.gold, 2, 32.8, 0); b.box(0.15, 1.4, 0.15, C.gold, 2, 33.8, 0); b.box(0.8, 0.15, 0.15, C.gold, 2, 33.9, 0);
  for (const z of [-4.2, 4.2]) { b.box(4.2, 15, 4.2, st, -15.5, 7.5, z); b.cyl(1.7, 2.0, 4, 8, st, -15.5, 17, z); b.cone(1.6, 3.8, 8, lead, -15.5, 20.9, z); b.ball(0.35, 0, C.gold, -15.5, 23, z); }
  for (let i = 0; i < 6; i++) b.cyl(0.42, 0.45, 6.5, 8, st2, -17.6, 3.25, -4.0 + i * 1.6);
  b.box(1.4, 1.0, 10.4, st2, -17.6, 7.0, 0); b.add(prismGeo(1.4, 5.2, 2.0), st, M(-17.6, 7.5, 0));
  return b.mesh();
}
// square stone keep with four corner turrets and lead cupolas
export function keep() {
  const b = new GB(), st = 0xE6DFCF, st2 = 0xD3CAB4, lead = 0x6F7F86;
  b.box(14, 15, 12, st, 0, 7.5, 0);
  for (let i = 0; i < 9; i++) for (const z of [-6, 6]) b.box(0.9, 0.9, 0.5, st2, -6.6 + i * 1.65, 15.45, z);
  for (let i = 0; i < 7; i++) for (const x of [-7, 7]) b.box(0.5, 0.9, 0.9, st2, x, 15.45, -5.4 + i * 1.8);
  for (const [x, z] of [[-7, -6], [7, -6], [-7, 6], [7, 6]]) { b.box(2.4, 19, 2.4, st, x, 9.5, z); b.cyl(1.1, 1.2, 0.9, 8, lead, x, 19.45, z); b.ball(1.25, 1, lead, x, 20.6, z, 1, 1.15, 1); b.cone(0.12, 1.3, 4, C.gold, x, 22.3, z); }
  for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) for (const z of [-6.04, 6.04]) b.box(0.9, 1.6, 0.12, 0x2B3140, -4.5 + i * 3, 4 + r * 4, z);
  for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) for (const x of [-7.04, 7.04]) b.box(0.12, 1.6, 0.9, 0x2B3140, x, 4 + r * 4, -3 + i * 3);
  return b.mesh();
}
// screw press for striking coins (frame); the turning bar is a separate mesh (pressBar)
export function press() {
  const b = new GB(), w = 0x6E4A2C, ir = 0x6A707C;
  b.box(1.9, 0.6, 1.4, w, 0, 0.3, 0); b.box(0.36, 3.0, 0.5, ir, -0.72, 1.8, 0); b.box(0.36, 3.0, 0.5, ir, 0.72, 1.8, 0); b.box(1.95, 0.5, 0.62, ir, 0, 3.35, 0); b.box(0.5, 0.2, 0.5, 0x8A8F99, 0, 0.7, 0);
  return b.mesh();
}
export function pressBar() { const b = new GB(); b.cyl(0.13, 0.13, 2.2, 6, 0x6A707C, 0, 0, 0); b.box(3.6, 0.13, 0.13, 0x6A707C, 0, 1.0, 0); b.ball(0.32, 0, 0x4A4E58, -1.85, 1.0, 0); b.ball(0.32, 0, 0x4A4E58, 1.85, 1.0, 0); return b.mesh(); }
// bare tree (trunk + branches); the leaves are a separate canopy mesh so they can change with the seasons
export function treeTrunk(h) { const b = new GB(); b.cyl(0.15, 0.24, h * 0.62, 6, C.trunk, 0, h * 0.31, 0); b.cyl(0.05, 0.09, h * 0.4, 5, C.trunk, 0.32, h * 0.66, 0.1, 0, 0, -0.55); b.cyl(0.05, 0.09, h * 0.36, 5, C.trunk, -0.28, h * 0.68, -0.1, 0.2, 0, 0.6); b.cyl(0.04, 0.07, h * 0.3, 5, C.trunk, 0, h * 0.74, 0.3, 0.6, 0, 0); return b.mesh(); }
export function canopyGeo(h, r) { const b = new GB(); for (let i = 0; i < 4; i++) b.ball(h * (0.2 + r() * 0.06), 1, 0xFFFFFF, (r() - 0.5) * h * 0.3, h * (0.78 + r() * 0.12), (r() - 0.5) * h * 0.3); return b.geo(); }
// study with the street side open (a doll's-house view): open side faces -z; desk faces the open side
export function study() {
  const b = new GB(), wall = 0xE9DCC0, wood = 0x6B4226;
  b.box(6.4, 0.24, 5.4, 0x7A5234, 0, 0.12, 0); b.box(6.4, 3.8, 0.3, wall, 0, 2.0, 2.55); b.box(0.3, 3.8, 5.4, wall, -3.05, 2.0, 0); b.box(0.3, 3.8, 5.4, wall, 3.05, 2.0, 0);
  b.box(6.6, 0.3, 5.6, 0xD8C9A8, 0, 3.95, 0); b.box(3.6, 0.03, 2.4, 0x8B3A3A, 0, 0.255, 0.3);
  b.box(1.5, 1.7, 0.1, 0xF3E9D6, 1.7, 2.3, 2.38); b.box(1.25, 1.45, 0.12, 0x1B2550, 1.7, 2.3, 2.37);
  b.box(0.5, 2.7, 2.3, wood, -2.62, 1.45, 0.8); for (let i = 0; i < 4; i++) for (let k = 0; k < 6; k++) b.box(0.3, 0.42, 0.13, [0x8B2E2E, 0x2E4A7A, 0x4C7A3A, 0xB08A3A, 0x5A3A6A][(i + k * 2) % 5], -2.45, 0.6 + i * 0.62, 0.12 + k * 0.29);
  b.box(2.6, 0.12, 1.3, wood, 0, 1.02, 0.35); for (const [x, z] of [[-1.15, -0.2], [1.15, -0.2], [-1.15, 0.9], [1.15, 0.9]]) b.box(0.12, 1.0, 0.12, wood, x, 0.5, z);
  b.box(0.95, 0.03, 0.68, 0xF6EEDA, -0.15, 1.1, 0.25); b.cyl(0.1, 0.12, 0.16, 6, 0x1A1A22, 0.55, 1.16, 0.6);
  b.box(0.7, 1.5, 0.12, wood, 0, 1.05, 1.85); b.box(0.75, 0.1, 0.72, wood, 0, 0.64, 1.5);
  b.cyl(0.15, 0.18, 0.06, 8, C.gold, 0.85, 1.11, 0.25); b.cyl(0.06, 0.06, 0.34, 6, 0xFFF6E0, 0.85, 1.31, 0.25);
  return b.mesh();
}
// a share certificate (paper) and an apple, ready for instancing
export const PAPER = new THREE.BoxGeometry(0.44, 0.02, 0.32);
export const APPLE = (() => { const b = new GB(); b.ball(0.3, 1, 0xC8282C, 0, 0, 0, 1, 0.92, 1); b.ball(0.11, 0, 0xE04848, 0.12, 0.12, 0.14); b.cyl(0.025, 0.03, 0.18, 4, 0x5A3A1E, 0, 0.32, 0); b.box(0.2, 0.03, 0.1, 0x4C9A3A, 0.1, 0.34, 0, 0, 0, 0.4); return b.geo(); })();

// ───────── Yap, 1903 (episode 3): stone money, outrigger canoe, raft, thatched house, Palau's rock islands
// fei (stone money): a limestone wheel with a hole, thicker at the hole. Standing on its rim, facing ±x (axis along x), bottom at y = 0.
export function feiGeo(R, o = {}) {
  const ri = R * (o.hole ?? 0.17), th = R * (o.th ?? 0.3), n = o.seg ?? 14;
  const pts = [[ri, -th / 2], [R * 0.6, -th * 0.4], [R * 0.93, -th * 0.27], [R, 0], [R * 0.93, th * 0.27], [R * 0.6, th * 0.4], [ri, th / 2], [ri, -th / 2]].map(([x, y]) => new THREE.Vector2(x, y));
  const g = new THREE.LatheGeometry(pts, n).toNonIndexed();
  if (o.lying) g.translate(0, th / 2, 0); else g.rotateZ(Math.PI / 2).translate(0, R, 0);
  const col = new THREE.Color(o.color ?? 0xD9D1BC), c = new THREE.Color(), r = o.rand ?? Math.random, a = [];
  for (let i = 0; i < g.attributes.position.count; i += 3) { c.copy(col).offsetHSL(0, 0, (r() - 0.5) * 0.06); for (let k = 0; k < 3; k++) a.push(c.r, c.g, c.b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(a, 3)); g.computeVertexNormals(); return g;
}
export const feiFace = (R, r, o = {}) => { const ri = R * (o.hole ?? 0.17), th = R * (o.th ?? 0.3); return r <= R * 0.6 ? lerp3(th / 2, th * 0.4, (r - ri) / (R * 0.6 - ri)) : lerp3(th * 0.4, th * 0.27, (r - R * 0.6) / (R * 0.33)); };   // half-thickness at radius r
const lerp3 = (a, b, u) => a + (b - a) * Math.max(0, Math.min(1, u));
export function fei(R, o = {}) { const m = new THREE.Mesh(feiGeo(R, o), o.mat ?? MAT); m.castShadow = true; m.receiveShadow = true; return m; }
// outrigger canoe with a crab-claw sail; bow toward +x, outrigger on the +z side; origin at the waterline
export function canoe(o = {}) {
  const b = new GB(), hull = o.hull ?? 0x6B4630, trim = o.trim ?? 0xB8383B, sail = o.sail ?? 0xE6D3A3, L = o.L ?? 4.6;
  b.box(L * 0.72, 0.5, 0.62, hull, 0, 0.05, 0); b.box(L * 0.2, 0.42, 0.5, hull, L * 0.43, 0.12, 0, 0, 0, 0.32); b.box(L * 0.2, 0.42, 0.5, hull, -L * 0.43, 0.12, 0, 0, 0, -0.32);
  b.box(L * 0.74, 0.08, 0.66, trim, 0, 0.32, 0); b.box(0.08, 0.5, 0.08, trim, L * 0.53, 0.42, 0); b.box(0.08, 0.5, 0.08, trim, -L * 0.53, 0.42, 0);
  for (const x of [-0.7, 0.7]) b.box(0.1, 0.1, 2.0, 0x8A6A44, x, 0.36, 1.0);
  b.cyl(0.13, 0.13, L * 0.6, 6, 0x7A5A3A, 0, -0.02, 2.0, 0, 0, Math.PI / 2); b.cone(0.13, 0.4, 6, 0x7A5A3A, L * 0.32, -0.02, 2.0, 0, 0, -Math.PI / 2);
  if (!o.noSail) { b.cyl(0.05, 0.06, 3.4, 5, 0x5A3E28, 0.1, 1.9, 0); b.add(new THREE.ConeGeometry(1.4, 3.3, 3), sail, M(-0.25, 2.2, 0, 0, 0.5, 0.22, 1, 1, 0.07)); }
  return b.mesh();
}
// bamboo raft (logs along x), top at y ≈ 0.3
export function raft(L = 5.2, Wd = 3.0) { const b = new GB(); const n = 9; for (let i = 0; i < n; i++) b.cyl(Wd / n / 2 * 1.05, Wd / n / 2 * 1.05, L, 6, i % 2 ? 0xC4AB66 : 0xB59A58, 0, 0.12, -Wd / 2 + (i + 0.5) * Wd / n, 0, 0, Math.PI / 2); for (const x of [-L * 0.36, 0, L * 0.36]) b.box(0.16, 0.12, Wd + 0.2, 0x7A5A3A, x, 0.3, 0); return b.mesh(); }
// Yapese house on a stone platform: steep thatched roof, ridge along x, door side +z
export function hut(w, d, o = {}) {
  const b = new GB(), st = o.stone ?? 0x98948A, wall = o.wall ?? 0x9C7A4C, roof = o.roof ?? 0x8C7646, ph = o.ph ?? 0.8, wh = o.wh ?? 1.7, rh = o.rh ?? Math.min(4.2, d * 0.95);
  b.box(w + 2.2, ph, d + 2.2, st, 0, ph / 2, 0); b.box(w + 2.3, 0.1, d + 2.3, 0xA8A398, 0, ph + 0.02, 0);
  b.box(w, wh, d, wall, 0, ph + wh / 2, 0); b.box(1.0, 1.25, 0.1, 0x3A2A1C, 0, ph + 0.63, d / 2 + 0.03);
  for (const x of [-w / 2, w / 2]) for (const z of [-d / 2, d / 2]) b.box(0.18, wh + 0.1, 0.18, 0x5A3E28, x, ph + wh / 2, z);
  b.add(prismGeo(w + 1.0, d / 2 + 0.7, rh), roof, M(0, ph + wh - 0.05, 0));
  b.add(prismGeo(w + 1.3, 0.22, 0.28), 0x6E5A34, M(0, ph + wh - 0.05 + rh - 0.12, 0));
  for (const s of [-1, 1]) b.box(0.22, 0.9, 0.22, 0x6E5A34, s * (w / 2 + 0.75), ph + wh + rh + 0.1, 0, 0, 0, -s * 0.5);
  const m = b.mesh(); m.userData = { w, d, h: ph + wh + rh }; return m;
}
// a limestone rock island (Palau): undercut white rock with a green cap
export function rockIsle(r, h, rand = Math.random) { const b = new GB(); b.cyl(r * 0.8, r * 0.55, h * 0.55, 7, 0xD8D2C2, 0, h * 0.27, 0); b.ball(r, 1, 0x3E8A50, 0, h * 0.62, 0, 1, 0.55 + rand() * 0.2, 1); b.ball(r * 0.6, 1, 0x4C9A5C, r * 0.3, h * 0.8, r * 0.2, 1, 0.6, 1); return b.mesh(); }
// a round broadleaf tree (breadfruit-like)
export function bushTree(h, rand = Math.random) { const b = new GB(); b.cyl(0.18, 0.26, h * 0.6, 6, C.trunk, 0, h * 0.3, 0); for (let i = 0; i < 3; i++) b.ball(h * (0.26 + rand() * 0.08), 1, [0x3F8F57, 0x4C9A62, 0x357F4C][i], (rand() - 0.5) * h * 0.35, h * (0.68 + rand() * 0.14), (rand() - 0.5) * h * 0.35); return b.mesh(); }
export const FISH = (() => { const b = new GB(); b.ball(0.22, 0, 0xFFFFFF, 0, 0, 0, 1.6, 0.8, 0.5); b.cone(0.16, 0.3, 3, 0xFFFFFF, -0.42, 0, 0, 0, 0, Math.PI / 2); return b.geo(); })();

// ───────── Silicon Valley, 1993–2026 (episode 4): towers, HQ, diner, cars, TV vans, chips, server racks, a storybook bakery, a ledger, a magnifier
// Lit windows share one material; the scene sets its emissiveIntensity from the night factor (day: plain glass, night: warm light).
export const WIN_LIT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0xFFC46A, emissiveIntensity: 0 });
export const GLASS_M = new THREE.MeshLambertMaterial({ color: 0xBFE3F2, transparent: true, opacity: 0.18, depthWrite: false });
// office tower: concrete or glass body, a band of panes on every floor of all four faces; some panes are "lit" (WIN_LIT) for the night
export function tower(w, h, d, o = {}) {
  const b = new GB(), lw = new GB(), r = o.rand ?? Math.random, col = o.color ?? 0xD9D3C6, glass = o.glass ?? 0x5E7F9A, fr = o.frame ?? 0xEEE9DE, fl = o.floor ?? 3.3, litP = o.litP ?? 0.55;
  b.box(w, h, d, col, 0, h / 2, 0); b.box(w + 0.3, 0.55, d + 0.3, fr, 0, h + 0.27, 0);
  if (o.crown) { b.box(w * 0.7, 2.2, d * 0.7, fr, 0, h + 1.6, 0); b.box(w * 0.4, 2.6, d * 0.4, col, 0, h + 3.9, 0); }
  else if (!o.bare && r() < 0.7) { b.box(w * 0.34, 1.3, d * 0.3, 0x9EA2A6, (r() - .5) * w * 0.3, h + 1.2, (r() - .5) * d * 0.3); b.box(w * 0.2, 0.9, d * 0.2, 0x8C9096, (r() - .5) * w * 0.3, h + 1.0, (r() - .5) * d * 0.3); }
  const nF = Math.max(1, Math.floor((h - 1.6) / fl));
  for (let i = 0; i < nF; i++) {
    const y = 2.0 + i * fl + fl * 0.3;
    for (const [ax, len] of [['z', w], ['x', d]]) {
      const n = Math.max(1, Math.round(len / 2.3)), pw = len / n;
      for (let k = 0; k < n; k++) for (const s of [-1, 1]) {
        const c = -len / 2 + pw * (k + 0.5), g = r() < litP ? lw : b;
        if (ax === 'z') g.box(pw - 0.32, fl * 0.56, 0.12, glass, c, y, s * (d / 2 + 0.04)); else g.box(0.12, fl * 0.56, pw - 0.32, glass, s * (w / 2 + 0.04), y, c);
      }
    }
  }
  if (o.lobby) { b.box(w * 0.6, 2.6, 0.16, 0x2E4458, 0, 1.3, d / 2 + 0.05); b.box(w * 0.7, 0.25, 1.6, fr, 0, 2.75, d / 2 + 0.8); }
  const g = new THREE.Group(); const body = b.mesh(); g.add(body);
  if (lw.p.length) { const m = new THREE.Mesh(lw.geo(), WIN_LIT); m.castShadow = true; g.add(m); }
  g.userData = { w, h, d }; return g;
}
// headquarters: a glass atrium between two lower wings; entrance (glass doors, canopy, steps) on +z; flat roof terrace on the atrium
export function hq(o = {}) {
  const r = o.rand ?? Math.random, g = new THREE.Group(), glass = 0x4E7C93, fr = 0xF1EDE4, AH = o.ah ?? 22, AW = 18, AD = 16;
  const at = tower(AW, AH, AD, { rand: r, color: 0x6D97AA, glass: 0x3F6A80, frame: fr, litP: 0.6, floor: 3.6, bare: true }); g.add(at); const RY = AH + 0.55;   // top of the tower's cap
  for (const s of [-1, 1]) { const wg = tower(16, 13, 20, { rand: r, color: 0xE4DED2, glass, frame: fr, litP: 0.55 }); wg.position.set(s * 17, 0, -1); g.add(wg); }
  const b = new GB();
  b.box(8, 3.4, 0.2, 0x26404F, 0, 1.7, AD / 2 + 0.08); for (let i = -2; i <= 2; i++) b.box(0.14, 3.4, 0.3, fr, i * 2, 1.7, AD / 2 + 0.12);
  b.box(12, 0.35, 4.2, fr, 0, 4.2, AD / 2 + 2.0); for (const x of [-5.6, 5.6]) b.box(0.3, 4.1, 0.3, fr, x, 2.05, AD / 2 + 3.9);
  b.box(12.4, 0.06, 4.4, 0xCFC7B6, 0, 0.03, AD / 2 + 2.1);                                     // entrance paving under the canopy
  b.box(AW + 0.6, 1.1, 0.2, fr, 0, RY + 0.55, AD / 2 + 0.2); b.box(AW + 0.6, 1.1, 0.2, fr, 0, RY + 0.55, -AD / 2 - 0.2); b.box(0.2, 1.1, AD + 0.6, fr, AW / 2 + 0.2, RY + 0.55, 0); b.box(0.2, 1.1, AD + 0.6, fr, -AW / 2 - 0.2, RY + 0.55, 0);   // roof railing
  b.box(AW - 0.4, 0.12, AD - 0.4, 0xB9B2A4, 0, RY + 0.06, 0);   // terrace deck
  for (const [x, z] of [[-7, -5.5], [7, -5.5], [-7, 5.5], [7, 5.5]]) { b.box(1.4, 0.8, 1.4, 0x9C8E78, x, RY + 0.4, z); b.ball(0.9, 1, 0x4C9A62, x, RY + 1.3, z); }   // planters
  const m = b.mesh(); g.add(m); g.userData = { roofY: RY + 0.12, doorZ: AD / 2 + 0.2, AW, AD }; return g;
}
// 1993 roadside diner: long and low, big windows on the front (+z), door at the +x end, a booth just inside the front windows
export function diner(o = {}) {
  const g = new THREE.Group(), b = new GB(), gl = new GB(), L = 14, D = 6.4, H = 3.7, st = o.stripe ?? 0xC8423A, wall = o.wall ?? 0xF2E6CF, fr = 0xDCDCDC;
  b.box(L + 0.4, 0.3, D + 0.4, 0x9A948A, 0, 0.15, 0);                                        // floor slab
  b.box(L, H, 0.25, wall, 0, H / 2, -D / 2);                                                  // back wall
  for (const s of [-1, 1]) b.box(0.25, H, D, wall, s * L / 2, H / 2, 0);                      // ends
  b.box(L, 0.85, 0.25, wall, 0, 0.425, D / 2); b.box(L, 0.75, 0.25, wall, 0, H - 0.375, D / 2);  // front: low wall + top band (big windows between)
  b.box(L + 0.06, 0.2, 0.3, st, 0, 0.72, D / 2 + 0.02); b.box(L + 0.06, 0.32, 0.3, st, 0, H - 0.2, D / 2 + 0.02);
  for (let i = 0; i <= 7; i++) b.box(0.16, H - 1.6, 0.3, fr, -L / 2 + 0.1 + i * (L - 0.2) / 7, 0.85 + (H - 1.6) / 2, D / 2);   // window mullions
  for (let i = 0; i < 7; i++) gl.box((L - 0.2) / 7 - 0.18, H - 1.6, 0.04, 0xffffff, -L / 2 + 0.1 + (i + 0.5) * (L - 0.2) / 7, 0.85 + (H - 1.6) / 2, D / 2 + 0.02);
  b.box(L + 1.2, 0.3, D + 1.4, 0xE9E2D2, 0, H + 0.15, 0.25); b.box(L + 1.24, 0.34, 0.3, st, 0, H + 0.15, D / 2 + 0.95);   // roof with an overhang
  b.box(1.1, 2.3, 0.1, 0x6B4A2E, L / 2 - 0.2, 1.15, D / 2 + 0.6);                           // door (in a vestibule)
  b.box(1.6, 2.6, 1.2, wall, L / 2 - 0.2, 1.3, D / 2 + 0.6 - 0.65); 
  // inside: counter with stools along the back, booths along the front windows
  b.box(L - 4, 1.05, 0.9, 0xB8B0A2, 0.6, 0.53, -D / 2 + 1.1); b.box(L - 3.9, 0.08, 1.05, 0xE0D8C8, 0.6, 1.08, -D / 2 + 1.1);
  for (let i = 0; i < 7; i++) { b.cyl(0.05, 0.05, 0.7, 5, 0x9A9A9A, -4.4 + i * 1.6, 0.35, -D / 2 + 2.0); b.cyl(0.24, 0.22, 0.12, 8, st, -4.4 + i * 1.6, 0.74, -D / 2 + 2.0); }
  const booths = [];
  for (const bx of [-3.94, 0, 3.94]) {   // one booth behind each window pane (the front benches have no backs, so you can see in)
    b.box(1.9, 0.08, 0.9, 0xE8E0CC, bx, 0.82, 1.55); b.box(0.12, 0.8, 0.12, 0x9A9A9A, bx, 0.4, 1.55);   // table
    b.box(1.9, 0.42, 0.55, st, bx, 0.45, 0.78); b.box(1.9, 1.15, 0.16, st, bx, 0.95, 0.48); b.box(1.9, 0.42, 0.55, st, bx, 0.45, 2.32);
    booths.push([bx, 1.55]);
  }
  for (let i = 0; i < 4; i++) { b.cyl(0.36, 0.36, 0.06, 8, 0xFFF1C8, -4.8 + i * 3.2, H - 0.12, 0.6); }                       // ceiling lamps
  const m = b.mesh(); g.add(m); const gm = new THREE.Mesh(gl.geo(), GLASS_M); gm.renderOrder = 2; g.add(gm);
  g.userData = { L, D, H, booths }; return g;
}
// a sign on a tall pole (the panel itself is a separate textured plane added by the scene at y = h)
export function signPole(h, pw = 4.4) { const b = new GB(); b.cyl(0.18, 0.24, h, 8, 0x8A8F96, 0, h / 2, 0); b.box(pw + 0.4, 0.3, 0.5, 0xC8423A, 0, h - 1.15, 0); b.box(pw + 0.4, 0.3, 0.5, 0xC8423A, 0, h + 1.15, 0); return b.mesh(); }
// car (bow toward +x); o.boxy = early-1990s shape
export function car(col, o = {}) {
  const b = new GB(), dk = 0x26303A, L = o.L ?? 4.3;
  b.box(L, 0.72, 1.82, col, 0, 0.68, 0); b.box(L * (o.boxy ? 0.5 : 0.46), 0.66, 1.62, col, -L * 0.05, 1.36, 0); b.box(L * (o.boxy ? 0.5 : 0.46) + 0.04, 0.46, 1.64, dk, -L * 0.05, 1.38, 0);
  b.box(0.08, 0.2, 0.36, 0xFFF4D0, L / 2 + 0.01, 0.78, 0.6); b.box(0.08, 0.2, 0.36, 0xFFF4D0, L / 2 + 0.01, 0.78, -0.6); b.box(0.08, 0.18, 0.4, 0xC8282C, -L / 2 - 0.01, 0.8, 0.6); b.box(0.08, 0.18, 0.4, 0xC8282C, -L / 2 - 0.01, 0.8, -0.6);
  for (const x of [L * 0.32, -L * 0.32]) for (const z of [0.86, -0.86]) b.cyl(0.36, 0.36, 0.26, 10, 0x1E2226, x, 0.36, z, Math.PI / 2, 0, 0);
  return b.mesh();
}
// TV news van with a satellite dish (bow toward +x)
export function van(o = {}) {
  const b = new GB(), col = o.color ?? 0xF4F2EC, st = o.stripe ?? 0x2F6FB8, dk = 0x26303A;
  b.box(5.2, 2.2, 2.1, col, -0.3, 1.4, 0); b.box(1.4, 1.5, 2.0, col, 2.9, 1.05, 0); b.box(0.9, 0.7, 1.96, dk, 3.05, 1.5, 0, 0, 0, 0.3); b.box(5.24, 0.28, 2.14, st, -0.3, 1.3, 0);
  for (const x of [2.6, -1.9]) for (const z of [0.95, -0.95]) b.cyl(0.42, 0.42, 0.3, 10, 0x1E2226, x, 0.42, z, Math.PI / 2, 0, 0);
  b.cyl(0.08, 0.1, 1.2, 6, 0x8A8F96, -1.2, 3.1, 0); b.add(new THREE.SphereGeometry(1.0, 12, 4, 0, Math.PI * 2, 0, Math.PI / 2.6), 0xE8E8E8, M(-1.2, 3.6, 0, 0, 0, -1.1, 1, 0.45, 1)); b.cyl(0.03, 0.03, 0.8, 4, 0x8A8F96, -0.8, 3.75, 0, 0, 0, -1.1);
  b.cyl(0.06, 0.08, 2.6, 6, 0x9A9A9A, 0.8, 3.8, 0.7); b.box(0.5, 0.3, 0.3, 0x3A3A3A, 0.8, 5.1, 0.7);
  return b.mesh();
}
// street lamp (the head's glow is a separate emissive mesh in the scene at y = h)
export function lamp(h = 6) { const b = new GB(); b.cyl(0.09, 0.13, h, 6, 0x5A5F66, 0, h / 2, 0); b.box(1.4, 0.1, 0.12, 0x5A5F66, 0.65, h - 0.05, 0); b.box(0.6, 0.18, 0.34, 0x4A4E54, 1.25, h - 0.18, 0); return b.mesh(); }
// a graphics chip: dark package with a silver lid and gold pins, lying flat, 1 x 1 at s = 1 (for InstancedMesh with MAT)
export const CHIP = (() => { const b = new GB(); b.box(1.0, 0.12, 1.0, 0x1F3B2E, 0, 0.06, 0); b.box(0.62, 0.08, 0.62, 0xC9CED6, 0, 0.16, 0); b.box(0.3, 0.02, 0.3, 0x9AA2AE, 0, 0.21, 0);
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const c = -0.375 + i * 0.15; b.box(0.08, 0.04, 0.12, 0xE2B24A, c, 0.04, s * 0.53); b.box(0.12, 0.04, 0.08, 0xE2B24A, s * 0.53, 0.04, c); }
  return b.geo(); })();
// server rack (front toward +z); its LEDs come back as a second geometry for an emissive material
export function rack() { const b = new GB(), l = new GB(); b.box(0.9, 2.3, 1.2, 0x2A2F38, 0, 1.15, 0); for (let i = 0; i < 9; i++) { b.box(0.8, 0.18, 0.04, 0x3A404C, 0, 0.3 + i * 0.22, 0.61); l.box(0.06, 0.05, 0.03, 0xffffff, -0.3 + (i % 3) * 0.08, 0.3 + i * 0.22, 0.635); l.box(0.06, 0.05, 0.03, 0xffffff, 0.28, 0.3 + i * 0.22, 0.635); } return [b.geo(), l.geo()]; }
// conveyor belt along x, top at y = 1.0
export function conveyor(L) { const b = new GB(); b.box(L, 0.16, 1.5, 0x2C2F35, 0, 1.0, 0); b.box(L, 0.22, 0.12, 0xE0A23A, 0, 1.0, 0.8); b.box(L, 0.22, 0.12, 0xE0A23A, 0, 1.0, -0.8); for (let x = -L / 2 + 0.6; x < L / 2; x += 1.6) for (const z of [0.7, -0.7]) b.box(0.14, 0.95, 0.14, 0x8A8F96, x, 0.47, z); return b.mesh(); }
// fab / data hall: a long low building whose +x side is open (a doll's-house view of the racks inside)
export function hall(L, D, H) { const b = new GB(), wall = 0xE6E1D6; b.box(L, 0.2, D, 0xB8B2A6, 0, 0.1, 0); b.box(L, H, 0.3, wall, 0, H / 2, -D / 2); b.box(L, H, 0.3, wall, 0, H / 2, D / 2); b.box(0.3, H, D, wall, -L / 2, H / 2, 0); b.box(L + 0.6, 0.4, D + 0.6, 0xCFC8BA, 0, H + 0.2, 0); for (let i = 0; i < 4; i++) b.box(1.6, 1.1, 1.6, 0x9EA2A6, -L / 2 + 3 + i * (L - 6) / 3, H + 0.95, 0); b.box(0.3, 0.8, D, wall, L / 2, H - 0.4, 0); return b.mesh(); }
// storybook bakery, doll's-house style: the front (+z) is open; oven at the back left, bread shelves at the back right, counter in front
export function bakery(o = {}) {
  const b = new GB(), wall = 0xF3E3C3, wd = 0x8A5A34, W = 9, D = 6, H = 4.2, brick = 0xB5603E;
  b.box(W, 0.2, D, 0xCFB48C, 0, 0.1, 0); b.box(W, H, 0.3, wall, 0, H / 2, -D / 2); for (const s of [-1, 1]) b.box(0.3, H, D, wall, s * W / 2, H / 2, 0);
  b.box(W, 0.9, 0.3, wall, 0, H - 0.45, D / 2); b.add(prismGeo(W + 0.8, D / 2 + 0.6, 2.4), 0xB8383B, M(0, H, 0)); b.box(0.9, 1.6, 0.9, 0x8C4A36, -W / 2 + 1.4, H + 1.6, -0.8);
  for (let i = 0; i < 9; i++) b.box(W / 9, 0.1, 1.5, i % 2 ? 0xF6EFE2 : 0xB8383B, -W / 2 + (i + 0.5) * W / 9, H - 0.95, D / 2 + 0.6, 0.35, 0, 0);   // striped awning
  b.dome(1.25, brick, -2.6, 0.2, -1.6); b.box(2.7, 0.2, 2.7, 0x8C4A36, -2.6, 0.1, -1.6); b.box(0.9, 0.7, 0.2, 0x1C120C, -2.6, 0.55, -0.42);   // oven (mouth faces +z)
  for (let i = 0; i < 3; i++) b.box(3.2, 0.1, 0.7, wd, 2.4, 0.9 + i * 0.85, -D / 2 + 0.55);                                               // shelves
  b.box(5.2, 1.0, 0.9, wd, 0.6, 0.5, 1.4); b.box(5.4, 0.1, 1.05, 0xE8D2A8, 0.6, 1.05, 1.4);                                               // counter
  const m = b.mesh(); m.userData = { W, D, H, oven: [-2.6, 0.55, -0.4], shelf: [2.4, 0.9, -D / 2 + 0.55], counter: [0.6, 1.1, 1.4] }; return m;
}
// a giant ledger: page block + two covers that open on the spine (covers are pivots: rotate z from ±π/2·0.98 closed to 0 open)
export function ledger(W = 5, Dp = 7, o = {}) {
  const g = new THREE.Group(), cov = o.cover ?? 0x7A2E2E, pg = 0xF7F0DC;
  const block = new GB(); block.box(0.5, 0.9, Dp - 0.2, cov, 0, 0.45, 0); g.add(block.mesh());
  const pivots = [-1, 1].map(s => { const p = new THREE.Group(), b = new GB(); b.box(W, 0.14, Dp, cov, s * W / 2, 0.07, 0); b.box(W - 0.3, 0.32, Dp - 0.4, pg, s * (W / 2 - 0.1), 0.3, 0); for (let i = 0; i < 8; i++) b.box(W * 0.7, 0.02, 0.12, 0xC9BFA6, s * (W / 2 - 0.2), 0.47, -Dp / 2 + 1.0 + i * 0.7); p.add(b.mesh()); p.position.set(0, 0.9, 0); g.add(p); p.userData.s = s; return p; });
  g.userData = { pivots, W, Dp }; return g;
}
// long boardroom table with chairs: seats along ±x sides facing the table, one at the +z head (index 0)
export function boardTable(n = 4, o = {}) {
  const b = new GB(), wd = o.wood ?? 0x5E3A22, ch = o.chair ?? 0x2A2E36, Lz = n * 1.5 + 1.2, seats = [];
  b.box(2.2, 0.12, Lz, wd, 0, 0.8, 0); for (const x of [-0.8, 0.8]) for (const z of [-Lz / 2 + 0.5, Lz / 2 - 0.5]) b.box(0.12, 0.8, 0.12, wd, x, 0.4, z);
  const chair = (x, z, ry) => { const c = new THREE.Matrix4().makeRotationY(ry).setPosition(x, 0, z); const cb = new GB(); cb.box(0.6, 0.1, 0.6, ch, 0, 0.5, 0); cb.box(0.1, 1.0, 0.6, ch, -0.3, 1.0, 0); cb.cyl(0.04, 0.04, 0.5, 5, 0x8A8F96, 0, 0.25, 0); const gg = cb.geo(); gg.applyMatrix4(c); const a = gg.attributes.position.array, cc = gg.attributes.color.array; for (let i = 0; i < a.length; i++) { b.p.push(a[i]); b.c.push(cc[i]); } };
  chair(0, Lz / 2 + 0.6, Math.PI / 2); seats.push([0, Lz / 2 + 0.6, -Math.PI / 2]);
  for (let i = 0; i < n; i++) { const z = -Lz / 2 + 1.1 + i * 1.5; chair(-1.55, z, 0); seats.push([-1.55, z, 0]); chair(1.55, z, Math.PI); seats.push([1.55, z, Math.PI]); }
  const m = b.mesh(); m.userData = { seats, Lz }; return m;
}
// magnifying glass, lens facing +z, handle down-right
export function magnifier() { const g = new THREE.Group(), b = new GB(); b.add(new THREE.TorusGeometry(1.6, 0.22, 8, 24), 0xE2B24A, M()); b.cyl(0.22, 0.26, 2.6, 8, 0x5E3A22, 1.6, -1.6, 0, 0, 0, Math.PI / 4); g.add(b.mesh()); const lens = new THREE.Mesh(new THREE.CircleGeometry(1.5, 24), new THREE.MeshLambertMaterial({ color: 0xCFEFFF, transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false })); g.add(lens); return g; }
// a tiny arcade spaceship: blocky (pixel) version and a smooth version, nose toward +x
export const SHIP_PIX = (() => { const b = new GB(), c = 0x7FD3FF, k = 0.22; for (const [x, y] of [[0, 0], [1, 0], [2, 0], [-1, 0], [-2, 0], [0, 1], [1, 1], [-1, 1], [0, 2], [-2, -1], [2, -1], [-2, 1], [2, 1]]) b.box(k, k, k, x === 0 && y === 2 ? 0xFFE27A : c, y * k, x * k, 0); return b.geo(); })();
export const SHIP_SMOOTH = (() => { const b = new GB(); b.cone(0.28, 1.0, 10, 0xDDE8F2, 0.25, 0, 0, 0, 0, -Math.PI / 2); b.cyl(0.28, 0.24, 0.5, 10, 0xB8C8D8, -0.45, 0, 0, 0, 0, Math.PI / 2); b.box(0.5, 0.05, 1.3, 0x7FD3FF, -0.35, 0, 0); b.box(0.3, 0.4, 0.05, 0x7FD3FF, -0.5, 0.2, 0); b.ball(0.12, 1, 0xFFE27A, 0.05, 0.16, 0, 1.4, 0.8, 0.8); b.cone(0.18, 0.4, 8, 0xFF9A3C, -0.85, 0, 0, 0, 0, Math.PI / 2); return b.geo(); })();
export const CUP = (() => { const b = new GB(); b.cyl(0.07, 0.06, 0.13, 8, 0xFAF6EE, 0, 0.065, 0); b.cyl(0.075, 0.075, 0.01, 8, 0x4A2C1A, 0, 0.125, 0); b.cyl(0.1, 0.1, 0.01, 8, 0xFAF6EE, 0, 0.005, 0); return b.geo(); })();
export const NEWS = new THREE.PlaneGeometry(0.62, 0.86);

// ───────── Bitcoin, November 2026 (episode 5): leveraged bets as dominoes, a lender's kiosk, a SELL button, a fund building, a coin
// domino geometry (for InstancedMesh with MAT): origin at the bottom centre, thin along x (falls toward +x), 2.0 wide along z, 3.4 tall.
// Gold foot = the trader's own 10 %, blue body = borrowed 90 %, white divider and pips on both faces. o.blueOnly: the blue part alone (origin at its own bottom).
export function domino(o = {}) {
  const b = new GB(), Hh = 3.4, Th = 0.5, Wd = 2.0, foot = Hh * 0.1, blue = 0x3F6FC0, gold = 0xF2B53A, pip = 0xF4F2EC, y0 = o.blueOnly ? 0 : foot, bh = Hh - foot;
  if (!o.blueOnly) b.box(Th, foot, Wd, gold, 0, foot / 2, 0);
  b.box(Th, bh, Wd, blue, 0, y0 + bh / 2, 0);
  for (const s of [-1, 1]) { const x = s * (Th / 2 + 0.006); b.box(0.02, 0.07, Wd * 0.8, pip, x, y0 + bh * 0.5, 0); for (const [py, pz] of [[0.76, -0.45], [0.76, 0.45], [0.26, 0]]) b.cyl(0.13, 0.13, 0.02, 8, pip, x, y0 + bh * py, pz, 0, 0, Math.PI / 2); }
  return b.geo();
}
// lender's kiosk, open toward +x (counter, striped awning, sign board above the window); a person can stand inside at x ≈ -0.4
export function kiosk() {
  const g = new THREE.Group(), b = new GB(), wall = 0xF2E6CF;
  b.box(0.2, 2.8, 3.2, wall, -1.4, 1.4, 0); b.box(2.9, 2.8, 0.2, wall, 0, 1.4, -1.5); b.box(2.9, 2.8, 0.2, wall, 0, 1.4, 1.5);
  b.box(0.4, 1.1, 3.0, 0x2F6FB8, 1.25, 0.55, 0); b.box(0.7, 0.12, 3.2, 0xE6DCC4, 1.25, 1.16, 0);
  b.box(3.6, 0.25, 3.8, 0xC8423A, 0.15, 2.9, 0);
  for (let i = 0; i < 6; i++) b.box(1.0, 0.08, 0.64, i % 2 ? 0xF6EFE2 : 0x2F6FB8, 1.95, 2.55, -1.6 + i * 0.64, 0, 0, -0.35);
  b.box(0.12, 0.8, 2.9, 0x2F3A55, 1.5, 3.45, 0); b.box(0.2, 0.6, 0.2, 0x5A5F66, 1.5, 3.0, -1.2); b.box(0.2, 0.6, 0.2, 0x5A5F66, 1.5, 3.0, 1.2);
  g.add(b.mesh()); return g;
}
// a big red button on a pedestal (userData.cap can be pressed down; userData.glow is a ring that pulses)
export function bigButton() {
  const g = new THREE.Group(), b = new GB();
  b.cyl(0.55, 0.7, 1.1, 10, 0x3A4048, 0, 0.55, 0); b.cyl(0.85, 0.85, 0.14, 14, 0x8A8F96, 0, 1.17, 0); g.add(b.mesh());
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.58, 16, 6, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xE0352B, emissive: 0x801010, emissiveIntensity: 0.6 })); cap.position.y = 1.22; cap.castShadow = true; g.add(cap);
  const glow = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.3, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xFF5A4A, transparent: true, opacity: 0.6, depthWrite: false, toneMapped: false })); glow.position.y = 1.26; g.add(glow);
  g.userData = { cap, capY: 1.22, glow }; return g;
}
// a classical fund building facing +z: plinth, steps, eight columns, a tall frieze for a sign, a pediment; userData: door (z of the doorway), signY, signZ
export function bank() {
  const g = new THREE.Group(), b = new GB(), st = 0xEDE6D6, st2 = 0xD9D0BC, Wd = 24, D = 14, Hh = 11;
  b.box(Wd + 2, 1.0, D + 5, st2, 0, 0.5, 1.5);
  for (let i = 0; i < 3; i++) b.box(Wd - 2 - i * 0.8, 0.34, 1.0, st, 0, 1.0 + i * 0.34 + 0.17 - 1.0 + 0.34 * 0, D / 2 + 3.2 - i * 0.9);
  b.box(Wd, Hh, D, st, 0, 1 + Hh / 2, -1);
  for (let i = 0; i < 8; i++) b.cyl(0.55, 0.62, Hh - 2.6, 10, 0xF6F0E2, -Wd / 2 + 1.6 + i * (Wd - 3.2) / 7, 1 + (Hh - 2.6) / 2, D / 2 + 0.7);
  b.box(Wd + 0.8, 2.6, 2.8, st, 0, 1 + Hh - 1.3, D / 2 + 0.3);
  b.add(prismGeo(D + 2.6, (Wd + 0.8) / 2, 3.2), 0xE4DCC8, M(0, 1 + Hh, -0.5, 0, Math.PI / 2, 0));
  b.box(4.2, 5.4, 0.3, 0x3A2E24, 0, 3.7, D / 2 - 0.85); b.box(4.8, 0.3, 0.5, st2, 0, 6.5, D / 2 - 0.8);
  g.add(b.mesh()); g.userData = { door: D / 2 - 0.5, signY: 1 + Hh - 1.3, signZ: D / 2 + 1.72 }; return g;
}
// a coin with a raised rim (axis along y), white vertex colour so the material sets its colour
export function BIGCOIN(r = 0.5, th = 0.16) { const b = new GB(); b.cyl(r, r, th, 18, 0xFFFFFF, 0, 0, 0); b.cyl(r * 0.74, r * 0.74, th + 0.04, 18, 0xFFFFFF, 0, 0, 0); return b.geo(); }

// ───────── Strategy's bitcoin vault, November 2026 (episode 6): a glass vault, a round vault door, cash bundles, a list slab, a pedestal
// glass vault: stone plinth, steel frame, glass walls and roof (one transparent mesh); userData: W, D, H, floorY (top of the plinth)
export function glassVault(W = 16, D = 12, H = 9) {
  const g = new THREE.Group(), b = new GB(), gl = new GB(), st = 0x7E848E, fy = 0.6, y1 = fy + H;
  b.box(W + 1.6, fy, D + 1.6, 0xD8D0BE, 0, fy / 2, 0); b.box(W + 1.9, 0.12, D + 1.9, 0xEDE6D6, 0, fy - 0.04, 0);
  b.box(W - 0.2, 0.06, D - 0.2, 0xB9A47A, 0, fy + 0.03, 0);                                                    // the vault floor
  for (const x of [-W / 2, W / 2]) for (const z of [-D / 2, D / 2]) b.box(0.42, H, 0.42, st, x, fy + H / 2, z);   // corner posts
  for (const x of [-W / 6, W / 6]) for (const z of [-D / 2, D / 2]) b.box(0.2, H, 0.2, st, x, fy + H / 2, z);
  for (const z of [-D / 6, D / 6]) for (const x of [-W / 2, W / 2]) b.box(0.2, H, 0.2, st, x, fy + H / 2, z);
  for (const y of [fy + 0.2, y1]) { b.box(W + 0.42, 0.42, 0.42, st, 0, y, D / 2); b.box(W + 0.42, 0.42, 0.42, st, 0, y, -D / 2); b.box(0.42, 0.42, D + 0.42, st, W / 2, y, 0); b.box(0.42, 0.42, D + 0.42, st, -W / 2, y, 0); }
  for (const x of [-W / 6, W / 6]) b.box(0.24, 0.3, D, st, x, y1, 0);                                         // roof beams
  b.box(4.2, 0.5, 0.3, 0x5A5F68, 0, y1 + 0.1, -1.6); b.box(4.2, 0.5, 0.3, 0x5A5F68, 0, y1 + 0.1, 1.6); b.box(0.3, 0.5, 3.5, 0x5A5F68, -2.0, y1 + 0.1, 0); b.box(0.3, 0.5, 3.5, 0x5A5F68, 2.0, y1 + 0.1, 0);   // the hatch in the roof
  gl.box(W, H, 0.06, 0xffffff, 0, fy + H / 2, D / 2); gl.box(W, H, 0.06, 0xffffff, 0, fy + H / 2, -D / 2); gl.box(0.06, H, D, 0xffffff, W / 2, fy + H / 2, 0); gl.box(0.06, H, D, 0xffffff, -W / 2, fy + H / 2, 0);
  gl.box(W, 0.06, D / 2 - 1.75, 0xffffff, 0, y1, -(D / 4 + 0.875)); gl.box(W, 0.06, D / 2 - 1.75, 0xffffff, 0, y1, D / 4 + 0.875); gl.box(W / 2 - 2.0, 0.06, 3.5, 0xffffff, -(W / 4 + 1.0), y1, 0); gl.box(W / 2 - 2.0, 0.06, 3.5, 0xffffff, W / 4 + 1.0, y1, 0);
  const m = b.mesh(); g.add(m); const gm = new THREE.Mesh(gl.geo(), GLASS_M); gm.renderOrder = 2; g.add(gm);
  g.userData = { W, D, H, floorY: fy + 0.06 }; return g;
}
// round vault door, facing +z (the disc lies in the xy plane); the door hangs on a pivot at its -x edge (userData.pivot, rotate y to open)
export function vaultDoor(R = 2.6) {
  const g = new THREE.Group(), b = new GB(), st = 0xBFC5CC, dk = 0x5A606A;
  b.add(new THREE.TorusGeometry(R + 0.3, 0.32, 8, 28), dk, M(0, 0, 0)); g.add(b.mesh());
  const pivot = new THREE.Group(); pivot.position.set(-R - 0.3, 0, 0.35); g.add(pivot);
  const d = new GB(), cx = R + 0.3;
  d.cyl(R, R, 0.7, 28, st, cx, 0, 0, Math.PI / 2, 0, 0); d.cyl(R * 0.8, R * 0.8, 0.78, 28, 0xA9B0B8, cx, 0, 0, Math.PI / 2, 0, 0);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; d.cyl(0.14, 0.14, 0.9, 8, dk, cx + Math.cos(a) * R * 0.9, Math.sin(a) * R * 0.9, 0, Math.PI / 2, 0, 0); }
  d.add(new THREE.TorusGeometry(R * 0.42, 0.08, 6, 20), dk, M(cx, 0, 0.55)); for (let i = 0; i < 3; i++) d.box(R * 0.84, 0.11, 0.11, dk, cx, 0, 0.55, 0, 0, i * Math.PI / 3); d.cyl(0.22, 0.22, 0.4, 10, dk, cx, 0, 0.5, Math.PI / 2, 0, 0);
  d.box(0.5, 0.7, 0.5, dk, 0.1, R * 0.5, -0.2); d.box(0.5, 0.7, 0.5, dk, 0.1, -R * 0.5, -0.2);                 // hinges
  pivot.add(d.mesh()); g.userData = { pivot, R }; return g;
}
// a bundle of banknotes (for InstancedMesh with MAT): green block with a paper band, 1.0 x 0.42 x 0.6, origin at its centre
export const CASH = (() => { const b = new GB(); b.box(1.0, 0.42, 0.6, 0x5E9E5A, 0, 0, 0); b.box(0.22, 0.44, 0.62, 0xF2EEE2, 0, 0, 0); b.box(0.9, 0.02, 0.5, 0x7CB874, 0, 0.215, 0); return b.geo(); })();
// a share certificate (for InstancedMesh with MAT): a thin cream sheet with an amber seal, 1.0 x 0.7
export const CERT = (() => { const b = new GB(); b.box(1.0, 0.02, 0.7, 0xFBF6E8, 0, 0, 0); b.box(0.8, 0.025, 0.06, 0xC9BFA6, 0, 0.005, -0.2); b.box(0.6, 0.025, 0.05, 0xC9BFA6, -0.1, 0.005, 0.0); b.cyl(0.11, 0.11, 0.03, 10, 0xE2A23A, 0.32, 0.01, 0.2); return b.geo(); })();
// a tall stone slab for a list (the list itself is a textured plane the scene puts on the +z face, 0.62 in front of the centre)
export function listSlab(W = 13, H = 18) { const b = new GB(); b.box(W + 2, 1.0, 4, 0xCFC7B6, 0, 0.5, 0); b.box(W, H, 1.2, 0xE9E3D6, 0, 1 + H / 2, 0); b.box(W + 0.6, 0.6, 1.5, 0xD6CEBC, 0, 1 + H + 0.3, 0); b.box(0.3, H, 1.3, 0xD6CEBC, -W / 2, 1 + H / 2, 0); b.box(0.3, H, 1.3, 0xD6CEBC, W / 2, 1 + H / 2, 0); return b.mesh(); }
// a stone pedestal, top at y = h
export function pedestal(h = 1.3, r = 0.9) { const b = new GB(); b.cyl(r * 1.25, r * 1.35, 0.25, 10, 0xD6CEBC, 0, 0.125, 0); b.cyl(r, r, h - 0.45, 10, 0xEDE6D6, 0, 0.25 + (h - 0.45) / 2, 0); b.cyl(r * 1.2, r * 1.1, 0.2, 10, 0xD6CEBC, 0, h - 0.1, 0); return b.mesh(); }

// ───────── Silver, November 2026 (episode 7): silver bars (ingots), solar panels, a factory, a savings jar
// an ingot (for InstancedMesh with a material that sets the colour): a frustum with a rectangular base L x W, height H, a shallow stamp on top; origin at its centre, long side along x
export function INGOT(L = 2.6, H = 0.66, W = 1.2) {
  const b = new GB(), m = new THREE.Matrix4().makeScale(L / Math.SQRT2, 1, W / Math.SQRT2).multiply(new THREE.Matrix4().makeRotationY(Math.PI / 4));
  b.add(new THREE.CylinderGeometry(0.84, 1, H, 4, 1), 0xFFFFFF, m);
  const m2 = new THREE.Matrix4().makeTranslation(0, H / 2, 0).multiply(new THREE.Matrix4().makeScale(L * 0.62 / Math.SQRT2, 1, W * 0.5 / Math.SQRT2)).multiply(new THREE.Matrix4().makeRotationY(Math.PI / 4));
  b.add(new THREE.CylinderGeometry(0.9, 1, 0.05, 4, 1), 0xE4E7EC, m2);
  return b.geo();
}
// a solar panel on a post: dark blue cells with a light grid, tilted toward +x; origin at the foot of the post
export function solarPanel(w = 3.4, d = 2.0) {
  const b = new GB(), tilt = 0.5, y = 1.5;
  b.cyl(0.09, 0.12, y, 6, 0x8A8F96, 0, y / 2, 0); b.box(0.5, 0.12, 0.3, 0x8A8F96, 0, y, 0);
  const P = (x, z) => [x * Math.cos(tilt), y + 0.12 + x * Math.sin(tilt), z];
  b.box(d, 0.08, w, 0x24365E, ...P(0, 0), 0, 0, tilt); b.box(d + 0.12, 0.05, w + 0.12, 0xC9CED6, ...P(0, 0).map((v, i) => i === 1 ? v - 0.05 : v), 0, 0, tilt);
  for (let i = 1; i < 4; i++) b.box(d, 0.1, 0.04, 0x8FA6C8, ...P(0, -w / 2 + i * w / 4), 0, 0, tilt);
  for (let i = 1; i < 3; i++) b.box(0.04, 0.1, w, 0x8FA6C8, ...P(-d / 2 + i * d / 3, 0), 0, 0, tilt);
  return b.mesh();
}
// a factory (front toward +x): brick-red body, sawtooth roof with glazing, a chimney, a big door; userData.door = [x, y, z] of the doorway
export function factory(L = 16, D = 12, H = 6) {
  const b = new GB(), wall = 0xC9765A, trim = 0xEDE6D6;
  b.box(L, H, D, wall, 0, H / 2, 0); b.box(L + 0.3, 0.4, D + 0.3, trim, 0, H + 0.2, 0);
  for (let i = 0; i < 4; i++) { const x = -L / 2 + (i + 0.5) * L / 4; b.add(prismGeo(D, L / 8, 2.4), 0xB9B2A6, M(x, H + 0.4, 0, 0, Math.PI / 2, 0)); b.box(0.12, 2.0, D - 0.4, 0x7FB2D0, x + L / 8 - 0.15, H + 1.4, 0, 0, 0, 0.25); }
  b.cyl(0.8, 1.0, 9, 10, 0xB25A44, -L / 2 + 2.2, H + 4.5, -D / 2 + 2.2); b.cyl(0.95, 0.95, 0.5, 10, trim, -L / 2 + 2.2, H + 8.8, -D / 2 + 2.2);
  b.box(0.3, 4.2, 4.6, 0x3A3F48, L / 2 + 0.05, 2.1, 0); b.box(0.4, 0.4, 5.2, trim, L / 2 + 0.1, 4.4, 0);
  for (const z of [-D / 2 + 1.6, D / 2 - 1.6]) b.box(0.14, 1.4, 2.2, 0x7FB2D0, L / 2 + 0.05, 3.2, z);
  const m = b.mesh(); m.userData = { door: [L / 2 + 0.2, 1.6, 0], L, D, H }; return m;
}
// a savings jar on a pedestal: glass cylinder (transparent, separate mesh) with a lid; userData: inner radius, floorY, H
export function savingsJar(R = 1.4, H = 2.8, ph = 1.2) {
  const g = new THREE.Group(), b = new GB();
  b.cyl(R * 1.35, R * 1.45, 0.25, 12, 0xD6CEBC, 0, 0.125, 0); b.cyl(R * 1.1, R * 1.1, ph - 0.45, 12, 0xEDE6D6, 0, 0.25 + (ph - 0.45) / 2, 0); b.cyl(R * 1.3, R * 1.2, 0.2, 12, 0xD6CEBC, 0, ph - 0.1, 0);
  b.cyl(R + 0.08, R + 0.08, 0.12, 16, 0xC9CED6, 0, ph + 0.06, 0); b.cyl(R * 0.75, R * 0.85, 0.3, 16, 0xE2B24A, 0, ph + H + 0.15, 0); b.box(R * 0.9, 0.06, 0.18, 0x5A4A2A, 0, ph + H + 0.31, 0);
  g.add(b.mesh()); const gl = new THREE.Mesh(new THREE.CylinderGeometry(R, R, H, 16, 1, true), GLASS_M); gl.position.y = ph + 0.12 + H / 2; gl.renderOrder = 2; g.add(gl);
  g.userData = { R, floorY: ph + 0.12, H }; return g;
}

// ───────── Silver Thursday, Texas and New York, 1979–80 (episode 8): oil derricks, a pumpjack, a desk telephone, a banknote
// strut: a thin cylinder from point a to point c (for lattices)
const _sq = new THREE.Quaternion(), _sy = new THREE.Vector3(0, 1, 0);
export function strut(b, a, c, r, col, n = 5) { const d = new THREE.Vector3(c[0] - a[0], c[1] - a[1], c[2] - a[2]), L = d.length(); _sq.setFromUnitVectors(_sy, d.normalize()); return b.add(new THREE.CylinderGeometry(r, r, L, n), col, new THREE.Matrix4().compose(new THREE.Vector3((a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2), _sq, new THREE.Vector3(1, 1, 1))); }
// a lattice oil derrick, h tall, base side s, with a small engine house on +x
export function derrick(h = 14, s = 3.4, col = 0x6A3E2E) {
  const b = new GB(), tp = s * 0.22, lv = 5, P = (k, y) => { const w = (s + (tp - s) * y / h) / 2; return [[-w, y, -w], [w, y, -w], [w, y, w], [-w, y, w]][k]; };
  for (let k = 0; k < 4; k++) strut(b, P(k, 0.5), P(k, h), 0.12, col);
  for (let i = 0; i <= lv; i++) { const y = 0.5 + i * (h - 0.5) / lv; for (let k = 0; k < 4; k++) strut(b, P(k, y), P((k + 1) % 4, y), 0.07, col); if (i < lv) for (let k = 0; k < 4; k++) strut(b, P(k, y), P((k + 1) % 4, y + (h - 0.5) / lv), 0.05, col); }
  b.box(s + 1.4, 0.5, s + 1.4, 0x9A7A5A, 0, 0.25, 0); b.box(tp + 0.7, 0.3, tp + 0.7, col, 0, h + 0.15, 0); b.cyl(0.28, 0.28, 0.5, 6, 0x3A3A3A, 0, h + 0.6, 0, Math.PI / 2, 0, 0);
  b.box(1.6, 1.4, 1.6, 0x8A8F96, s / 2 + 1.6, 0.7, 0); b.box(1.8, 0.14, 1.8, 0x6A6E74, s / 2 + 1.6, 1.45, 0);
  return b.mesh();
}
// a pumpjack ("nodding donkey") facing +x: base, A-frame, gearbox; userData.beam (a group at the pivot) rocks about z
export function pumpjack(col = 0x3A4A5A) {
  const g = new THREE.Group(), b = new GB(), hy = 3.2;
  b.box(6.6, 0.4, 1.7, 0x6A6E74, 0, 0.2, 0); b.box(1.3, 1.0, 1.1, 0x8A8F96, -2.4, 0.9, 0); b.cyl(0.35, 0.45, 0.5, 8, 0x5A5F66, 3.5, 0.45, 0);
  strut(b, [-0.5, 0.4, -0.65], [0, hy, 0], 0.14, col); strut(b, [-0.5, 0.4, 0.65], [0, hy, 0], 0.14, col); strut(b, [0.9, 0.4, 0], [0, hy, 0], 0.14, col);
  g.add(b.mesh());
  const beam = new THREE.Group(); beam.position.set(0, hy, 0); g.add(beam);
  const bb = new GB(); bb.box(5.6, 0.36, 0.42, col, 0.5, 0.22, 0); bb.box(0.55, 1.7, 0.75, 0xC8423A, 3.35, -0.25, 0); bb.box(0.6, 0.6, 0.6, col, -2.2, 0.05, 0); bb.cyl(0.05, 0.05, 2.1, 5, 0x2A2A2A, 3.62, -1.3, 0);
  beam.add(bb.mesh()); g.userData = { beam }; return g;
}
// a 1980 desk telephone (oversized, storybook scale): body and dial; userData.handset lies on top along z and can jump when it rings
export function deskPhone(col = 0xC8423A) {
  const g = new THREE.Group(), b = new GB();
  b.box(1.1, 0.34, 1.0, col, 0, 0.17, 0); b.box(0.86, 0.22, 0.8, col, -0.05, 0.42, 0); b.cyl(0.27, 0.27, 0.05, 14, 0xF4F2EC, 0.33, 0.37, 0, 0, 0, -0.35); b.cyl(0.08, 0.08, 0.07, 8, col, 0.34, 0.39, 0, 0, 0, -0.35);
  g.add(b.mesh());
  const h = new GB(); h.box(0.22, 0.16, 1.2, col, 0, 0, 0); h.box(0.3, 0.2, 0.3, col, 0, -0.06, -0.52); h.box(0.3, 0.2, 0.3, col, 0, -0.06, 0.52);
  const hs = h.mesh(); hs.position.set(-0.08, 0.66, 0); g.add(hs); g.userData = { handset: hs }; return g;
}
// a banknote (for a single mesh with MAT): green sheet with a pale border and a plain oval (no real design), 2.6 x 1.15, origin at its centre
export const BILL = (() => { const b = new GB(); b.box(2.6, 0.03, 1.15, 0x7FB27A, 0, 0, 0); b.box(2.36, 0.035, 0.93, 0x5E9E5A, 0, 0, 0); b.cyl(0.3, 0.3, 0.04, 14, 0xD8E8C8, 0, 0, 0, 0, 0, 0); b.box(0.5, 0.04, 0.12, 0xD8E8C8, -0.85, 0, -0.3); b.box(0.5, 0.04, 0.12, 0xD8E8C8, 0.85, 0, 0.3); return b.geo(); })();
// episode 13 (a board vote, 23 Nov 2026): a raised arm for a seated or standing person (origin at the shoulder, arm pointing up +y; scale.y 0 → 1 raises it)
export function hand(sleeve = 0x2B2F3A, skin = 0x8D5E3F) { const b = new GB(); b.cyl(0.075, 0.085, 0.72, 6, sleeve, 0, 0.36, 0); b.ball(0.12, 0, skin, 0, 0.8, 0); b.box(0.05, 0.16, 0.05, skin, 0.06, 0.92, 0); return b.mesh(); }
// glass meeting room on a low plinth: frame posts, an open roof of beams, four glass walls (GLASS_M); seen into from above, origin at the floor centre
export function pavilion(Wd = 11, Dp = 8, Ht = 3.6) {
  const g = new THREE.Group(), b = new GB(), fr = 0xF1EDE4;
  b.box(Wd + 0.8, 0.3, Dp + 0.8, 0xCFC7B6, 0, 0.15, 0); b.box(Wd, 0.04, Dp, 0xB9A88A, 0, 0.32, 0);
  for (const x of [-Wd / 2, Wd / 2]) for (const z of [-Dp / 2, Dp / 2]) b.box(0.24, Ht, 0.24, fr, x, 0.3 + Ht / 2, z);
  for (const s of [-1, 1]) { b.box(Wd + 0.5, 0.32, 0.36, fr, 0, 0.3 + Ht + 0.16, s * Dp / 2); b.box(0.36, 0.32, Dp + 0.5, fr, s * Wd / 2, 0.3 + Ht + 0.16, 0); }   // open roof: a frame of beams, so the room can be seen from above
  g.add(b.mesh());
  const gl = new GB(); gl.box(Wd, Ht, 0.06, 0xFFFFFF, 0, 0.3 + Ht / 2, -Dp / 2); gl.box(Wd, Ht, 0.06, 0xFFFFFF, 0, 0.3 + Ht / 2, Dp / 2); gl.box(0.06, Ht, Dp, 0xFFFFFF, -Wd / 2, 0.3 + Ht / 2, 0); gl.box(0.06, Ht, Dp, 0xFFFFFF, Wd / 2, 0.3 + Ht / 2, 0);
  const glass = new THREE.Mesh(gl.geo(), GLASS_M); glass.renderOrder = 1; g.add(glass);
  g.userData = { floorY: 0.34, Wd, Dp, Ht }; return g;
}
// ───────── Gold in a year of war, November 2026 (episode 16): an oil barrel, an oil tanker, a seesaw
// an oil barrel (dark blue drum with red hoops), origin at its centre, axis along y, 5.2 tall
export function oilBarrel() { const g = new THREE.Group(), b = new GB(); b.cyl(2.6, 2.6, 5.2, 16, 0x24324A, 0, 0, 0); for (const y of [-1.7, 0, 1.7]) b.cyl(2.68, 2.68, 0.36, 16, 0xC8423A, 0, y, 0); b.cyl(2.3, 2.3, 0.1, 16, 0x1A2436, 0, 2.62, 0); b.cyl(0.4, 0.4, 0.2, 8, 0x8A8F96, 1.2, 2.7, 0.4); g.add(b.mesh()); return g; }
// an oil tanker (for a Mesh with MAT): dark hull with a red waterline, white bridge at the stern (-x), bow toward +x; 46 long, origin at the waterline centre
export const TANKER = (() => { const b = new GB(); b.box(46, 4.4, 9, 0x2E3B4E, 0, 2.2, 0); b.box(46.4, 0.5, 9.4, 0xC8423A, 0, 0.5, 0); b.box(44, 0.4, 8.4, 0x6A6E74, 0, 4.6, 0); b.box(7, 6, 8.4, 0xF1EDE4, -17, 7.6, 0); b.box(2, 3, 2, 0x2E3B4E, -18, 12, 0); b.cone(3.2, 6, 4, 0x2E3B4E, 23.5, 2.2, 0, 0, Math.PI / 4, -Math.PI / 2);
  for (let k = 0; k < 5; k++) b.cyl(0.6, 0.6, 0.6, 8, 0xC9CED6, -8 + k * 6.5, 5.1, 0); return b.geo(); })();
// a seesaw: a stone base and a three-sided fulcrum (one mesh) plus a plank group pivoting at userData.pivotY (rotate plank.rotation.z; +z lifts the +x end)
export function seesaw(L = 15) { const g = new THREE.Group(), b = new GB(); b.add(new THREE.CylinderGeometry(0.01, 1.7, 2.6, 3, 1), 0x6A6E74, new THREE.Matrix4().makeTranslation(0, 1.3, 0).multiply(new THREE.Matrix4().makeRotationY(Math.PI / 2))); b.box(5, 0.3, 3, 0xD6CEBC, 0, 0.15, 0); g.add(b.mesh());
  const plank = new THREE.Group(); plank.position.y = 2.75; const p = new GB(); p.box(L, 0.4, 2.6, 0xC9A27A, 0, 0, 0); p.box(L + 0.2, 0.1, 2.7, 0xB08A5A, 0, 0.24, 0); p.box(0.7, 0.6, 2.9, 0x8A6A4A, -L / 2 + 0.3, 0.4, 0); p.box(0.7, 0.6, 2.9, 0x8A6A4A, L / 2 - 0.3, 0.4, 0); plank.add(p.mesh()); g.add(plank);
  g.userData = { plank, pivotY: 2.75, end: L / 2 - 1.9 }; return g; }
// ───────── Taiwan's stock crash, November 2026 (episode 17): a very tall tower of eight stacked, flared sections on a podium, a spire on top
// (a generic stacked skyscraper; origin at ground centre; userData.h = height to the spire tip, userData.ring = the lit window bands' material)
export function stackTower(o = {}) {
  const g = new THREE.Group(), b = new GB(), lw = new GB(), glass = o.glass ?? 0x3E7F86, fr = o.frame ?? 0xD3E6E2, base = o.base ?? 0x5E8E8C, Q = Math.PI / 4;
  b.box(26, 9, 26, base, 0, 4.5, 0); b.box(27, 0.6, 27, fr, 0, 9.3, 0);
  b.cyl(7.6, 10.4, 26, 4, glass, 0, 9.6 + 13, 0, 0, Q, 0); b.cyl(8.0, 8.0, 0.6, 4, fr, 0, 9.6 + 26, 0, 0, Q, 0);
  let y = 9.6 + 26.3; const n = o.n ?? 8, sh = o.sh ?? 9.4;
  for (let i = 0; i < n; i++) {
    b.cyl(9.0, 6.6, sh, 4, glass, 0, y + sh / 2, 0, 0, Q, 0); b.cyl(9.3, 9.3, 0.55, 4, fr, 0, y + sh - 0.2, 0, 0, Q, 0);
    lw.cyl(8.1, 7.3, 0.7, 4, 0xFFFFFF, 0, y + sh * 0.62, 0, 0, Q, 0); lw.cyl(7.6, 7.0, 0.7, 4, 0xFFFFFF, 0, y + sh * 0.3, 0, 0, Q, 0);
    y += sh;
  }
  b.cyl(5.2, 6.6, 6, 4, glass, 0, y + 3, 0, 0, Q, 0); y += 6; b.cyl(2.6, 3.4, 7, 8, fr, 0, y + 3.5, 0); y += 7; b.cyl(0.35, 1.0, 22, 6, 0xE6ECEA, 0, y + 11, 0); y += 22;
  const body = b.mesh(); g.add(body);
  const ringM = new THREE.MeshLambertMaterial({ color: 0xFFE7B0, emissive: 0xFFC46A, emissiveIntensity: 0.2 }); const ring = new THREE.Mesh(lw.geo(), ringM); g.add(ring);
  g.userData = { h: y, ring: ringM }; return g;
}
// ───────── AI debt, November 2026 (episode 18): a tower crane, a windowless data centre, an umbrella (insurance)
// a tower crane: lattice mast h tall, jib of length L along +x, counter-jib with weights on -x, cab; userData.top = the slewing part (rotate y), hook = the hook block (move y), hookX
export function crane(h = 30, L = 22, col = 0xF2B233) {
  const g = new THREE.Group(), b = new GB(), s = 1.2;
  b.box(3.2, 0.8, 3.2, 0x8A8F96, 0, 0.4, 0);
  for (const [x, z] of [[-s, -s], [s, -s], [-s, s], [s, s]]) b.box(0.22, h, 0.22, col, x * 0.5, h / 2 + 0.8, z * 0.5);
  for (let y = 0.8; y < h; y += 2.4) { strut(b, [-0.6, y, -0.6], [0.6, y + 2.4, -0.6], 0.07, col, 4); strut(b, [-0.6, y, 0.6], [0.6, y + 2.4, 0.6], 0.07, col, 4); strut(b, [0.6, y, -0.6], [0.6, y + 2.4, 0.6], 0.07, col, 4); strut(b, [-0.6, y, -0.6], [-0.6, y + 2.4, 0.6], 0.07, col, 4); }
  g.add(b.mesh());
  const top = new THREE.Group(); top.position.y = h + 0.8; const t = new GB();
  t.box(1.6, 1.6, 1.6, 0xE9E3D6, 0.9, 0.8, 0.9); t.box(1.2, 0.9, 1.0, 0x7FB2D0, 1.2, 0.95, 1.45);            // the cab
  t.box(L, 0.5, 0.9, col, L / 2, 1.9, 0); t.box(L - 2, 0.12, 0.12, col, L / 2, 2.6, 0.38); t.box(L - 2, 0.12, 0.12, col, L / 2, 2.6, -0.38);   // the jib
  for (let x = 1; x < L - 1; x += 1.6) strut(t, [x, 1.9, 0], [x + 0.8, 2.6, 0], 0.06, col, 4);
  t.box(7, 0.6, 1.0, col, -3.5, 1.9, 0); t.box(2.2, 1.6, 1.4, 0x8A8F96, -5.6, 1.4, 0);                         // the counter-jib and its weights
  t.cone(0.7, 3.4, 4, col, 0, 4.0, 0, 0, Math.PI / 4, 0); strut(t, [0, 5.6, 0], [L * 0.7, 2.2, 0], 0.05, 0x5A5F66, 4); strut(t, [0, 5.6, 0], [-6, 2.2, 0], 0.05, 0x5A5F66, 4);
  top.add(t.mesh()); g.add(top);
  const hb = new GB(); hb.box(0.05, 1, 0.05, 0x3A3F48, 0, 0.5, 0); const cable = new THREE.Mesh(hb.geo(), MAT); const hook = new THREE.Group(); const hk = new GB(); hk.box(0.7, 0.5, 0.5, 0xC8423A, 0, 0, 0); hk.cone(0.18, 0.5, 4, 0x3A3F48, 0, -0.45, 0, Math.PI, 0, 0); hook.add(new THREE.Mesh(hk.geo(), MAT));
  top.add(cable, hook); g.userData = { top, hook, cable, hookX: L * 0.65, h }; return g;
}
// a data centre (front toward +z): a long windowless box with louvres, a blue status strip, rooftop cooling fans and two generators; userData: L, D, H, signY, signZ
export function dataCenter(L = 30, D = 16, H = 7, o = {}) {
  const b = new GB(), wall = o.wall ?? 0xE4E2DC, trim = 0xC9CCD0, dark = 0x3A3F48;
  b.box(L, H, D, wall, 0, H / 2, 0); b.box(L + 0.4, 0.45, D + 0.4, trim, 0, H + 0.22, 0);
  for (let x = -L / 2 + 2; x < L / 2 - 1; x += 2.2) { b.box(1.5, H * 0.5, 0.12, 0xBFC3C8, x, H * 0.45, D / 2 + 0.05); b.box(1.5, H * 0.5, 0.12, 0xBFC3C8, x, H * 0.45, -D / 2 - 0.05); }
  b.box(L * 0.9, 0.3, 0.14, o.strip ?? 0x3E8FD0, 0, H * 0.85, D / 2 + 0.08);
  for (let i = 0; i < Math.floor(L / 5); i++) for (const z of [-D / 4, D / 4]) { const x = -L / 2 + 2.6 + i * 5; b.box(3.6, 1.0, 3.6, 0xAEB3B8, x, H + 0.95, z); b.cyl(1.3, 1.3, 0.18, 12, dark, x, H + 1.5, z); b.box(2.4, 0.06, 0.2, 0x8A8F96, x, H + 1.62, z, 0, i * 0.7, 0); }
  b.box(3.4, 2.4, 2.2, 0x6A7480, L / 2 + 2.4, 1.2, D / 4); b.box(3.4, 2.4, 2.2, 0x6A7480, L / 2 + 2.4, 1.2, -D / 4); b.cyl(0.25, 0.25, 1.4, 6, dark, L / 2 + 3.4, 3.1, D / 4); b.cyl(0.25, 0.25, 1.4, 6, dark, L / 2 + 3.4, 3.1, -D / 4);
  b.box(4.4, 3.6, 0.2, 0x5A6470, -L / 2 + 4, 1.8, D / 2 + 0.06);
  const m = b.mesh(); m.userData = { L, D, H, signY: H * 0.62, signZ: D / 2 + 0.12 }; return m;
}
// an umbrella (insurance): eight wedges in two colours, ribs, a pole and a hook handle; origin at the handle's bottom, canopy at y ~ 2.4*s
export function umbrella(s = 1, c1 = 0xC8423A, c2 = 0xF6EFE2) {
  const b = new GB(), R = 1.6 * s, h = 0.7 * s, y = 2.4 * s;
  for (let k = 0; k < 8; k++) b.add(new THREE.ConeGeometry(R, h, 2, 1, false, k * Math.PI / 4, Math.PI / 4), k % 2 ? c2 : c1, M(0, y, 0));
  b.cyl(0.035 * s, 0.035 * s, y + 0.5 * s, 5, 0x5A4A3A, 0, (y + 0.5 * s) / 2 - 0.1 * s, 0); b.ball(0.07 * s, 0, 0x5A4A3A, 0, y + h / 2 + 0.05 * s, 0);
  b.add(new THREE.TorusGeometry(0.16 * s, 0.035 * s, 4, 10, Math.PI), 0x5A4A3A, M(0.16 * s, -0.1 * s, 0, 0, 0, Math.PI));
  return b.mesh();
}
// ───────── The Coldcard seed flaw, 2026 (episode 20): a hardware wallet, dice, a recipe book, a key, a balance scale
// hwWallet(): a generic hardware wallet standing upright (a slab with a small screen and a 4×3 keypad, no brand), screen facing +z; origin at ground centre.
// userData.screen = [x, y, z, w, h] of the screen in local space (put a canvas plane there)
export function hwWallet(o = {}) {
  const b = new GB(), body = o.body ?? 0x2B2F36, edge = o.edge ?? 0x434A56, key = o.key ?? 0xE9E4DA, W = 4.2, H = 7.2, D = 1.0;
  b.box(W, H, D, body, 0, H / 2, 0); b.box(W + 0.16, 0.22, D + 0.16, edge, 0, H - 0.05, 0); b.box(W + 0.16, 0.22, D + 0.16, edge, 0, 0.11, 0);
  b.box(0.16, H - 0.4, D + 0.12, edge, -W / 2, H / 2, 0); b.box(0.16, H - 0.4, D + 0.12, edge, W / 2, H / 2, 0);
  b.box(W - 0.6, 2.2, 0.08, 0x15181D, 0, H - 1.6, D / 2 + 0.02);                                         // screen bezel (the screen is a canvas plane)
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) b.box(0.88, 0.6, 0.18, r === 3 && c !== 1 ? (c ? 0x5FB36A : 0xD9483B) : key, (c - 1) * 1.14, 3.5 - r * 0.84, D / 2 + 0.07);
  b.box(0.7, 0.16, 0.22, 0x15181D, 1.2, H + 0.02, 0);                                                     // a card slot on top
  const m = b.mesh(); m.userData = { screen: [0, H - 1.6, D / 2 + 0.075, W - 0.95, 1.85], W, H, D }; return m;
}
// die(s): a white die with dark round pips (1 on +y, 6 on -y, 2 on +x, 5 on -x, 3 on +z, 4 on -z); origin at its centre
export function dieGeo(s = 1, o = {}) {
  const b = new GB(), col = o.color ?? 0xF6F2EA, pip = o.pip ?? 0x22252C, h = s / 2, r = s * 0.085, P = s * 0.25, th = s * 0.05;
  b.box(s, s * 0.86, s * 0.86, col, 0, 0, 0); b.box(s * 0.86, s, s * 0.86, col, 0, 0, 0); b.box(s * 0.86, s * 0.86, s, col, 0, 0, 0);   // a cube with bevelled edges
  const F = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
  for (const [u, v] of F[1]) b.cyl(r, r, th, 8, pip, u * P, h, v * P);
  for (const [u, v] of F[6]) b.cyl(r, r, th, 8, pip, u * P, -h, v * P);
  for (const [u, v] of F[2]) b.cyl(r, r, th, 8, pip, h, u * P, v * P, 0, 0, Math.PI / 2);
  for (const [u, v] of F[5]) b.cyl(r, r, th, 8, pip, -h, u * P, v * P, 0, 0, Math.PI / 2);
  for (const [u, v] of F[3]) b.cyl(r, r, th, 8, pip, u * P, v * P, h, Math.PI / 2, 0, 0);
  for (const [u, v] of F[4]) b.cyl(r, r, th, 8, pip, u * P, v * P, -h, Math.PI / 2, 0, 0);
  return b.geo();
}
// recipeBook(s): an open recipe book (cover, two pages with lines of text, a ribbon, a little pot drawn on the left page); origin at the bottom centre, spine along z
export function recipeBook(s = 1) {
  const b = new GB(), page = 0xFBF6E8, ink = 0xB9AE96;
  b.box(3.6 * s, 0.14 * s, 2.5 * s, 0x8A3A2E, 0, 0.07 * s, 0);
  for (const sx of [-1, 1]) { b.box(1.7 * s, 0.12 * s, 2.3 * s, page, sx * 0.88 * s, 0.2 * s, 0); for (let i = 0; i < 6; i++) if (!(sx < 0 && i < 3)) b.box((i % 2 ? 1.0 : 1.25) * s, 0.02 * s, 0.09 * s, ink, sx * 0.9 * s, 0.27 * s, (-0.85 + i * 0.32) * s); }
  b.cyl(0.32 * s, 0.26 * s, 0.05 * s, 10, 0xD9483B, -0.88 * s, 0.28 * s, -0.55 * s); b.box(0.5 * s, 0.05 * s, 0.07 * s, 0x6B4226, -0.5 * s, 0.29 * s, -0.55 * s);   // a pot and its handle
  b.box(0.12 * s, 0.03 * s, 1.6 * s, 0xD9A441, 0.05 * s, 0.28 * s, 0.6 * s);                                 // ribbon
  return b.mesh();
}
// keyGeo(s): a key lying along +x (ring at the origin, teeth at the far end); use with a gold material
export function keyGeo(s = 1) { const b = new GB(); b.add(new THREE.TorusGeometry(0.42 * s, 0.14 * s, 6, 14), 0xFFFFFF, M(0, 0, 0)); b.box(1.7 * s, 0.2 * s, 0.16 * s, 0xFFFFFF, 1.25 * s, 0, 0); b.box(0.18 * s, 0.42 * s, 0.16 * s, 0xFFFFFF, 1.85 * s, -0.24 * s, 0); b.box(0.16 * s, 0.3 * s, 0.16 * s, 0xFFFFFF, 1.5 * s, -0.18 * s, 0); return b.geo(); }
// balance(s): a balance scale (base, post, beam, two pans hanging on three rods); userData.beam tips around z, userData.pans = [left, right]
export function balance(s = 1) {
  const g = new THREE.Group(), b = new GB(), br = 0xC9A23A, dk = 0x6A5530;
  b.cyl(1.4 * s, 1.7 * s, 0.45 * s, 12, dk, 0, 0.22 * s, 0); b.cyl(0.2 * s, 0.26 * s, 6.2 * s, 8, br, 0, 3.3 * s, 0); b.ball(0.4 * s, 1, br, 0, 6.5 * s, 0); g.add(b.mesh());
  const beam = new THREE.Group(); beam.position.y = 6.2 * s; g.add(beam);
  const bb = new GB(); bb.box(7.4 * s, 0.24 * s, 0.24 * s, br, 0, 0, 0); bb.ball(0.2 * s, 0, br, -3.7 * s, 0, 0); bb.ball(0.2 * s, 0, br, 3.7 * s, 0, 0); beam.add(bb.mesh());
  const pans = [-1, 1].map(sx => { const pg = new THREE.Group(); pg.position.set(sx * 3.6 * s, 0, 0); const p = new GB(); for (const a of [0, 2.1, 4.2]) p.cyl(0.03 * s, 0.03 * s, 2.7 * s, 4, dk, Math.cos(a) * 0.55 * s, -1.35 * s, Math.sin(a) * 0.55 * s, Math.sin(a) * 0.2, 0, -Math.cos(a) * 0.2); p.cyl(1.15 * s, 0.85 * s, 0.26 * s, 14, br, 0, -2.75 * s, 0); pg.add(p.mesh()); beam.add(pg); return pg; });
  g.userData = { beam, pans }; return g;
}
// ───────── Warren Buffett's Thanksgiving gift, November 2026 (episode 21): a coin tower, a front porch, an autumn tree
// coinTowerGeo(r, h, t): a stack of coins h tall (coins t thick, radius r, a slightly narrower groove between coins), white so the material sets the colour; origin at the bottom centre
export function coinTowerGeo(r = 2.4, h = 10, t = 0.55) {
  const b = new GB(), n = Math.max(1, Math.round(h / t)), th = h / n;
  for (let i = 0; i < n; i++) { const y = th * (i + 0.5), j = ((i * 7) % 5 - 2) * 0.05 * r; b.cyl(r, r, th * 0.84, 18, 0xFFFFFF, j, y, -j * 0.6); b.cyl(r * 0.93, r * 0.93, th, 18, 0xC9BD9A, j, y, -j * 0.6); }
  return b.geo();
}
// porch(w, d): a front porch for a house (floor, three steps toward +z, four posts, a flat roof with white trim, a railing); origin at ground centre, the house wall at z = -d/2
export function porch(w = 7, d = 2.6, o = {}) {
  const b = new GB(), wood = o.floor ?? 0x9A7A5A, trim = o.trim ?? 0xF6F1E6, roof = o.roof ?? 0x6A5A52, fh = 0.75;
  b.box(w, fh, d, wood, 0, fh / 2, 0); for (let i = 0; i < 3; i++) b.box(2.0, fh * (3 - i) / 3, 0.42, 0xB8A88A, 0, fh * (3 - i) / 6, d / 2 + 0.21 + i * 0.42);
  for (const x of [-w / 2 + 0.25, -1.3, 1.3, w / 2 - 0.25]) b.box(0.26, 2.7, 0.26, trim, x, fh + 1.35, d / 2 - 0.25);
  b.box(w + 0.4, 0.26, d + 0.4, trim, 0, fh + 2.83, 0.05); b.box(w + 0.6, 0.18, d + 0.6, roof, 0, fh + 3.05, 0.05);
  for (const s of [-1, 1]) { b.box(w / 2 - 1.6, 0.12, 0.12, trim, s * (w / 4 + 0.65), fh + 0.95, d / 2 - 0.25); for (let k = 0; k < 5; k++) b.box(0.08, 0.9, 0.08, trim, s * (1.75 + k * (w / 2 - 2.0) / 5), fh + 0.5, d / 2 - 0.25); }
  return b.mesh();
}
// autumnTree(h, rand): a round broadleaf tree in autumn colours (or o.green for summer), origin at ground centre
export function autumnTree(h = 6, rand = Math.random, o = {}) {
  const b = new GB(), P = o.green ? [0x3F8F57, 0x4C9A62, 0x357F4C, 0x5AA86A] : [0xE08A2E, 0xD9622B, 0xF2B544, 0xC94F2E, 0xE9A23B];
  b.cyl(0.2, 0.3, h * 0.55, 6, 0x6B4A30, 0, h * 0.27, 0); b.cyl(0.08, 0.1, h * 0.3, 5, 0x6B4A30, 0.35, h * 0.55, 0, 0, 0, -0.6);
  for (let i = 0; i < 4; i++) b.ball(h * (0.22 + rand() * 0.08), 1, P[Math.floor(rand() * P.length)], (rand() - 0.5) * h * 0.4, h * (0.62 + rand() * 0.18), (rand() - 0.5) * h * 0.4);
  return b.mesh();
}

// ───────── The 12-second trap, Ethereum 2023-2026 (episode 23): trading robots, block cars on rails, a sealing gantry, a trader's desk, chairs, a gavel
// a trading robot (facing +x): tracked base, boxy body, head with a dark visor; the eyes are a second mesh (userData.eyes) with a glowing material; o.body/o.trim/o.acc colours
export function robot(o = {}) {
  const g = new THREE.Group(), b = new GB(), e = new GB(), body = o.body ?? 0xB8C0CC, trim = o.trim ?? 0x3E4A5A, acc = o.acc ?? 0xE0A23A;
  for (const s of [-1, 1]) { b.box(1.3, 0.4, 0.34, 0x2A2E36, 0, 0.2, s * 0.42); for (const x of [-0.55, 0.55]) b.cyl(0.2, 0.2, 0.36, 8, 0x4A505A, x, 0.2, s * 0.42, Math.PI / 2, 0, 0); }
  b.box(0.9, 0.16, 0.7, trim, 0, 0.47, 0); b.box(0.85, 1.0, 0.95, body, 0, 1.05, 0); b.box(0.06, 0.5, 0.6, acc, 0.44, 1.1, 0);
  b.cyl(0.12, 0.14, 0.2, 6, trim, 0, 1.64, 0); b.box(0.75, 0.6, 0.85, body, 0, 2.0, 0); b.box(0.06, 0.36, 0.72, 0x141821, 0.39, 2.02, 0);
  b.cyl(0.025, 0.025, 0.5, 4, trim, -0.1, 2.55, 0); b.ball(0.09, 0, acc, -0.1, 2.83, 0);
  for (const s of [-1, 1]) { b.box(0.22, 0.22, 0.22, trim, 0, 1.4, s * 0.58); b.box(0.6, 0.16, 0.16, body, 0.26, 1.24, s * 0.6, 0, 0, -0.55); b.box(0.18, 0.2, 0.24, trim, 0.54, 1.05, s * 0.6); }
  e.box(0.05, 0.15, 0.15, 0xFFFFFF, 0.43, 2.05, 0.18); e.box(0.05, 0.15, 0.15, 0xFFFFFF, 0.43, 2.05, -0.18);
  g.add(b.mesh()); const eyes = new THREE.Mesh(e.geo(), o.eyeMat ?? new THREE.MeshBasicMaterial({ color: 0x7FE8FF, toneMapped: false })); g.add(eyes);
  g.userData = { eyes }; return g;
}
// a block car on rails (along x): chassis on four wheels and an open-topped frame for crates; floor top at userData.floor; o.frame = frame colour
export function blockCar(L = 6.4, Wd = 3.4, Hc = 2.4, o = {}) {
  const b = new GB(), fr = o.frame ?? 0x6B7BF0, dk = 0x24272E, y0 = 1.06;
  b.box(L, 0.4, Wd - 0.3, 0x3A3F4A, 0, 0.75, 0);
  for (const x of [-L / 2 + 1.0, L / 2 - 1.0]) for (const z of [-Wd / 2 + 0.3, Wd / 2 - 0.3]) b.cyl(0.42, 0.42, 0.24, 12, dk, x, 0.42, z, Math.PI / 2, 0, 0);
  b.box(L, 0.12, Wd, 0x5A6070, 0, y0 - 0.06, 0);
  for (const x of [-L / 2, L / 2]) for (const z of [-Wd / 2, Wd / 2]) b.box(0.18, Hc, 0.18, fr, x, y0 + Hc / 2, z);
  for (const z of [-Wd / 2, Wd / 2]) { b.box(L, 0.16, 0.16, fr, 0, y0 + Hc, z); b.box(L, 0.12, 0.12, fr, 0, y0 + 0.12, z); }
  for (const x of [-L / 2, L / 2]) { b.box(0.16, 0.16, Wd, fr, x, y0 + Hc, 0); b.box(0.12, 0.12, Wd, fr, x, y0 + 0.12, 0); }
  for (const s of [-1, 1]) b.box(0.6, 0.2, 0.34, dk, s * (L / 2 + 0.3), 0.8, 0);
  const m = b.mesh(); m.userData = { L, Wd, Hc, floor: y0 }; return m;
}
// rails along x: sleepers and two steel rails, gauge = distance between the rails
export function rails(L, gauge = 2.8) { const b = new GB(); for (let x = -L / 2 + 0.6; x < L / 2; x += 1.25) b.box(0.42, 0.14, gauge + 1.1, 0x6A5848, x, 0.07, 0); for (const s of [-1, 1]) b.box(L, 0.2, 0.16, 0xA8AEB8, 0, 0.24, s * gauge / 2); return b.mesh(); }
// the sealing gantry over a track along x: two posts, a top beam with a black-and-amber stripe (the press head is separate)
export function gantry(span = 7.6, h = 7, o = {}) {   // o.one: a single post on the -z side (the beam reaches out over the track)
  const b = new GB(), st = 0x3A4250, acc = 0xF2B233;
  for (const s of (o.one ? [-1] : [-1, 1])) { b.box(0.8, h, 0.8, st, 0, h / 2, s * span / 2); b.box(1.4, 0.3, 1.4, 0x2A2E36, 0, 0.15, s * span / 2); }
  if (o.one) { b.box(0.5, 2.6, 0.5, st, 0, h - 1.2, -span / 2 + 1.4, -0.75, 0, 0); }
  b.box(1.6, 1.1, span + 0.8, st, 0, h + 0.55, 0);
  for (let i = 0; i < 10; i++) b.box(1.62, 0.32, (span + 0.8) / 10 * 0.98, i % 2 ? acc : 0x1A1C20, 0, h + 0.1, -(span + 0.8) / 2 + (i + 0.5) * (span + 0.8) / 10);
  return b.mesh();
}
// a trader's desk (front toward +z) with two monitors; the screens are a second mesh (userData.screens) with a glowing material (plain, no app)
export function deskMonitors() {
  const g = new THREE.Group(), b = new GB(), s = new GB();
  b.box(3.6, 0.14, 1.5, 0x5A4030, 0, 1.0, 0); for (const x of [-1.6, 1.6]) for (const z of [-0.6, 0.6]) b.box(0.12, 1.0, 0.12, 0x3A3F48, x, 0.5, z);
  for (const x of [-0.85, 0.85]) { const ry = x < 0 ? 0.22 : -0.22; b.box(1.4, 0.86, 0.1, 0x1E2229, x, 1.72, -0.35, 0, ry, 0); b.box(0.12, 0.42, 0.12, 0x3A3F48, x, 1.22, -0.4); b.box(0.6, 0.06, 0.4, 0x3A3F48, x, 1.08, -0.4); s.box(1.22, 0.7, 0.04, 0xFFFFFF, x, 1.72, -0.28, 0, ry, 0); }
  b.box(1.1, 0.05, 0.4, 0x2A2E36, 0, 1.09, 0.35);
  g.add(b.mesh()); const scr = new THREE.Mesh(s.geo(), new THREE.MeshBasicMaterial({ color: 0x8FDCFF, toneMapped: false })); g.add(scr); g.userData = { screens: scr }; return g;
}
// a plain chair (white, so an instance colour sets it), seat at y 0.9, back toward -x (faces +x)
export const CHAIR = (() => { const b = new GB(); b.box(0.9, 0.14, 0.9, 0xFFFFFF, 0, 0.9, 0); b.box(0.14, 1.1, 0.9, 0xFFFFFF, -0.4, 1.5, 0); for (const x of [-0.36, 0.36]) for (const z of [-0.36, 0.36]) b.box(0.09, 0.85, 0.09, 0xFFFFFF, x, 0.43, z); return b.geo(); })();
// a judge's gavel (head along y at the origin, handle along +x) and its round sounding block (origin at the ground)
export function gavelHead(s = 1) { const g = new THREE.Group(), b = new GB(); b.cyl(1.2 * s, 1.2 * s, 4.6 * s, 16, 0x6B3F22, 0, 0, 0); for (const y of [-1.85, 1.85]) b.cyl(1.3 * s, 1.3 * s, 0.55 * s, 16, 0xC9A23A, 0, y * s, 0); b.cyl(0.3 * s, 0.36 * s, 7.8 * s, 10, 0x7A4A28, 5.1 * s, 0, 0, 0, 0, Math.PI / 2); g.add(b.mesh()); return g; }
export function gavelBlock(s = 1) { const b = new GB(); b.cyl(2.6 * s, 2.8 * s, 1.6 * s, 18, 0x6B3F22, 0, 0.8 * s, 0); b.cyl(2.7 * s, 2.7 * s, 0.2 * s, 18, 0xC9A23A, 0, 1.6 * s, 0); return b.mesh(); }

// ───────── The boss who wasn't there, 2024-2026 (episode 24): a call screen on a stand, a face mask on a stick, a police car, an envelope, a red-cross sign
// callScreen(w, h, y0): a big screen on a stand (dark bezel, a post and a foot), the glass facing +z; origin at ground centre; userData.screen = [x, y, z, w, h] of the glass (put a canvas plane there)
export function callScreen(w = 7.2, h = 4.2, y0 = 3.2) {
  const b = new GB(); b.box(w + 0.5, h + 0.5, 0.3, 0x1A1D24, 0, y0 + h / 2, 0); b.box(0.42, y0, 0.42, 0x3A3F48, 0, y0 / 2, -0.12); b.box(2.8, 0.2, 1.6, 0x2A2E36, 0, 0.1, 0);
  b.box(w + 0.5, 0.12, 0.34, 0x2E333C, 0, y0 - 0.02, 0);
  const m = b.mesh(); m.userData = { screen: [0, y0 + h / 2, 0.17, w, h] }; return m;
}
// faceMask(o): a flat cartoon face on a stick (generic, nobody's likeness): skin disc, hair band, eyes, brows, nose, a smile; o.glasses adds round glasses;
// the face looks toward +z; origin at the bottom of the stick; the face's centre at y = 1.6 * s
export function faceMask(o = {}) {
  const s = o.s ?? 1, b = new GB(), skin = o.skin ?? 0xE0B48C, hair = o.hair ?? 0x3A2A1E, dk = 0x1E2229, y = 1.6 * s;
  b.cyl(0.05 * s, 0.05 * s, 1.1 * s, 5, 0x6A4A2A, 0, 0.55 * s, -0.06 * s);
  b.cyl(0.62 * s, 0.62 * s, 0.08 * s, 22, skin, 0, y, 0, Math.PI / 2, 0, 0);
  b.box(1.08 * s, 0.3 * s, 0.1 * s, hair, 0, y + 0.47 * s, 0.01 * s); b.box(0.2 * s, 0.5 * s, 0.1 * s, hair, -0.52 * s, y + 0.2 * s, 0.01 * s); b.box(0.2 * s, 0.5 * s, 0.1 * s, hair, 0.52 * s, y + 0.2 * s, 0.01 * s);
  for (const x of [-0.21, 0.21]) { b.cyl(0.07 * s, 0.07 * s, 0.06 * s, 10, dk, x * s, y + 0.08 * s, 0.05 * s, Math.PI / 2, 0, 0); b.box(0.2 * s, 0.04 * s, 0.05 * s, hair, x * s, y + 0.22 * s, 0.05 * s); }
  b.box(0.08 * s, 0.18 * s, 0.06 * s, 0xC9966E, 0, y - 0.06 * s, 0.06 * s);
  b.box(0.3 * s, 0.05 * s, 0.05 * s, 0x9A3A3A, 0, y - 0.28 * s, 0.05 * s); b.box(0.08 * s, 0.05 * s, 0.05 * s, 0x9A3A3A, -0.17 * s, y - 0.25 * s, 0.05 * s, 0, 0, -0.5); b.box(0.08 * s, 0.05 * s, 0.05 * s, 0x9A3A3A, 0.17 * s, y - 0.25 * s, 0.05 * s, 0, 0, 0.5);
  if (o.glasses) { for (const x of [-0.21, 0.21]) b.add(new THREE.TorusGeometry(0.13 * s, 0.025 * s, 6, 14), dk, M(x * s, y + 0.08 * s, 0.07 * s)); b.box(0.16 * s, 0.03 * s, 0.03 * s, dk, 0, y + 0.1 * s, 0.07 * s); }
  return b.mesh();
}
// policeCar(o): a white car with a blue side stripe; the light bar's two lamps are separate meshes (userData.red, userData.blue) so the scene can flash them; bow toward +x
export function policeCar(o = {}) {
  const g = new THREE.Group(); g.add(car(o.color ?? 0xF2F2F2)); const b = new GB();
  b.box(4.34, 0.18, 1.86, 0x1E3A8A, 0, 0.64, 0); b.box(0.5, 0.12, 1.2, 0x2A2E36, -0.2, 1.74, 0);
  g.add(b.mesh()); const lamp = new THREE.BoxGeometry(0.42, 0.18, 0.5);
  const red = new THREE.Mesh(lamp, o.redMat ?? new THREE.MeshBasicMaterial({ color: 0xFF3A30, toneMapped: false })); red.position.set(-0.2, 1.88, 0.32); g.add(red);
  const blue = new THREE.Mesh(lamp, o.blueMat ?? new THREE.MeshBasicMaterial({ color: 0x3A6AFF, toneMapped: false })); blue.position.set(-0.2, 1.88, -0.32); g.add(blue);
  g.userData = { red, blue }; return g;
}
// ENVELOPE: a closed letter (for a single Mesh with MAT): white body, a pale flap drawn as a V, 1.6 x 1.0, facing +z, origin at its centre
export const ENVELOPE = (() => { const b = new GB(); b.box(1.6, 1.0, 0.06, 0xF8F6F0, 0, 0, 0); b.box(0.98, 0.07, 0.07, 0xC9C2B0, -0.4, 0.2, 0.01, 0, 0, -0.56); b.box(0.98, 0.07, 0.07, 0xC9C2B0, 0.4, 0.2, 0.01, 0, 0, 0.56); b.box(0.22, 0.22, 0.08, 0xC8423A, 0, -0.02, 0.02); return b.geo(); })();
// redCross(s): a white square sign with a red cross (a hospital), facing +z, origin at its centre
export function redCross(s = 1) { const b = new GB(); b.box(3.0 * s, 3.0 * s, 0.25 * s, 0xF8F6F0, 0, 0, 0); b.box(2.1 * s, 0.7 * s, 0.3 * s, 0xD8302C, 0, 0, 0.02 * s); b.box(0.7 * s, 2.1 * s, 0.3 * s, 0xD8302C, 0, 0, 0.02 * s); return b.mesh(); }

// ───────── Carl Icahn's fortune, Nov 2026 (episode 25): a chain link (white vertex colour: the material sets it) and a padlock, for pledged shares
export const CHAIN_LINK = (() => { const b = new GB(); b.box(1.0, 0.3, 0.42, 0xFFFFFF, 0, 0, 0); b.box(0.42, 0.3, 0.16, 0xFFFFFF, 0, 0, 0); return b.geo(); })();
export function padlock() { const g = new THREE.Group(), b = new GB(); b.box(5.2, 4.4, 1.4, 0xC9A24A, 0, 0, 0); b.box(4.6, 3.8, 1.5, 0xE2B24A, 0, 0, 0); b.cyl(0.42, 0.42, 1.6, 10, 0x3A2E24, 0, 0.4, 0, Math.PI / 2, 0, 0); b.box(0.36, 1.1, 1.62, 0x3A2E24, 0, -0.45, 0);
  b.add(new THREE.TorusGeometry(1.75, 0.42, 8, 18, Math.PI), 0x9AA2AE, M(0, 2.2, 0)); b.cyl(0.42, 0.42, 0.9, 8, 0x9AA2AE, -1.75, 1.95, 0); b.cyl(0.42, 0.42, 0.9, 8, 0x9AA2AE, 1.75, 1.95, 0); g.add(b.mesh()); return g; }   // body centred on the origin, shackle on top, facing +z

// episode 28: a small car with an open frame cabin (or no roof at all: o.open) and a driver you can see; facing +x, origin on the ground.
// Returns a Group; userData.tail is the tail-light mesh (give it its own MeshBasicMaterial to light the brakes), userData.head the headlights.
export function carOpen(col, o = {}) {
  const g = new THREE.Group(), b = new GB(), dk = 0x262B33, L = 4.3;
  b.box(L, 0.66, 1.8, col, 0, 0.66, 0); b.box(L * 0.22, 0.1, 1.7, col, L * 0.33, 1.02, 0);
  b.box(0.1, 0.22, 1.82, dk, L / 2 + 0.02, 0.5, 0); b.box(0.1, 0.22, 1.82, dk, -L / 2 - 0.02, 0.5, 0);
  for (const x of [L * 0.31, -L * 0.31]) for (const z of [0.86, -0.86]) b.cyl(0.36, 0.36, 0.26, 10, 0x1E2226, x, 0.36, z, Math.PI / 2, 0, 0);
  if (!o.open) { b.box(2.0, 0.12, 1.62, col, -0.3, 1.72, 0); for (const x of [0.62, -1.22]) for (const z of [0.76, -0.76]) b.box(0.14, 0.72, 0.12, col, x, 1.34, z); b.box(0.08, 0.5, 1.5, 0xBFE3F2, 0.66, 1.33, 0, 0, 0, -0.35); }
  else { b.box(0.08, 0.42, 1.6, 0xBFE3F2, 0.7, 1.22, 0, 0, 0, -0.45); b.box(0.5, 0.36, 1.66, col, -1.75, 1.15, 0); b.box(0.08, 0.36, 1.6, 0x3A3F48, -0.1, 1.15, 0); }
  g.add(b.mesh(o.mat || MAT));
  const hl = new GB(); hl.box(0.05, 0.16, 0.36, 0xffffff, L / 2 + 0.1, 0.82, 0.6); hl.box(0.05, 0.16, 0.36, 0xffffff, L / 2 + 0.1, 0.82, -0.6); const head = new THREE.Mesh(hl.geo(), o.headMat || new THREE.MeshBasicMaterial({ color: 0xFFF4D0, toneMapped: false })); g.add(head);
  const tl = new GB(); tl.box(0.06, 0.2, 0.42, 0xffffff, -L / 2 - 0.08, 0.84, 0.6); tl.box(0.06, 0.2, 0.42, 0xffffff, -L / 2 - 0.08, 0.84, -0.6); const tail = new THREE.Mesh(tl.geo(), o.tailMat || new THREE.MeshBasicMaterial({ color: 0x5A1010, toneMapped: false })); g.add(tail);
  const d = person(o.driver || {}); d.scale.setScalar(0.92); d.position.set(-0.25, 0.08, 0.38); g.add(d);
  g.userData = { tail, head, driver: d }; return g;
}

// ───────── The Last One Standing (episode 29): a crowd made for InstancedMesh: a person split into body, head and hair (white vertex colours, so each
// instance takes its own colour with setColorAt, and the head stays round when someone sits: scale the body in y, lower the head), and a folding chair
// (seat at 0.46, back at -x; white seat and back, grey legs). Origin at ground centre, facing +x; the head and hair sit at (0, 0, 0): move them to y 1.43 * s.
export function crowdGeos() {
  return {
    body: new GB().cyl(0.2, 0.46, 1.15, 7, 0xFFFFFF, 0, 0.575, 0).geo(),
    head: new GB().ball(0.28, 1, 0xFFFFFF, 0, 0, 0).geo(),
    hair: new GB().ball(0.29, 1, 0xFFFFFF, -0.08, 0.13, 0, 0.92, 0.6, 1.02).geo(),
    chair: (() => { const b = new GB(), w = 0xFFFFFF; b.box(0.5, 0.06, 0.5, w, 0, 0.46, 0); b.box(0.06, 0.48, 0.5, w, -0.24, 0.74, 0); for (const x of [-0.21, 0.21]) for (const z of [-0.21, 0.21]) b.box(0.05, 0.46, 0.05, 0x8A8F96, x, 0.23, z); return b.geo(); })(),
  };
}

// ───────── café (episode 37, Butter Side Down): a slice of toast (butter up; it slides along its own +x), the butter splat it leaves,
// a round café table in three parts (TABLE_TOP at y 0, TABLE_LEG 1 unit tall: scale y to the height, TABLE_BASE), a plate, a cup on a saucer,
// a café chair facing +x (seat at 0.45), and a black cat facing +x (cat.userData.legs swing as it walks)
export const TABLE_TOP = (() => { const b = new GB(); b.cyl(0.55, 0.55, 0.05, 16, 0xF4EFE6, 0, -0.025, 0); b.cyl(0.57, 0.57, 0.02, 16, 0xC9C2B4, 0, -0.052, 0); return b.geo(); })();
export const TABLE_LEG = (() => { const b = new GB(); b.cyl(0.045, 0.045, 1, 6, 0x4A4E58, 0, 0.5, 0); return b.geo(); })();
export const TABLE_BASE = (() => { const b = new GB(); b.cyl(0.26, 0.3, 0.04, 10, 0x4A4E58, 0, 0.02, 0); return b.geo(); })();
export const PLATE = (() => { const b = new GB(); b.cyl(0.21, 0.17, 0.025, 14, 0xFFFFFF, 0, 0.0125, 0); return b.geo(); })();
export const CUP_SAUCER = (() => { const b = new GB(); b.cyl(0.12, 0.15, 0.012, 10, 0xFFFFFF, 0, 0.006, 0); b.cyl(0.065, 0.055, 0.11, 8, 0xFAF6EE, 0, 0.065, 0); b.cyl(0.06, 0.06, 0.01, 8, 0x5A341C, 0, 0.115, 0); b.box(0.03, 0.06, 0.012, 0xFAF6EE, 0.08, 0.07, 0); return b.geo(); })();
export const CAFE_CHAIR = (() => { const b = new GB(), c = 0x3E6B8A; b.box(0.44, 0.05, 0.44, c, 0, 0.45, 0); b.box(0.05, 0.5, 0.44, c, -0.2, 0.72, 0); for (const x of [-0.19, 0.19]) for (const z of [-0.19, 0.19]) b.box(0.035, 0.45, 0.035, 0x2E3A44, x, 0.225, z); return b.geo(); })();
export const TOAST_G = (() => { const b = new GB(); b.box(0.345, 0.055, 0.32, 0xDDA45A, 0, 0, 0); for (const s of [-1, 1]) { b.box(0.36, 0.057, 0.025, 0xA8692E, 0, 0, s * 0.16); b.box(0.025, 0.057, 0.345, 0xA8692E, s * 0.172, 0, 0); }
  b.box(0.276, 0.018, 0.252, 0xFFE24A, 0, 0.036, 0); b.box(0.31, 0.004, 0.29, 0xF0D99A, 0, -0.029, 0); return b.geo(); })();
export const SPLAT_G = (() => { const b = new GB(); b.cyl(0.2, 0.2, 0.004, 9, 0xFFE24A, 0, 0.002, 0); b.cyl(0.07, 0.07, 0.004, 6, 0xFFE24A, 0.2, 0.002, 0.08); b.cyl(0.05, 0.05, 0.004, 6, 0xFFE24A, -0.17, 0.002, -0.12); return b.geo(); })();
export function blackCat() { const cat = new THREE.Group(); const b = new GB(), k = 0x17171C; b.box(0.56, 0.2, 0.2, k, 0, 0.32, 0); b.ball(0.13, 1, k, 0.33, 0.48, 0); b.cone(0.055, 0.13, 4, k, 0.33, 0.62, 0.07); b.cone(0.055, 0.13, 4, k, 0.33, 0.62, -0.07);
  b.cyl(0.026, 0.03, 0.3, 5, k, -0.33, 0.48, 0, 0, 0, 0.45); b.cyl(0.024, 0.026, 0.22, 5, k, -0.4, 0.7, 0, 0, 0, -0.3); b.ball(0.035, 0, k, -0.37, 0.81, 0); cat.add(b.mesh());
  const eye = new THREE.MeshBasicMaterial({ color: 0xFFD23A, toneMapped: false }); for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 4), eye); e.position.set(0.44, 0.5, s * 0.055); cat.add(e); }
  cat.userData.legs = []; for (const [x, z] of [[0.18, 0.07], [0.18, -0.07], [-0.18, 0.07], [-0.18, -0.07]]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 0.06).translate(0, -0.11, 0), MAT); l.castShadow = l.receiveShadow = true; l.position.set(x, 0.22, z); cat.add(l); cat.userData.legs.push(l); } return cat; }
// ───────── episode 39 (The Family-Size Bag): a crisp packet (no brand), a serving spoon, a giant sack of coins. Geometries for MAT (vertex colours).
export function crispBagGeo(w, h, d, col, band) {                                 // upright, centred; w x h x d in metres; crimped seals top and bottom, a stripe, a few crisps drawn on the front (+z)
  const b = new GB(); b.box(w * 0.94, h * 0.8, d * 0.55, col, 0, 0, 0); b.ball(0.5, 1, col, 0, 0, 0, w * 0.97, h * 0.82, d);
  for (const sy of [1, -1]) { b.box(w, h * 0.1, d * 0.22, col, 0, sy * h * 0.45, 0); for (let i = 0; i < 7; i++) b.box(w * 0.06, h * 0.1, d * 0.24, 0xFFFFFF, -w * 0.42 + i * w * 0.14, sy * h * 0.45, 0); }
  b.box(w * 0.96, h * 0.22, d * 0.84, band, 0, h * 0.16, 0);
  for (const [x, y, r] of [[-0.12, -0.16, 0.13], [0.1, -0.22, 0.11], [0.02, -0.08, 0.1]]) b.ball(1, 1, 0xF6C24A, w * x * 2, h * y, d * 0.5, w * r, h * r * 0.7, 0.025);
  return b.geo();
}
export function spoonGeo(s = 1) { const b = new GB(); b.ball(0.07 * s, 1, 0xC9CED6, 0, 0, 0, 1.15, 0.45, 0.9); b.cyl(0.012 * s, 0.016 * s, 0.34 * s, 6, 0xB8BEC8, 0.2 * s, 0.07 * s, 0, 0, 0, -1.25); return b.geo(); }   // bowl at the origin, handle up towards +x; s = Math.cbrt(4) makes it hold four times as much
export function coinSackGeo(seed = 1039) {                                         // a burlap sack about 11 m tall, tied, open at the top with a heap of copper coins; origin at ground centre
  const b = new GB(), rr2 = rng(seed);
  b.ball(4.0, 2, 0xB8956A, 0, 4.1, 0, 1, 1.0, 0.95); b.ball(3.3, 1, 0xA9855C, 0.4, 1.4, 0.3, 1.15, 0.45, 1.1);
  b.cyl(1.6, 2.6, 1.6, 12, 0xB8956A, 0, 8.3, 0); b.cyl(1.75, 1.75, 0.4, 12, 0x6B4A2E, 0, 8.0, 0); b.cyl(2.3, 1.7, 0.6, 12, 0xC4A276, 0, 9.3, 0);
  b.cone(2.0, 1.3, 12, 0xC27A42, 0, 10.2, 0);
  for (let i = 0; i < 70; i++) { const a = rr2() * 6.28, r = Math.sqrt(rr2()) * 1.9, y = 9.62 + 1.25 * (1 - r / 2.0) + rr2() * 0.12; b.cyl(0.27, 0.27, 0.06, 10, rr2() < 0.5 ? 0xD08A4E : 0xB86E3A, Math.cos(a) * r, y, Math.sin(a) * r, (rr2() - 0.5) * 0.9, 0, (rr2() - 0.5) * 0.9); }
  for (let i = 0; i < 6; i++) { const a = rr2() * 6.28; b.box(0.5, 0.06, 0.5, 0x9A774E, Math.cos(a) * 3.85, 3 + rr2() * 2.5, Math.sin(a) * 3.85, 0, a, 0.4); }
  return b.geo();
}

// ───────── match day (episode 40, The Twin Chart): a party hat (origin at its rim, 0.64 tall) and a football (radius r, centred).
// The stadium itself (stands of steps with an instanced crowd, a pitch drawn on a canvas, goals, floodlights, a big screen) is in episodes/040-twin-chart/scene.js.
export function partyHatGeo(s = 1) { const b = new GB(); b.cone(0.26 * s, 0.62 * s, 10, 0xF7A600, 0, 0.31 * s, 0); b.cyl(0.27 * s, 0.27 * s, 0.06 * s, 10, 0xD8352E, 0, 0.08 * s, 0); b.ball(0.08 * s, 0, 0xFFFFFF, 0, 0.64 * s, 0); return b.geo(); }
export function footballGeo(r = 0.42) { const b = new GB(); b.ball(r, 1, 0xFFFFFF, 0, 0, 0); for (let i = 0; i < 5; i++) b.ball(r * 0.31, 0, 0x1C1C22, Math.cos(i * 1.26) * r * 0.86, Math.sin(i * 2.1) * r * 0.48, Math.sin(i * 1.26) * r * 0.86); return b.geo(); }
// ───────── a classroom (episode 41, The Eighth Fold): a school desk with its chair behind it, added to a GB builder; the student sits on the +z side
// facing -z (a standing person() sunk to y = -0.36 reads as seated). The room, the board on its canvas and the folding sheets are in episodes/041-eighth-fold/scene.js.
export function schoolDesk(b, x, z, o = {}) {
  const top = o.top ?? 0x6F9A93, wood = o.wood ?? 0xC9A06A, metal = o.metal ?? 0x5E6672, chair = o.chair ?? 0x3E6B8A, Y = o.y ?? 0.76, sit = o.sit ?? 0.62;
  b.box(1.3, 0.05, 0.72, top, x, Y, z); b.box(1.32, 0.045, 0.74, wood, x, Y - 0.035, z);
  for (const dx of [-0.58, 0.58]) for (const dz of [-0.3, 0.3]) b.box(0.05, Y, 0.05, metal, x + dx, Y / 2, z + dz);
  b.box(1.2, 0.18, 0.04, metal, x, Y - 0.15, z - 0.3);
  const cz = z + sit; b.box(0.48, 0.05, 0.44, chair, x, 0.46, cz); b.box(0.48, 0.42, 0.05, chair, x, 0.76, cz + 0.22);
  for (const dx of [-0.2, 0.2]) for (const dz of [-0.18, 0.18]) b.box(0.035, 0.45, 0.035, metal, x + dx, 0.225, cz + dz);
  return b;
}

// ───────── bus stop (episode 43, Just Missed It): a city bus facing +x (11 m, doors on its -z side, origin at ground centre),
// and a glass bus shelter facing +z (5.4 m long, roof at 2.6 m, a bench inside, an advert panel at its +x end)
export function bus(col = 0xC8423A, o = {}) {
  const b = new GB(), L = o.L ?? 11, Wd = 2.5, dk = 0x1E2226, gl = 0x2E3E52, wh = 0xF4F1EA;
  b.box(L, 2.55, Wd, col, 0, 0.45 + 1.275, 0);                                                       // body, y 0.45-3.0
  b.box(L - 2.2, 1.0, Wd + 0.04, gl, -0.6, 2.15, 0);                                                  // side windows
  for (let x = -L / 2 + 1.7; x < L / 2 - 1.6; x += 1.55) b.box(0.1, 1.0, Wd + 0.06, col, x, 2.15, 0);  // window pillars
  b.box(0.06, 1.35, Wd - 0.3, gl, L / 2 + 0.01, 2.05, 0);                                             // windscreen
  b.box(0.08, 0.34, Wd - 0.6, 0xFFB43A, L / 2 + 0.03, 2.82, 0);                                       // destination sign (amber, no words)
  b.box(L + 0.04, 0.16, Wd + 0.06, wh, 0, 1.45, 0);                                                   // belt line
  b.box(L - 1.4, 0.24, Wd - 0.7, 0xD8DCE2, -0.4, 3.12, 0);                                            // roof unit
  for (const x of [L / 2 - 1.4, -0.6]) b.box(1.05, 2.0, 0.05, 0x9FB4C8, x, 1.55, -Wd / 2 - 0.02);      // doors, kerb side (-z)
  for (const x of [L / 2 - 1.9, -L / 2 + 2.0]) for (const z of [Wd / 2 - 0.05, -Wd / 2 + 0.05]) b.cyl(0.5, 0.5, 0.34, 12, dk, x, 0.5, z, Math.PI / 2, 0, 0);
  for (const z of [0.85, -0.85]) { b.box(0.08, 0.22, 0.42, 0xFFF4D0, L / 2 + 0.02, 0.85, z); b.box(0.08, 0.3, 0.3, 0xC8282C, -L / 2 - 0.02, 1.0, z); }
  b.box(0.3, 0.3, Wd + 0.1, 0x2A2E36, L / 2 - 0.05, 0.5, 0); b.box(0.3, 0.3, Wd + 0.1, 0x2A2E36, -L / 2 + 0.05, 0.5, 0);   // bumpers
  const m = b.mesh(); m.userData = { L }; return m;
}
export function shelter(o = {}) {
  const b = new GB(), L = o.L ?? 5.4, D = 1.7, Hs = 2.6, fr = o.frame ?? 0x5A5F66;
  for (const x of [-L / 2, L / 2]) for (const z of [-D / 2, D / 2]) b.box(0.1, Hs, 0.1, fr, x, Hs / 2, z);
  b.box(L + 0.5, 0.14, D + 0.5, fr, 0, Hs + 0.07, 0); b.box(L + 0.6, 0.06, D + 0.6, o.roof ?? 0xC8423A, 0, Hs + 0.17, 0);
  b.box(L, 0.08, 0.08, fr, 0, 0.1, -D / 2); b.box(L, 0.08, 0.08, fr, 0, Hs - 0.1, -D / 2);
  b.box(L - 1.2, 0.08, 0.42, 0x8A6A4A, -0.4, 0.5, -D / 2 + 0.32); b.box(L - 1.2, 0.36, 0.06, 0x8A6A4A, -0.4, 0.72, -D / 2 + 0.1);   // bench
  for (const x of [-L / 2 + 0.9, L / 2 - 1.7]) b.box(0.08, 0.5, 0.3, fr, x, 0.25, -D / 2 + 0.32);
  b.box(0.16, 2.2, D - 0.1, 0xF4F1EA, L / 2, 1.3, 0); b.box(0.18, 1.9, D - 0.4, o.ad ?? 0x3B6FB8, L / 2 + 0.01, 1.3, 0);         // advert panel at the +x end
  const m = b.mesh();
  const glass = new THREE.Mesh(new THREE.BoxGeometry(L, Hs - 0.2, 0.05), new THREE.MeshLambertMaterial({ color: 0xBFE3F2, transparent: true, opacity: 0.28, depthWrite: false }));
  glass.position.set(0, Hs / 2, -D / 2); const g = new THREE.Group(); g.add(m, glass); return g;
}
// ───────── Still in the Pipe (episode 44): an open-air pool shower and its pipe
// showerPost(): a steel post (height h) with a head on an arm, a small display at y 1.62 and a tap dial at y 1.12, both facing +z;
// origin at the post's foot; the head sits at (hx, h + hy, hz) from it (o.head, default [0.7, -0.06, 0.62]) over a round drain plate.
export function showerPost(o = {}) {
  const b = new GB(), h = o.h ?? 3.0, [hx, hy, hz] = o.head ?? [0.7, -0.06, 0.62];
  b.cyl(0.065, 0.075, h, 8, 0xB8BEC8, 0, h / 2, 0); b.box(0.6, 0.06, 0.6, 0x9AA2AE, 0, 0.06, 0); b.cyl(0.6, 0.6, 0.02, 16, 0xC9CED6, hx, 0.075, hz);
  b.cyl(0.16, 0.12, 0.08, 12, 0xC9CED6, hx, h + hy - 0.04, hz); b.cyl(0.12, 0.12, 0.012, 12, 0x6A707C, hx, h + hy - 0.085, hz);
  b.box(0.2, 0.3, 0.06, 0x12141C, 0, 1.62, 0.08); b.cyl(0.13, 0.13, 0.05, 14, 0xE8E2D6, 0, 1.12, 0.08, Math.PI / 2, 0, 0);
  return b.mesh();
}
// showerPipe(x, z): the pipe from the tap up to the head as a curve: a few turns of coil round the post, then the arm (for a TubeGeometry,
// or for beads placed with getPointAt(u): water at u left the tap delay * u seconds ago). Same head offset as showerPost.
export function showerPipe(x = 0, z = 0, o = {}) {
  const h = o.h ?? 3.0, [hx, hy, hz] = o.head ?? [0.7, -0.06, 0.62], turns = o.turns ?? 5, r = o.r ?? 0.3, y0 = 1.28, y1 = 2.72, n = turns * 18;
  const pts = [new THREE.Vector3(x + 0.02, 1.12, z + 0.16), new THREE.Vector3(x + 0.18, 1.2, z + 0.12)];
  for (let i = 0; i <= n; i++) { const u = i / n, a = -Math.PI / 2 + u * turns * 2 * Math.PI; pts.push(new THREE.Vector3(x + r * Math.cos(a), y0 + (y1 - y0) * u, z + r * Math.sin(a))); }
  pts.push(new THREE.Vector3(x, h - 0.08, z), new THREE.Vector3(x + 0.05, h + 0.02, z + 0.1), new THREE.Vector3(x + hx * 0.5, h + 0.03, z + hz * 0.5), new THREE.Vector3(x + hx, h + hy + 0.04, z + hz));
  return new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.2);
}
// ───────── The Watched Pot (episode 45): a cooking pot with two handles (origin at its base centre) and its lid (origin at its rim).
// The kitchen itself (a roofless room with a counter, a fridge whose door swings, an island hob, a wall clock with turning hands, a TV drawn on a canvas,
// steam sprites, a phone, stacks of coins on a table) is in episodes/045-watched-pot/scene.js.
export function cookPotGeo(r = 0.3, h = 0.34) { const b = new GB(); b.cyl(r, r * 0.96, h, 24, 0xB8BEC8, 0, h / 2, 0); b.cyl(r + 0.012, r + 0.012, 0.03, 24, 0xD8DCE2, 0, h - 0.015, 0); for (const s of [-1, 1]) b.box(0.14, 0.035, 0.06, 0x2A2E36, s * (r + 0.06), h - 0.06, 0); return b.geo(); }
export function potLidGeo(r = 0.3) { const b = new GB(); b.cyl(r + 0.02, r + 0.03, 0.03, 24, 0xC9CED6, 0, 0.015, 0); b.cyl(r * 0.5, r + 0.02, 0.05, 24, 0xD8DCE2, 0, 0.05, 0); b.cyl(0.04, 0.05, 0.06, 8, 0x2A2E36, 0, 0.1, 0); b.ball(0.055, 1, 0x2A2E36, 0, 0.14, 0, 1.3, 0.6, 1.3); return b.geo(); }

// ───────── The Five-Cent Bag (episode 46): a thin plastic carrier bag and a reusable tote, both upright with the origin at the bottom centre
export function plasticBagGeo(w = 0.36, h = 0.42, d = 0.22, col = 0xF4F6F8) {
  const b = new GB(); b.box(w, h * 0.82, d, col, 0, h * 0.41, 0); b.box(w * 1.04, h * 0.06, d * 1.06, 0xDCE2E8, 0, h * 0.08, 0);          // body, a crumpled band near the bottom
  b.box(w * 0.86, h * 0.1, d * 0.9, col, 0, h * 0.86, 0, 0, 0, 0.12); b.box(w * 0.5, h * 0.05, d * 0.7, 0xDCE2E8, w * 0.12, h * 0.62, 0, 0, 0, -0.2);   // the gathered top, a fold
  for (const s of [-1, 1]) { b.box(0.035, h * 0.3, d * 0.4, col, s * w * 0.3, h * 1.02, 0, 0, 0, -s * 0.35); b.box(w * 0.22, 0.035, d * 0.4, col, s * w * 0.18, h * 1.16, 0); }   // two thin handles
  return b.geo();
}
export function toteBagGeo(w = 0.4, h = 0.36, d = 0.2, col = 0x2FA39A) {
  const b = new GB(); b.box(w, h, d, col, 0, h / 2, 0); b.box(w * 1.02, h * 0.1, d * 1.02, 0xF6EFE2, 0, h * 0.72, 0);                     // body, a light stripe
  for (const s of [-1, 1]) { b.box(0.04, h * 0.42, 0.04, 0x3A3F48, s * w * 0.24, h * 1.16, d * 0.25, 0, 0, s * 0.3); b.box(0.04, h * 0.42, 0.04, 0x3A3F48, s * w * 0.24, h * 1.16, -d * 0.25, 0, 0, s * 0.3); }
  b.box(w * 0.3, 0.04, 0.04, 0x3A3F48, 0, h * 1.36, d * 0.25); b.box(w * 0.3, 0.04, 0.04, 0x3A3F48, 0, h * 1.36, -d * 0.25);
  return b.geo();
}
// ───────── episode 47 (The Picture on the Box): a flat-pack box (origin at the ground centre, its big face toward +z, room for a canvas print on it),
// a screw (for MAT), a three-seat sofa facing +x (seat top at y 0.53: a person sits at y -0.30). Episode 47's scene.js builds the same shapes inline.
export function flatPackBox(w = 1.1, h = 1.9, d = 0.22) { const b = new GB(); b.box(w, h, d, 0xC9A06A, 0, h / 2, 0); for (const y of [0.25, h - 0.25]) b.box(w + 0.01, 0.06, d + 0.01, 0xB08A55, 0, y, 0); return b.mesh(); }
export function screwGeo(s = 1) { const b = new GB(); b.cyl(0.014 * s, 0.014 * s, 0.07 * s, 6, 0xC9CED6, 0, 0.035 * s, 0); b.cyl(0.03 * s, 0.03 * s, 0.012 * s, 8, 0xB8BEC8, 0, 0.074 * s, 0); return b.geo(); }
export function sofa(o = {}) {
  const b = new GB(), c = o.color ?? 0x3E6B8A, c2 = o.seat ?? 0x4F7FA0, L = o.len ?? 2.4;
  b.box(0.95, 0.42, L, c, 0, 0.21, 0); b.box(0.85, 0.12, L - 0.2, c2, 0.03, 0.47, 0); b.box(0.28, 0.95, L, c, -0.36, 0.68, 0);
  for (const s of [-1, 1]) b.box(0.95, 0.62, 0.22, 0x355E7C, 0, 0.31, s * (L / 2 + 0.01));
  return b.mesh();
}

// ───────── marathon (episode 49, Everyone's Number): a runner facing +x whose legs and arms swing (userData.pose(phase, amp, lean): amp 0 stands still,
// about 0.6 jogs, 0.95 sprints; lean tilts the body forward), and a metal crowd barrier (one section, along x, origin at ground centre)
export function runner(o = {}) {
  const g = new THREE.Group(), mat = o.mat ?? MAT, shirt = o.shirt ?? 0x2F6FB8, shorts = o.shorts ?? 0x23262E, skin = o.skin ?? 0x8D5E3F, shoe = o.shoe ?? 0xF4F1EA;
  const part = fn => { const b = new GB(); fn(b); const m = new THREE.Mesh(b.geo(), mat); m.castShadow = true; return m; };
  const body = part(b => {
    b.cyl(0.25, 0.21, 0.6, 8, shirt, 0, 1.27, 0); b.cyl(0.23, 0.25, 0.22, 8, shorts, 0, 0.98, 0);          // shirt, shorts band
    if (!o.nobib) { b.box(0.04, 0.24, 0.28, 0xFAF8F2, 0.225, 1.22, 0); b.box(0.045, 0.07, 0.16, 0x23262E, 0.232, 1.22, 0); }   // race bib (o.nobib: none, e.g. tennis players)
    b.cyl(0.08, 0.09, 0.12, 6, skin, 0, 1.6, 0); b.ball(0.2, 1, skin, 0.01, 1.8, 0);                       // neck, head
    if (o.hair) b.ball(0.21, 1, o.hair, -0.04, 1.86, 0, 1, 0.7, 1.02);
    if (o.cap) { b.ball(0.215, 1, o.cap, -0.02, 1.88, 0, 1, 0.62, 1.04); b.box(0.2, 0.03, 0.26, o.cap, 0.19, 1.86, 0); }
    if (o.band) b.cyl(0.205, 0.205, 0.06, 10, o.band, 0, 1.86, 0);
  });
  g.add(body);
  const legs = [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(0, 0.95, s * 0.12);
    p.add(part(b => { b.box(0.2, 0.3, 0.19, shorts, 0, -0.12, 0); b.box(0.14, 0.62, 0.14, o.legs ?? skin, 0, -0.55, 0); b.box(0.3, 0.1, 0.15, shoe, 0.06, -0.9, 0); })); g.add(p); return p; });
  const arms = [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(0, 1.5, s * 0.29);
    p.add(part(b => { b.box(0.11, 0.32, 0.11, o.sleeve ?? skin, 0, -0.15, 0); b.box(0.3, 0.1, 0.1, skin, 0.12, -0.3, 0); b.ball(0.06, 0, skin, 0.27, -0.3, 0); })); g.add(p); return p; });
  g.userData = { body, legs, arms, pose(ph, amp = 0.7, lean = 0.1) {
    const s = Math.sin(ph), by = 0.06 * Math.abs(Math.cos(ph)) * Math.min(1, amp * 1.4);
    legs[0].rotation.z = amp * s; legs[1].rotation.z = -amp * s; arms[0].rotation.z = -amp * 0.9 * s; arms[1].rotation.z = amp * 0.9 * s;
    body.position.y = by; legs.forEach(l => { l.position.y = 0.95 + by; }); arms.forEach(a => { a.position.y = 1.5 + by; }); g.rotation.z = -lean; } };
  return g;
}
export function barrier(L = 2.2, b = new GB(), x = 0, z = 0) {
  const c = 0xC9CED6, d = 0x9AA2AE;
  for (const s of [-1, 1]) { b.box(0.06, 1.1, 0.06, c, x + s * (L / 2 - 0.05), 0.55, z); b.box(0.5, 0.05, 0.06, d, x + s * (L / 2 - 0.05), 0.03, z, 0, Math.PI / 2, 0); }
  b.box(L, 0.06, 0.06, c, x, 1.08, z); b.box(L, 0.05, 0.05, c, x, 0.22, z);
  for (let k = 1; k < 10; k++) b.box(0.03, 0.84, 0.03, c, x - L / 2 + k * L / 10, 0.65, z);
  return b;
}

// ───────── episode 54 (The Claw): an arcade claw machine, a plush toy, a Ferris wheel
// clawCabinet: the cabinet only (the claw, the toys and the glass are separate so they can move); facing +x like every model
// (rotate by -PI/2 to face +z). Sizes in metres (CLAW): W wide, D deep, base to B, glass box B-G, lit marquee G-H (a big plush machine).
// The prize chute is the clear box in the front corner on the +z (local) side; o.chute = -1 puts it on the other side.
export const CLAW = { W: 1.4, D: 1.2, B: 1.0, G: 2.2, H: 2.58 };
export function clawCabinet(col = 0xE8508A, o = {}) {
  const { W, D, B, G, H } = CLAW, b = new GB(), dk = o.dark ?? 0x2A2440, cs = o.chute ?? 1, k = new THREE.Color(col).multiplyScalar(0.72).getHex();
  // built with the front toward +z, turned to face +x at the end
  b.box(W, B, D, col, 0, B / 2, 0); b.box(W + 0.04, 0.08, D + 0.04, k, 0, 0.04, 0);                                  // base and plinth
  b.box(W - 0.2, 0.06, 0.02, 0xFFFFFF, 0, 0.62, D / 2 + 0.005); b.box(W - 0.2, 0.06, 0.02, 0xFFFFFF, 0, 0.5, D / 2 + 0.005);   // white stripes
  b.box(0.34, 0.3, 0.02, dk, cs * (W / 2 - 0.27), 0.3, D / 2 + 0.01);                                                    // prize flap under the chute
  b.box(0.12, 0.2, 0.03, 0x3A3A44, -cs * 0.3, 0.74, D / 2 + 0.015); b.box(0.06, 0.12, 0.035, 0xF7D24A, -cs * 0.3, 0.75, D / 2 + 0.02);   // coin slot
  b.box(W, 0.1, 0.34, k, 0, B + 0.03, D / 2 + 0.12, -0.18, 0, 0);                                                        // control deck
  b.cyl(0.025, 0.025, 0.16, 6, 0x2A2A30, -0.18, B + 0.16, D / 2 + 0.13); b.ball(0.055, 1, 0xE0342C, -0.18, B + 0.25, D / 2 + 0.13);   // joystick
  b.cyl(0.06, 0.06, 0.05, 10, 0x3BE08E, 0.2, B + 0.1, D / 2 + 0.1, -0.18, 0, 0);                                         // drop button
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box(0.06, G - B, 0.06, k, sx * (W / 2 - 0.03), (B + G) / 2, sz * (D / 2 - 0.03));   // glass posts
  b.box(W - 0.06, 0.02, D - 0.06, 0xF2EEF6, 0, B + 0.01, 0);                                                              // floor of the glass box
  b.box(W, H - G, D, col, 0, (G + H) / 2, 0); b.box(W - 0.14, H - G - 0.12, 0.02, 0xFFF4C8, 0, (G + H) / 2, D / 2 + 0.01);   // marquee
  for (const sx of [-1, 1]) b.box(0.04, 0.04, D - 0.1, 0x9AA2AE, sx * (W / 2 - 0.08), G - 0.04, 0);                        // gantry rails (the cross bar and the claw are the scene's)
  // the chute: a clear-walled box in the front corner, its hole dark
  const cx = cs * (W / 2 - 0.25), cz = D / 2 - 0.25;
  b.box(0.36, 0.01, 0.36, 0x14121C, cx, B + 0.02, cz);
  for (const [dx, dz, w, d] of [[-0.18, 0, 0.02, 0.38], [0.18, 0, 0.02, 0.38], [0, -0.18, 0.38, 0.02]]) b.box(w, 0.32, d, 0xCDEBFF, cx + dx, B + 0.17, cz + dz);
  const g = b.geo(); g.rotateY(Math.PI / 2); const m = new THREE.Mesh(g, MAT); m.castShadow = true; m.receiveShadow = true; return m;
}
// a plush toy: a round body with ears and a muzzle, about 2r tall; origin at its centre, face toward +z (turn it as you like)
export function plushGeo(r = 0.16, col = 0x2FC4C0, o = {}) {
  const b = new GB(), lt = new THREE.Color(col).lerp(new THREE.Color(0xFFFFFF), 0.45).getHex();
  b.ball(r, 1, col, 0, 0, 0, 1, 0.96, 0.92);
  for (const s of [-1, 1]) { b.ball(r * 0.34, 1, col, s * r * 0.62, r * 0.72, 0); b.ball(r * 0.18, 0, lt, s * r * 0.62, r * 0.74, r * 0.16); }
  b.ball(r * 0.38, 1, lt, 0, -r * 0.18, r * 0.78, 1, 0.8, 0.6); b.ball(r * 0.1, 0, 0x2A1E1E, 0, -r * 0.08, r * 1.0);
  for (const s of [-1, 1]) b.ball(r * 0.08, 0, 0x1C1418, s * r * 0.32, r * 0.18, r * 0.84);
  if (o.bow) b.ball(r * 0.16, 0, o.bow, r * 0.5, r * 0.9, r * 0.2, 1.4, 0.8, 0.6);
  return b.geo();
}
// Ferris wheel: returns { g, wheel, cars } — g at ground centre (the wheel turns in the local x-y plane, facing +z); wheel.rotation.z turns it,
// cars[k] must be kept upright: cars[k].rotation.z = -wheel.rotation.z
export function ferrisWheel(R = 14, o = {}) {
  const g = new THREE.Group(), H = R + 3, st = new GB(), rim = new GB(), col = o.col ?? 0xF2EEE2, cc = o.cars ?? [0xE0342C, 0xF7D24A, 0x3FA7E0, 0x4CC38A, 0xE8508A, 0x8A5CD6];
  for (const s of [-1, 1]) for (const f of [-1, 1]) st.cyl(0.35, 0.5, Math.hypot(H, R * 0.55), 6, 0xB8BEC8, f * R * 0.27, H / 2, s * 1.4, 0, 0, f * Math.atan2(R * 0.55, H));
  st.box(1.0, 1.0, 3.2, 0x8A8F96, 0, H, 0); st.box(R * 1.3, 0.6, 4.2, 0x8A8F96, 0, 0.3, 0);
  g.add(st.mesh());
  const n = 16;
  for (const s of [-1, 1]) { rim.add(new THREE.TorusGeometry(R, 0.22, 6, 48), col, M(0, 0, s * 0.9)); rim.add(new THREE.TorusGeometry(R * 0.35, 0.15, 6, 24), col, M(0, 0, s * 0.9)); }
  for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2; for (const s of [-1, 1]) rim.box(R, 0.12, 0.12, col, Math.cos(a) * R / 2, Math.sin(a) * R / 2, s * 0.9, 0, 0, a); rim.box(0.12, 0.12, 2.0, col, Math.cos(a) * R, Math.sin(a) * R, 0); }
  const wheel = rim.mesh(); wheel.position.y = H; g.add(wheel);
  const cars = [];
  for (let k = 0; k < n; k += 2) { const a = k / n * Math.PI * 2, cb = new GB(); cb.box(1.8, 1.3, 1.6, cc[(k / 2) % cc.length], 0, -1.1, 0); cb.box(2.0, 0.2, 1.8, 0xF2EEE2, 0, -0.38, 0); cb.box(0.1, 0.5, 0.1, 0x8A8F96, 0, -0.2, 0);
    const c = cb.mesh(); c.position.set(Math.cos(a) * R, Math.sin(a) * R, 0); wheel.add(c); cars.push(c); }
  return { g, wheel, cars };
}

// ───────── match day (episode 58): raised arms for a cheer. The people have no arms, so add this as a child of a person (m.add(armsUp(...)))
// and show it only while they cheer (with a little jump). scarf = [colour, colour] holds a two-colour scarf up between the hands.
export function armsUp(sleeve, skin, scarf) { const b = new GB(); for (const s of [-1, 1]) { b.cyl(0.065, 0.075, 0.76, 6, sleeve, 0, 1.47, s * 0.37, s * 0.40, 0, 0); b.ball(0.1, 0, skin, 0, 1.83, s * 0.53); } if (scarf) { b.box(0.06, 0.2, 0.56, scarf[0], 0.03, 1.9, -0.27); b.box(0.06, 0.2, 0.56, scarf[1], 0.03, 1.9, 0.27); } const m = b.mesh(); m.visible = false; return m; }
// ───────── a park penalty (episode 59, Down the Middle): a goal frame (mouth on the plane x = 0, facing +x, posts at z = ±w/2, depth d behind it;
// the nets are textured planes made in the scene) and a small dog (origin at ground centre, facing +x).
export function goalFrame(w = 6, h = 2.2, d = 1.8, col = 0xF6F4EE) {
  const b = new GB(), r = 0.07, back = 0xD8D6CF;
  for (const s of [-1, 1]) { b.cyl(r, r, h, 8, col, 0, h / 2, s * w / 2); b.cyl(r * 0.6, r * 0.6, h * 0.92, 6, back, -d, h * 0.46, s * w / 2); b.cyl(r * 0.5, r * 0.5, d, 6, back, -d / 2, 0.04, s * w / 2, 0, 0, Math.PI / 2); b.cyl(r * 0.55, r * 0.55, d, 6, back, -d / 2, h - 0.03, s * w / 2, 0, 0, Math.PI / 2); }
  b.cyl(r, r, w + r * 2, 8, col, 0, h, 0, Math.PI / 2, 0, 0); b.cyl(r * 0.6, r * 0.6, w, 6, back, -d, h * 0.92, 0, Math.PI / 2, 0, 0); b.cyl(r * 0.5, r * 0.5, w, 6, back, -d, 0.04, 0, Math.PI / 2, 0, 0);
  return b.mesh();
}
export function dog(col = 0xB07A4E) {
  const b = new GB(), dk = 0x5A3E2A;
  b.box(0.62, 0.26, 0.24, col, 0, 0.42, 0); b.box(0.26, 0.22, 0.2, col, 0.38, 0.6, 0); b.box(0.12, 0.1, 0.12, dk, 0.54, 0.56, 0);
  for (const s of [-1, 1]) b.box(0.06, 0.12, 0.05, dk, 0.32, 0.74, s * 0.07);
  for (const [x, z] of [[0.22, 0.08], [0.22, -0.08], [-0.22, 0.08], [-0.22, -0.08]]) b.box(0.07, 0.3, 0.07, col, x, 0.15, z);
  b.box(0.22, 0.05, 0.05, col, -0.38, 0.55, 0, 0, 0, 0.7);
  return b.mesh();
}

// ───────── a country fair (episode 62): an ox for a weight-guessing pen, a string of bunting, a glass sweet jar full of jelly beans
export function ox(col = 0x8A5A3A) {                                          // origin at ground centre, facing +x, about 2.9 m long and 1.8 m tall
  const b = new GB(), dk = 0x4A3020, hoof = 0x2A2220, horn = 0xF2EAD6, pink = 0xE8B8A8;
  b.box(2.2, 1.0, 0.95, col, 0, 1.15, 0); b.box(0.9, 0.95, 1.0, col, 0.72, 1.24, 0); b.box(0.5, 0.4, 0.5, col, 1.1, 1.5, 0);     // body, shoulders, neck
  b.box(0.62, 0.6, 0.58, col, 1.42, 1.42, 0); b.box(0.34, 0.36, 0.5, pink, 1.8, 1.24, 0);                                       // head, muzzle
  b.box(0.04, 0.06, 0.1, 0x3A2020, 1.98, 1.27, 0.1); b.box(0.04, 0.06, 0.1, 0x3A2020, 1.98, 1.27, -0.1);                         // nostrils
  for (const s of [-1, 1]) { b.box(0.1, 0.1, 0.06, 0x1C1C22, 1.6, 1.56, s * 0.29); b.box(0.12, 0.08, 0.06, 0xFFFFFF, 1.57, 1.57, s * 0.3);   // eyes
    b.cone(0.085, 0.5, 6, horn, 1.38, 1.86, s * 0.42, s * 1.05, 0, 0.25); b.box(0.08, 0.18, 0.3, dk, 1.3, 1.62, s * 0.4, s * 0.5, 0, 0); }   // horns, ears
  for (const [x, z] of [[0.75, 0.3], [0.75, -0.3], [-0.8, 0.3], [-0.8, -0.3]]) { b.box(0.2, 0.7, 0.2, col, x, 0.35, z); b.box(0.22, 0.1, 0.22, hoof, x, 0.05, z); }
  b.box(0.06, 0.7, 0.06, dk, -1.12, 1.0, 0, 0, 0, -0.25); b.ball(0.09, 0, dk, -1.2, 0.62, 0);                                    // tail
  b.box(1.0, 0.12, 0.97, 0xF2E8D8, -0.25, 1.62, 0); b.box(0.5, 0.5, 0.97, 0xF2E8D8, 0.2, 0.92, 0);                                // pale patches
  return b.mesh();
}
export function bunting(a, c, n = 14, sag = 0.5, cols = [0xE0342C, 0xF7D24A, 0x3FA7E0, 0x4CC38A, 0xE8508A, 0xF2EEE2]) {   // a string from point a to point c with n flags
  const b = new GB(), d = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], L = Math.hypot(d[0], d[2]), ry = -Math.atan2(d[2], d[0]);
  for (let i = 0; i <= n; i++) { const u = i / n, x = a[0] + d[0] * u, z = a[2] + d[2] * u, y = a[1] + d[1] * u - sag * Math.sin(Math.PI * u);
    if (i < n) { const u2 = (i + 1) / n, y2 = a[1] + d[1] * u2 - sag * Math.sin(Math.PI * u2); b.box(L / n * 1.02, 0.02, 0.02, 0xEDEDED, x + d[0] / n / 2, (y + y2) / 2, z + d[2] / n / 2, 0, ry, Math.atan2(y2 - y, L / n)); }
    if (i > 0 && i < n) b.add(new THREE.ConeGeometry(0.17, 0.34, 3), cols[i % cols.length], M(x, y - 0.18, z, Math.PI, ry, 0, 1, 1, 0.12)); }
  return b.mesh();
}
export function beanJar(R = 0.55, H = 1.25, seed = 62) {                    // origin at the jar's base; a glass jar, a red lid, about 500 beans inside
  const g = new THREE.Group(), b = new GB(), r = rng(seed), cols = [0xE0342C, 0xF7D24A, 0x3FA7E0, 0x4CC38A, 0xE8508A, 0xFF8A2A, 0x8A5CD6, 0xF2EEE2];
  for (let i = 0; i < 520; i++) { const a = r() * Math.PI * 2, rr = Math.sqrt(r()) * (R - 0.07), y = 0.06 + r() * (H * 0.86);
    b.add(new THREE.IcosahedronGeometry(0.05, 0), cols[i % cols.length], M(Math.cos(a) * rr, y, Math.sin(a) * rr, r() * 3, r() * 3, 0, 1.35, 0.8, 0.8)); }
  b.cyl(R + 0.02, R + 0.02, 0.05, 20, 0xDDE6EC, 0, 0.025, 0);                                              // the glass base
  b.cyl(R * 0.92, R * 0.92, 0.18, 20, 0xD8302C, 0, H + 0.12, 0); b.cyl(R * 0.96, R * 0.96, 0.05, 20, 0xB8241E, 0, H + 0.03, 0);   // lid
  g.add(b.mesh());
  const gl = new THREE.Mesh(new THREE.CylinderGeometry(R, R, H, 24, 1, true), new THREE.MeshLambertMaterial({ color: 0xDFF3FA, transparent: true, opacity: 0.16, depthWrite: false })); gl.position.y = H / 2; gl.renderOrder = 2; g.add(gl);
  return g;
}

// ───────── a train platform (episode 63, Nobody Called): a commuter train car (origin at ground centre under the car, facing +x; L long, a cab at
// the +x end when o.cab = 1, at the -x end when o.cab = -1; doors and windows on both sides), and a station clock (a round face on a short rod; its
// hands are userData.hour and userData.min, rotate them about x; the face looks along -x).
export function commuterCar(L = 16, o = {}) {
  const b = new GB(), Wd = 3.0, body = o.body ?? 0xEEF1F4, stripe = o.stripe ?? 0x18A39A, glass = 0x2B3A4A, door = 0xD9DEE4;
  b.box(L - 1.6, 0.36, Wd - 0.5, 0x2A2C30, 0, 0.62, 0);                                         // underframe
  for (const s of [-1, 1]) { b.box(2.6, 0.46, Wd - 0.7, 0x1E2024, s * (L / 2 - 2.8), 0.33, 0); for (const w of [-0.75, 0.75]) b.cyl(0.36, 0.36, Wd - 0.55, 10, 0x3A3C42, s * (L / 2 - 2.8) + w, 0.4, 0, Math.PI / 2, 0, 0); }
  b.box(L, 2.9, Wd, body, 0, 2.25, 0);                                                         // body, from 0.8 to 3.7
  b.box(L - 0.3, 0.24, Wd - 0.4, 0xB9C0C8, 0, 3.82, 0);                                        // roof
  b.box(L + 0.02, 0.3, Wd + 0.02, stripe, 0, 1.3, 0);                                           // the stripe under the windows
  b.box(L - 0.8, 0.95, Wd + 0.03, glass, 0, 2.55, 0);                                           // window band
  const nd = Math.max(2, Math.round(L / 6));
  for (let k = 0; k < nd; k++) { const x = -L / 2 + (k + 0.5) * L / nd; b.box(1.35, 2.3, Wd + 0.05, door, x, 1.95, 0); b.box(0.95, 0.95, Wd + 0.07, glass, x, 2.5, 0); b.box(0.04, 2.1, Wd + 0.08, 0x9AA2AA, x, 1.95, 0); }
  if (o.cab) { const s = o.cab, cx = s * (L / 2 + 0.9);
    b.box(1.8, 2.5, Wd - 0.1, body, cx, 2.05, 0); b.box(0.08, 1.05, Wd - 0.6, glass, cx + s * 0.9, 2.75, 0);   // the cab and its windscreen
    b.box(1.8, 0.3, Wd - 0.08, stripe, cx, 1.3, 0); b.box(1.6, 0.3, Wd - 0.5, 0xB9C0C8, cx - s * 0.1, 3.42, 0);
    for (const z of [-0.95, 0.95]) b.box(0.06, 0.18, 0.34, 0xFFF4C8, cx + s * 0.91, 1.62, z); }
  return b.mesh();
}
export function stationClock(R = 0.55) {
  const g = new THREE.Group(), b = new GB();
  b.cyl(R, R, 0.14, 24, 0x2A2E36, 0, 0, 0, 0, 0, Math.PI / 2); b.cyl(R * 0.9, R * 0.9, 0.16, 24, 0xFBFAF4, 0, 0, 0, 0, 0, Math.PI / 2);
  for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; b.box(0.04, k % 3 ? 0.07 : 0.13, 0.035, 0x1C1C22, -0.09, Math.cos(a) * R * 0.74, Math.sin(a) * R * 0.74, a, 0, 0); }
  b.cyl(0.035, 0.035, 0.9, 6, 0x5A5F66, 0, R + 0.45, 0);                                       // the rod it hangs from
  g.add(b.mesh());
  const hand = (len, w, col) => { const h = new GB(); h.box(0.03, len, w, col, 0, len / 2 - 0.04, 0); const m = h.mesh(); m.position.x = -0.11; g.add(m); return m; };
  g.userData = { hour: hand(R * 0.5, 0.06, 0x1C1C22), min: hand(R * 0.78, 0.04, 0x1C1C22) };
  return g;
}

// ───────── stadium (episode 65, Compared With Gold): an athlete in a vest and shorts, facing +x, origin at the feet. Parts that move:
// g.userData = { body (lean with rotation.z), head (nod with rotation.z: negative = looking down), armL, armR (shoulder pivots: rotation.x = -s * angle
// raises the arm out and up; s = -1 for armL, +1 for armR), mouths: { smile, frown, flat } (show one), medal (if o.medal) }.
export function athlete(o = {}) {
  const g = new THREE.Group(), top = o.top ?? 0x3B6FB8, skin = o.skin ?? 0x8D5E3F, mat = o.mat ?? MAT;
  const body = new THREE.Group(); g.add(body);
  const b = new GB();
  for (const s of [-1, 1]) { b.cyl(0.078, 0.066, 0.8, 6, skin, 0, 0.4, s * 0.11); b.box(0.26, 0.1, 0.13, o.shoe ?? 0xF4F4F4, 0.05, 0.05, s * 0.11); }
  b.cyl(0.235, 0.215, 0.26, 8, o.shorts ?? 0x1E2433, 0, 0.88, 0);
  b.cyl(0.2, 0.24, 0.62, 8, top, 0, 1.3, 0);
  b.box(0.04, 0.6, 0.06, o.stripe ?? 0xFFFFFF, 0.2, 1.3, 0.12, 0, 0, 0.06);
  b.cyl(0.075, 0.085, 0.12, 6, skin, 0, 1.64, 0);
  body.add(b.mesh(mat));
  const head = new THREE.Group(); head.position.set(0, 1.68, 0); body.add(head);
  const hb = new GB(); hb.ball(0.21, 1, skin, 0, 0.18, 0);
  if (o.hair !== null) hb.ball(0.215, 1, o.hair ?? 0x2A1E16, -0.06, 0.27, 0, 0.94, 0.6, 1.03);
  for (const s of [-1, 1]) hb.box(0.04, 0.055, 0.045, 0x15161E, 0.195, 0.22, s * 0.075);
  head.add(hb.mesh(mat));
  const mouth = ys => { const m = new GB(); ys.forEach((y, i) => m.box(0.035, 0.03, 0.05, 0x5A1E1E, 0.2 - Math.abs(i - 2) * 0.006, 0.075 + y, (i - 2) * 0.042)); const mm = m.mesh(mat); mm.castShadow = false; mm.visible = false; head.add(mm); return mm; };
  const mouths = { smile: mouth([0.035, 0.008, 0, 0.008, 0.035]), frown: mouth([-0.03, -0.006, 0, -0.006, -0.03]), flat: mouth([0, 0, 0, 0, 0]) };
  mouths[o.mood ?? 'flat'].visible = true;
  const arm = s => { const p = new THREE.Group(); p.position.set(0, 1.52, s * 0.285); const a = new GB(); a.cyl(0.06, 0.052, 0.62, 6, skin, 0, -0.31, 0); a.ball(0.07, 0, skin, 0, -0.64, 0); p.add(a.mesh(mat)); body.add(p); return p; };
  const armL = arm(-1), armR = arm(1);
  let medal = null;
  if (o.medal != null) { const md = new GB(); md.cyl(0.1, 0.1, 0.035, 14, 0xFFFFFF, 0.245, 1.2, 0, 0, 0, Math.PI / 2); md.cyl(0.07, 0.07, 0.04, 14, 0xFFFFFF, 0.25, 1.2, 0, 0, 0, Math.PI / 2);
    medal = new THREE.Mesh(md.geo(), new THREE.MeshLambertMaterial({ color: o.medal, emissive: o.medal, emissiveIntensity: 0.35 })); medal.castShadow = true; body.add(medal);
    const rb = new GB(); for (const s of [-1, 1]) rb.box(0.03, 0.36, 0.05, o.ribbon ?? 0xC8423A, 0.225, 1.43, s * 0.06, s * 0.3, 0, 0.06); body.add(rb.mesh(mat)); }
  g.userData = { body, head, armL, armR, mouths, medal };
  return g;
}
// the podium: three blocks along x (gold in the middle), fronts facing +z; returns the mesh and the top heights
export function podiumGeo(o = {}) {
  const b = new GB(), w = o.w ?? 1.66, d = o.d ?? 1.5, H = o.h ?? [1.15, 0.8, 0.56], X = [0, -w, w], body = o.body ?? 0xF5F1E6, band = [0xE8B23A, 0xC9CED6, 0xC98A4E];
  for (let i = 0; i < 3; i++) { b.box(w, H[i], d, body, X[i], H[i] / 2, 0); b.box(w + 0.02, 0.14, d + 0.02, band[i], X[i], H[i] - 0.07, 0); b.box(w + 0.04, 0.06, d + 0.04, 0xD9D3C4, X[i], 0.03, 0); }
  return { mesh: b.mesh(), H, X, w, d };
}
// ───────── bedroom (episode 66, Five More Minutes): a twin-bell alarm clock facing +z, origin at its feet, about 0.42 m tall
// (g.userData = { hr, mn }: the hour and minute hands, rotate with rotation.z = -angle); and a bed with its head at -z (headboard, frame,
// mattress, pillow; 1.36 x 2.1 m, origin at floor centre). Episode 66's scene.js adds the ring marks, the arm that hits snooze and the Zz.
export function alarmClock(col = 0xD83A34) {
  const g = new THREE.Group(), b = new GB();
  b.cyl(0.17, 0.17, 0.11, 20, col, 0, 0.21, 0, Math.PI / 2, 0, 0);
  b.cyl(0.145, 0.145, 0.02, 20, 0xFBFAF4, 0, 0.21, 0.056, Math.PI / 2, 0, 0);
  for (const s of [-1, 1]) { b.ball(0.075, 1, 0xC9CED6, s * 0.105, 0.37, 0, 1, 0.75, 1); b.cyl(0.012, 0.012, 0.1, 4, 0x6A707C, s * 0.1, 0.03, 0, 0, 0, s * 0.35); }
  b.box(0.03, 0.06, 0.03, 0x6A707C, 0, 0.38, 0); b.cyl(0.03, 0.03, 0.04, 8, 0x2A2E36, 0, 0.405, 0);
  for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2; b.box(0.012, k % 3 ? 0.012 : 0.028, 0.01, 0x1C1C22, Math.sin(a) * 0.12, 0.21 + Math.cos(a) * 0.12, 0.068); }
  g.add(b.mesh());
  const hand = (len, w) => { const h = new GB(); h.box(w, len, 0.012, 0x1C1C22, 0, len / 2 - 0.015, 0); const m = h.mesh(); m.position.set(0, 0.21, 0.072); g.add(m); return m; };
  g.userData = { hr: hand(0.07, 0.016), mn: hand(0.105, 0.011) };
  return g;
}
export function bedGeo(o = {}) {
  const b = new GB();
  b.box(1.36, 0.36, 2.1, o.frame ?? 0x8A5A3A, 0, 0.18, 0); b.box(1.28, 0.2, 2.0, o.sheet ?? 0xF6F3EC, 0, 0.46, 0); b.box(1.4, 1.0, 0.1, o.head ?? 0x7A4A2E, 0, 0.6, -1.06);
  b.box(0.9, 0.14, 0.45, 0xFFFFFF, 0, 0.62, -0.73);
  return b.geo();
}

// Episode 70 (The Medium Cup): a cinema snack counter. sodaCup(h, o): a clear plastic soda cup, origin at its base, h tall (top radius o.r,
// default 0.28 h + 0.1), a white lid with a straw (o.lid false leaves it open), a red band; the soda inside is a separate mesh whose height
// follows the fill level: g.userData.set(level 0..1); g.userData.body is the clear body's own material (fade it, tint it grey).
// popcornMachine(): a red cabinet with a glass case (1.0 x 2.0 m, origin at floor centre); g.userData.corn is an InstancedMesh of 60 kernels
// the scene moves; g.userData.box = [half width, bottom y, top y] of the glass case. drinkFountain(): a steel tower with four nozzles and a tray.
// stanchion(): a queue post (1.0 m) and ropeGeo(a, b): a red rope between two post tops (a and b are [x, z]).
export function sodaCup(h = 1, o = {}) {
  const g = new THREE.Group(), r = o.r ?? (0.28 * h + 0.1), rb = r * 0.74;
  const body = new THREE.MeshLambertMaterial({ color: 0xF2F7FB, transparent: true, opacity: o.opacity ?? 0.38, depthWrite: false, side: THREE.DoubleSide });
  const bm = new THREE.Mesh(new THREE.CylinderGeometry(r, rb, h, 22, 1, true).translate(0, h / 2, 0), body); bm.renderOrder = 2; g.add(bm);
  const b = new GB();
  b.cyl(rb, rb, 0.02 * h, 22, 0xE8EEF2, 0, 0.01 * h, 0);
  b.cyl(r * 0.945 + 0.004, r * 0.915 + 0.004, 0.07 * h, 22, o.band ?? 0xD8302C, 0, 0.74 * h, 0);
  b.cyl(r * 0.975 + 0.004, r * 0.96 + 0.004, 0.035 * h, 22, 0xF7C23A, 0, 0.665 * h, 0);
  if (o.lid !== false) {
    b.cyl(r * 1.04, r * 1.04, 0.05 * h, 22, 0xFFFFFF, 0, h + 0.02 * h, 0); b.cyl(r * 0.8, r * 1.0, 0.05 * h, 22, 0xF2F2F2, 0, h + 0.07 * h, 0);
    b.cyl(0.05 * r + 0.006, 0.05 * r + 0.006, 0.62 * h, 6, 0xE84A3C, 0.25 * r, h + 0.2 * h, 0.1 * r, 0, 0, -0.22);
  }
  const deco = b.mesh(); g.add(deco);
  const sodaMat = new THREE.MeshLambertMaterial({ color: o.soda ?? 0x6A3418, emissive: 0x2A1206, emissiveIntensity: 0.35 });
  const soda = new THREE.Mesh(new THREE.CylinderGeometry(rb * 0.97, rb * 0.95, 1, 22).translate(0, 0.5, 0), sodaMat); soda.position.y = 0.02 * h; g.add(soda);
  const top = new THREE.Mesh(new THREE.CircleGeometry(rb * 0.97, 22).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: 0xC9844A, emissive: 0x5A2A10, emissiveIntensity: 0.3 })); g.add(top);
  const set = (lv) => { const v = Math.max(0, Math.min(1, lv)); soda.visible = top.visible = v > 0.004; soda.scale.y = Math.max(0.001, v * 0.88 * h); top.position.y = 0.02 * h + v * 0.88 * h + 0.002; };
  set(o.level ?? 1);
  g.userData = { set, body, sodaMat, h, r, deco };
  return g;
}
export function popcornMachine() {
  const g = new THREE.Group(), b = new GB();
  b.box(1.0, 1.0, 0.9, 0xC8302C, 0, 0.5, 0); b.box(1.04, 0.08, 0.94, 0xF7C23A, 0, 1.02, 0); b.box(1.04, 0.22, 0.94, 0xC8302C, 0, 1.96, 0); b.box(1.1, 0.06, 1.0, 0xF7C23A, 0, 2.1, 0);
  for (const x of [-0.48, 0.48]) for (const z of [-0.43, 0.43]) b.box(0.05, 0.86, 0.05, 0xD8B040, x, 1.49, z);
  b.cyl(0.22, 0.18, 0.12, 10, 0x9AA0AA, 0, 1.78, 0); b.cyl(0.02, 0.02, 0.2, 5, 0x6A707C, 0, 1.9, 0);
  g.add(b.mesh());
  const glass = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.84, 0.86), new THREE.MeshLambertMaterial({ color: 0xDFF2FF, transparent: true, opacity: 0.16, depthWrite: false })); glass.position.y = 1.47; glass.renderOrder = 2; g.add(glass);
  const corn = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.045, 0), new THREE.MeshLambertMaterial({ color: 0xFFF2C4, emissive: 0x8A6A20, emissiveIntensity: 0.25 }), 60); corn.frustumCulled = false; g.add(corn);
  const heap = new GB(); for (let i = 0; i < 70; i++) { const a = i * 2.399, rr = 0.36 * Math.sqrt((i + 0.5) / 70); heap.ball(0.05, 0, i % 5 ? 0xFFF4CE : 0xF7D27A, Math.cos(a) * rr, 1.1 + 0.08 * (1 - rr / 0.36) + (i % 3) * 0.02, Math.sin(a) * rr * 0.9); } g.add(heap.mesh());
  g.userData = { corn, box: [0.44, 1.1, 1.86] };
  return g;
}
export function drinkFountain() {
  const b = new GB();
  b.box(0.8, 0.95, 0.7, 0x8A9098, 0, 0.475, 0); b.box(0.82, 1.1, 0.72, 0xC9CED6, 0, 1.5, 0); b.box(0.84, 0.18, 0.74, 0xD8302C, 0, 2.12, 0);
  for (let i = 0; i < 4; i++) { const z = -0.27 + i * 0.18; b.box(0.12, 0.1, 0.1, 0x3A3F48, -0.38, 1.0, z); b.box(0.04, 0.3, 0.12, [0xE84A3C, 0xF7C23A, 0x3FA7E0, 0x4CC38A][i], -0.42, 1.35, z); }
  b.box(0.3, 0.04, 0.7, 0x5A5F66, -0.5, 0.96, 0);
  return b.mesh();
}
export function stanchion(col = 0xD8B040) { const b = new GB(); b.cyl(0.2, 0.22, 0.04, 12, 0x5A5F66, 0, 0.02, 0); b.cyl(0.035, 0.035, 0.95, 8, col, 0, 0.5, 0); b.ball(0.06, 1, col, 0, 0.98, 0); return b.mesh(); }
export function ropeGeo(a, c, y = 0.9, col = 0xB8202A) { const b = new GB(), dx = c[0] - a[0], dz = c[1] - a[1], L = Math.hypot(dx, dz), ang = Math.atan2(dz, dx); for (let k = 0; k < 6; k++) { const u0 = k / 6, u1 = (k + 1) / 6, um = (u0 + u1) / 2, sag = 0.16 * 4 * um * (1 - um); b.box(L / 6 + 0.02, 0.045, 0.045, col, a[0] + dx * um, y - sag, a[1] + dz * um, 0, -ang, 0); } return b.geo(); }

// ───────── a racecourse (episode 79, The Long Shot): a racehorse with its jockey, origin at ground centre, facing +x, about 2.6 m nose to
// tail and 1.65 m at the withers. The four legs are separate groups (userData.legs, pivot at the top, swing about z: +rotation brings
// the hoof forward); userData.body holds the rest (bob it for the gallop). o.coat / o.dark (mane, tail, hooves), o.silks / o.sleeve /
// o.cap (the jockey's colours), o.cloth (the saddle cloth).
export function horse(o = {}) {
  const g = new THREE.Group(), coat = o.coat ?? 0x7A4A2A, dk = o.dark ?? 0x2E1E14, b = new GB();
  const silk = o.silks ?? 0x3B6FB8, sleeve = o.sleeve ?? silk, cap = o.cap ?? silk, cloth = o.cloth ?? 0xF6F3EA, skin = o.skin ?? 0x8D5E3F;
  b.box(1.42, 0.6, 0.54, coat, -0.02, 1.33, 0); b.box(0.5, 0.68, 0.56, coat, 0.6, 1.38, 0); b.box(0.52, 0.66, 0.58, coat, -0.62, 1.38, 0);   // barrel, chest, quarters
  b.box(0.34, 0.86, 0.3, coat, 0.98, 1.86, 0, 0, 0, -0.72); b.box(0.66, 0.27, 0.25, coat, 1.4, 2.12, 0, 0, 0, -0.62);                        // neck, head
  b.box(0.2, 0.2, 0.22, 0x3A2A22, 1.66, 1.94, 0, 0, 0, -0.62);                                                                                  // muzzle
  for (const s of [-1, 1]) { b.box(0.08, 0.16, 0.06, coat, 1.2, 2.4, s * 0.08, 0, 0, -0.3); b.box(0.05, 0.05, 0.03, 0x111111, 1.44, 2.18, s * 0.13); }   // ears, eyes
  b.box(0.1, 0.84, 0.07, dk, 0.86, 1.98, 0, 0, 0, -0.72); b.box(0.13, 0.78, 0.13, dk, -0.98, 1.2, 0, 0, 0, 0.62);                            // mane, tail
  b.box(0.66, 0.4, 0.6, cloth, -0.06, 1.44, 0); b.box(0.36, 0.07, 0.58, 0x3A2A22, 0.02, 1.68, 0);                                            // saddle cloth, saddle
  b.box(0.58, 0.28, 0.34, silk, 0.12, 2.0, 0, 0, 0, -1.05); b.ball(0.15, 1, skin, 0.42, 2.17, 0); b.ball(0.16, 1, cap, 0.4, 2.24, 0, 1.05, 0.7, 1.05);   // the jockey, crouched: body, head, cap
  b.box(0.12, 0.03, 0.2, cap, 0.55, 2.2, 0);                                                                                                    // the cap's peak
  for (const s of [-1, 1]) { b.cyl(0.05, 0.05, 0.44, 5, sleeve, 0.5, 1.98, s * 0.15, 0, 0, -1.25); b.box(0.24, 0.12, 0.12, 0xF6F3EA, 0.02, 1.82, s * 0.2, 0, 0, 0.5); b.box(0.1, 0.24, 0.1, 0x1C1C22, 0.12, 1.66, s * 0.27, 0, 0, -0.3); }   // arms to the reins, breeches, boots
  const body = b.mesh(); g.add(body);
  const lm = new GB(); lm.box(0.15, 1.02, 0.15, coat, 0, -0.51, 0); lm.box(0.17, 0.1, 0.17, dk, 0, -1.03, 0); const LG = lm.geo();
  g.userData.legs = [[0.62, 0.15, 0], [0.62, -0.15, 0.5], [-0.66, 0.15, 3.3], [-0.66, -0.15, 3.8]].map(([x, z, ph]) => {
    const l = new THREE.Mesh(LG, MAT); l.position.set(x, 1.1, z); l.castShadow = true; l.userData.ph = ph; g.add(l); return l;
  });
  g.userData.body = body;
  return g;
}
// a finish post (white pole and a round red-and-white disc on top, origin at the foot) and a length of white running rail along x
export function finishPost(h = 4.2) { const b = new GB(); b.cyl(0.09, 0.11, h, 8, 0xF8F6F0, 0, h / 2, 0); b.cyl(0.62, 0.62, 0.06, 24, 0xD8302C, 0, h + 0.5, 0, Math.PI / 2, 0, 0); b.cyl(0.42, 0.42, 0.07, 24, 0xF8F6F0, 0, h + 0.5, 0, Math.PI / 2, 0, 0); b.cyl(0.2, 0.2, 0.08, 16, 0xD8302C, 0, h + 0.5, 0, Math.PI / 2, 0, 0); return b.mesh(); }
export function runningRail(L, b = new GB(), z = 0, col = 0xF8F6F0) { for (let x = -L / 2; x <= L / 2; x += 2.5) b.box(0.08, 1.1, 0.08, col, x, 0.55, z, 0, 0, -0.18); b.box(L, 0.1, 0.16, col, 0, 1.12, z); return b; }
// ───────── a gold cup (episode 83, The Award Curse): origin at the plinth's base centre, about 0.72 tall at s = 1, handles along ±x.
// Built with vertex colours (gold and a dark plinth); give it a material with a little emissive so it shines (TROPHY_MAT below).
export function trophyGeo(s = 1) {
  const b = new GB(), g = 0xF2B92E, g2 = 0xFFD45A, k = 0x2A2C34;
  b.box(0.26 * s, 0.12 * s, 0.26 * s, k, 0, 0.06 * s, 0);                                       // plinth
  b.cyl(0.1 * s, 0.13 * s, 0.05 * s, 10, g, 0, 0.145 * s, 0);                                   // foot
  b.cyl(0.035 * s, 0.05 * s, 0.16 * s, 8, g, 0, 0.25 * s, 0);                                   // stem
  b.cyl(0.07 * s, 0.035 * s, 0.05 * s, 10, g2, 0, 0.355 * s, 0);                                // knot
  b.cyl(0.2 * s, 0.08 * s, 0.3 * s, 12, g, 0, 0.53 * s, 0);                                     // bowl
  b.cyl(0.215 * s, 0.2 * s, 0.035 * s, 12, g2, 0, 0.695 * s, 0);                                // rim
  for (const sd of [-1, 1]) b.add(new THREE.TorusGeometry(0.09 * s, 0.022 * s, 6, 12, Math.PI), g2, M(sd * 0.2 * s, 0.55 * s, 0, 0, 0, -sd * Math.PI / 2));   // handles
  return b.geo();
}
export const TROPHY_MAT = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x6A4400, emissiveIntensity: 0.45 });

// ───────── Christmas living room and a floor board game (episode 95, The Busiest Square)
// xmasTree(h): a low-poly Christmas tree, origin at ground centre: a pot, a trunk, four green tiers, baubles in userData.baubles
// ([x, y, z, colour] for an InstancedMesh, so they can glow), a star on top at userData.star ([x, y, z]).
export function xmasTree(h = 5, rand = Math.random) {
  const b = new GB(), baubles = [], tiers = 4;
  b.cyl(0.55, 0.45, 0.6, 10, 0xB8383B, 0, 0.3, 0); b.cyl(0.58, 0.58, 0.08, 10, 0xF2D27A, 0, 0.6, 0);
  b.cyl(0.14, 0.18, h * 0.2, 6, 0x6B4A2E, 0, 0.6 + h * 0.1, 0);
  for (let i = 0; i < tiers; i++) {
    const y0 = 0.6 + h * 0.14 + i * h * 0.19, r = h * 0.3 * (1 - i * 0.2), th = h * 0.32;
    b.cone(r, th, 9, [0x2F7A4A, 0x2A6E42, 0x358A52, 0x2F7A4A][i], 0, y0 + th / 2, 0);
    const n = 9 - i * 2;
    for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2 + i * 0.7 + rand() * 0.3, rr = r * 0.82; baubles.push([Math.cos(a) * rr, y0 + th * 0.12, Math.sin(a) * rr, [0xE0342C, 0xF7C200, 0x3FA7E0, 0xE8508A, 0xF6F3EC][(k + i) % 5]]); }
  }
  const m = b.mesh(); m.userData = { baubles, star: [0, 0.6 + h * 0.14 + (tiers - 1) * h * 0.19 + h * 0.32 + 0.12, 0] }; return m;
}
// giftBox(w, h, d, col, ribbon): a wrapped present with a ribbon cross and a bow, origin at ground centre
export function giftBox(w = 0.6, h = 0.45, d = 0.6, col = 0xC8423A, ribbon = 0xF7C200) {
  const b = new GB(); b.box(w, h, d, col, 0, h / 2, 0); b.box(w + 0.01, h + 0.01, d * 0.16, ribbon, 0, h / 2, 0); b.box(w * 0.16, h + 0.01, d + 0.01, ribbon, 0, h / 2, 0);
  b.ball(w * 0.12, 0, ribbon, -w * 0.08, h + w * 0.06, 0, 1.3, 0.7, 0.8); b.ball(w * 0.12, 0, ribbon, w * 0.08, h + w * 0.06, 0, 1.3, 0.7, 0.8); return b.geo();
}
// pawnGeo(s): a board-game pawn (base, body, head), white so an InstancedMesh can colour it, origin at the base, about 0.5 m tall at s = 1
export function pawnGeo(s = 1) { const b = new GB(); b.cyl(0.15 * s, 0.17 * s, 0.06 * s, 12, 0xFFFFFF, 0, 0.03 * s, 0); b.cone(0.12 * s, 0.34 * s, 12, 0xFFFFFF, 0, 0.23 * s, 0); b.cyl(0.07 * s, 0.07 * s, 0.03 * s, 10, 0xFFFFFF, 0, 0.38 * s, 0); b.ball(0.085 * s, 1, 0xFFFFFF, 0, 0.45 * s, 0); return b.geo(); }
// cageGeo(w, h): a jail cage (four corner posts, a top frame, bars on the two outer sides), open on the two inner sides, origin at ground centre
// (the inner sides face +x and -z); the door is a separate group in userData.door that swings on its hinge at the -z end of the +x side.
export function cageGeo(w = 1.15, h = 1.95, col = 0x3A3F4A) {
  const g = new THREE.Group(), b = new GB(), r = 0.035, hw = w / 2;
  for (const [x, z] of [[-hw, -hw], [hw, -hw], [-hw, hw], [hw, hw]]) b.box(0.08, h, 0.08, col, x, h / 2, z);
  for (const s of [-1, 1]) { b.box(w + 0.08, 0.08, 0.08, col, 0, h, s * hw); b.box(0.08, 0.08, w + 0.08, col, s * hw, h, 0); }
  for (let i = 1; i < 6; i++) { const u = -hw + i * w / 6; b.cyl(r, r, h, 6, col, u, h / 2, hw); b.cyl(r, r, h, 6, col, -hw, h / 2, u); }   // bars on the +z and -x sides (the board's outer edges)
  for (let i = 1; i < 6; i++) { const u = -hw + i * w / 6; b.cyl(r, r, h, 6, col, u, h / 2, -hw); }                                         // bars on the -z side
  b.box(w + 0.12, 0.06, w + 0.12, 0x2A2E36, 0, 0.03, 0);
  g.add(b.mesh());
  const d = new GB(); for (let i = 0; i < 5; i++) d.cyl(r, r, h - 0.12, 6, col, 0, h / 2, -w / 2 + (i + 0.5) * w / 5); d.box(0.06, 0.06, w, col, 0, h - 0.1, 0); d.box(0.06, 0.06, w, col, 0, 0.12, 0);
  const dm = d.mesh(); dm.position.set(0, 0, w / 2); const door = new THREE.Group(); door.position.set(hw, 0, -hw); door.add(dm); g.add(door); g.userData.door = door;
  return g;
}

// episode 119 (Dead Last, 2 Jan 2027): a short-track speed skater in the racing crouch. Faces +x, origin on the ice between the blades.
// Generic low-poly figure in invented colours (no flags, no numbers, no likeness): suit, trim (waist stripe), helmet, skin.
export function skater(o = {}) {
  const b = new GB(), suit = o.suit ?? 0x2F6FD8, trim = o.trim ?? 0xFFFFFF, helm = o.helmet ?? 0xFFFFFF, skin = o.skin ?? 0xB07A4E;
  for (const z of [-0.16, 0.16]) {
    b.box(0.98, 0.035, 0.03, 0xC9D2DC, 0.08, 0.03, z);                 // blade
    b.box(0.36, 0.17, 0.15, 0x1C1F26, 0.02, 0.13, z);                  // boot
    b.box(0.17, 0.56, 0.17, suit, 0.15, 0.45, z, 0, 0, -0.38);         // shin, leaning forward
    b.box(0.2, 0.56, 0.2, suit, 0.03, 0.85, z * 0.9, 0, 0, 0.98);      // thigh, back to the hip
  }
  b.box(0.38, 0.88, 0.38, suit, 0.18, 1.19, 0, 0, 0, -1.15);           // torso, nearly flat
  b.box(0.39, 0.16, 0.39, trim, -0.1, 1.06, 0, 0, 0, -1.15);           // waist stripe
  b.box(0.39, 0.1, 0.39, trim, 0.44, 1.31, 0, 0, 0, -1.15);            // shoulder stripe
  b.box(0.13, 0.6, 0.13, suit, 0.12, 1.39, -0.05, 0, 0, -1.25);        // arm folded on the back
  b.box(0.13, 0.58, 0.13, suit, 0.36, 1.0, 0.27, 0, 0, 0.3);           // swinging arm
  b.ball(0.11, 0, 0x1C1F26, 0.28, 0.73, 0.3);                          // glove
  b.ball(0.2, 1, helm, 0.64, 1.42, 0, 1.15, 0.9, 1);                   // helmet
  b.box(0.08, 0.1, 0.26, 0x1C1F26, 0.83, 1.37, 0);                     // visor
  b.ball(0.11, 0, skin, 0.72, 1.27, 0);                                // chin
  return b.mesh();
}
