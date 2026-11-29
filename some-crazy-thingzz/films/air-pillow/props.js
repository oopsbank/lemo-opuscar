// props.js — the 3D props of "Air Pillow": the red foil chip bag (puffed ↔ flat, torn open, x-ray), chips that crack into wedges, crumbs,
// the blue lunchbox, the red wagon, a rolling pin. Real scale (metres). The bag's print is a cartoon potato, no text, no brand.
import * as THREE from 'three';
import { clamp, lerp, ss } from '/core/lib.js';
import { h2, fbm } from './set.js';

const cvs = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const ctex = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// —— the bag's print (one canvas per face): red foil, crimp bands top and bottom, a potato mascot on the front ——
function bagCanvas(front, o = {}) {
  const W = 320, H = 448, c = cvs(W, H), g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, o.light ?? '#f4442e'); gr.addColorStop(.5, o.col ?? '#d8231a'); gr.addColorStop(1, o.dark ?? '#a8140e');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  // foil glints: soft diagonal streaks
  g.globalAlpha = .18; g.fillStyle = '#ffffff'; for (let i = 0; i < 5; i++) { g.save(); g.translate(W * (i / 4), 0); g.rotate(.35); g.fillRect(-10, -60, 16 + h2(i, 1, 3) * 30, H + 200); g.restore(); } g.globalAlpha = 1;
  // crimp bands: silver with zigzag teeth
  for (const y0 of [0, H - 30]) { g.fillStyle = '#c9ced6'; g.fillRect(0, y0, W, 30); g.strokeStyle = '#8a929e'; g.lineWidth = 3; g.beginPath(); for (let x = 0; x <= W; x += 10) g.lineTo(x, y0 + (x / 10 % 2 ? 6 : 24)); g.stroke(); }
  g.fillStyle = '#ffd84a'; g.fillRect(0, 30, W, 10); g.fillRect(0, H - 40, W, 10);
  if (front) {
    // a yellow starburst behind the mascot
    g.save(); g.translate(W / 2, H * .5); g.fillStyle = '#ffd84a'; g.beginPath(); for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2, r = i % 2 ? 92 : 122; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.restore();
    // the potato: a lumpy golden-brown body, two big eyes, a grin, freckle spots, little arms holding up a chip
    const P = (x, y) => [W / 2 + x, H * .5 + y];
    g.lineJoin = 'round'; g.lineWidth = 7; g.strokeStyle = '#2a1610';
    g.fillStyle = '#c98c4a'; g.beginPath(); const pts = []; for (let i = 0; i < 36; i++) { const a = i / 36 * Math.PI * 2, r = 1 + .08 * Math.sin(a * 3 + 1) + .05 * Math.sin(a * 5); pts.push(P(Math.cos(a) * 70 * r, Math.sin(a) * 88 * r)); }
    pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#a86e36'; for (const [x, y, r] of [[-40, -40, 6], [42, -20, 5], [-30, 44, 5], [36, 52, 6], [8, -64, 4]]) { const [a, b] = P(x, y); g.beginPath(); g.ellipse(a, b, r, r * .8, 0, 0, 7); g.fill(); }
    for (const s of [-1, 1]) { const [a, b] = P(s * 24, -18); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(a, b, 17, 21, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#1c1418'; g.beginPath(); g.ellipse(a + 4, b + 3, 8, 10, 0, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(a + 7, b - 2, 3, 0, 7); g.fill(); }
    { const [a, b] = P(0, 22); g.fillStyle = '#5a1a22'; g.beginPath(); g.arc(a, b, 26, .1 * Math.PI, .9 * Math.PI); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#d4545c'; g.beginPath(); g.ellipse(a, b + 16, 11, 6, 0, 0, 7); g.fill(); }
    // the chip it holds up
    { const [a, b] = P(78, -70); g.fillStyle = '#ffd36a'; g.beginPath(); g.ellipse(a, b, 30, 24, -.4, 0, 7); g.fill(); g.stroke(); g.strokeStyle = '#d8a040'; g.lineWidth = 3; g.beginPath(); g.moveTo(a - 16, b + 2); g.quadraticCurveTo(a, b - 10, a + 16, b - 4); g.stroke();
      g.strokeStyle = '#2a1610'; g.lineWidth = 7; const [c0, c1] = P(52, -34); g.beginPath(); g.moveTo(c0, c1); g.lineTo(a - 8, b + 18); g.stroke(); }
    // little ripples (a "ridged chips" hint) along the bottom
    g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 6; for (let k = 0; k < 2; k++) { g.beginPath(); for (let x = 30; x <= W - 30; x += 6) g.lineTo(x, H * .82 + k * 16 + Math.sin(x / 14) * 5); g.stroke(); }
  } else {
    g.fillStyle = 'rgba(255,255,255,.16)'; g.beginPath(); g.roundRect(40, 120, W - 80, 200, 24); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 6; for (let k = 0; k < 4; k++) { g.beginPath(); for (let x = 60; x <= W - 60; x += 6) g.lineTo(x, 160 + k * 40 + Math.sin(x / 14) * 5); g.stroke(); }
  }
  return ctex(c);
}
function crinkleCanvas() {   // roughness/bump: crinkle facets for the flat bag
  const W = 256, H = 352, c = cvs(W, H), g = c.getContext('2d'), d = g.createImageData(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const n = fbm(x / 22, y / 22, 7, 4), r = Math.abs(fbm(x / 9 + 3, y / 9, 8, 3) - .5) < .04 ? 40 : 0, v = 110 + n * 90 - r; const i = (y * W + x) * 4; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
  g.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(c); return t;
}
let _front = null, _back = null, _crinkle = null;

// makeBag({ w, h, scale }): front/back faces as grids; set({ puff 0–1, open 0–1, xray 0–1, squash, crinkle }) rebuilds the vertices.
export function makeBag(o = {}) {
  const w = o.w ?? .2, h = o.h ?? .28, NU = 22, NV = 30, P = o.depth ?? .068;
  _front = _front || bagCanvas(true); _back = _back || bagCanvas(false); _crinkle = _crinkle || crinkleCanvas();
  const outM = [_front, _back].map(map => new THREE.MeshStandardMaterial({ map, metalness: .5, roughness: .3, roughnessMap: _crinkle, bumpMap: _crinkle, bumpScale: .4, envMapIntensity: 1.1 }));
  const inM = new THREE.MeshStandardMaterial({ color: '#c4cad3', metalness: .8, roughness: .32, side: THREE.BackSide, envMapIntensity: .3 });
  const mkGeo = back => { const g = new THREE.PlaneGeometry(w, h, NU, NV);
    if (back) { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i));   // the back face: print reads from behind,
      const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; } }   // and its triangles face −z
    return g; };
  const gF = mkGeo(false), gB = mkGeo(true);
  const group = new THREE.Group(), body = new THREE.Group(); group.add(body);
  const fO = new THREE.Mesh(gF, outM[0]), fI = new THREE.Mesh(gF, inM), bO = new THREE.Mesh(gB, outM[1]), bI = new THREE.Mesh(gB, inM);
  for (const m of [fO, fI, bO, bI]) { m.castShadow = true; m.receiveShadow = true; body.add(m); }
  // x-ray: a glowing blue gas volume inside (a squashed sphere), shown only when xray > 0
  const gas = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), new THREE.MeshBasicMaterial({ color: '#5fd0ff', transparent: true, opacity: 0, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending }));
  gas.visible = false; body.add(gas);
  const S = { puff: -1, open: -1, crinkle: -1, squash: -1, xray: 0 };
  const base0 = gF.attributes.position.array.slice();
  function build() {
    const sq = S.squash, tear = (.925 - .5) * h;
    for (const [geo, sgn] of [[gF, 1], [gB, -1]]) {
      const p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) {
        let x = base0[i * 3], y = base0[i * 3 + 1];
        const u = x / w + .5, v = y / h + .5;
        const inner = v > .075 && v < .925, vv = clamp((v - .075) / .85);
        const bu = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(2 * u - 1), 2.6)), .7), bv = inner ? Math.pow(Math.max(0, 1 - Math.pow(Math.abs(2 * vv - 1), 2.2)), .7) : 0;
        let T = S.puff * P * bu * bv * (1 - .45 * sq);
        T += S.open * .03 * bu * ss(clamp((v - .55) / .45));   // the torn top gapes open
        const cr = S.crinkle * .0045 * (fbm(u * 6 + (sgn > 0 ? 0 : 9), v * 8, 3, 3) - .5) * 2 * (inner ? 1 : .2);
        // a pillow: the sides pull in as it puffs; a squash (+) pushes them out and flattens it, a stretch (−) the reverse
        x *= (1 - .09 * S.puff * (inner ? Math.pow(1 - Math.abs(2 * vv - 1), 1.2) : 0)) * (1 + .1 * sq);
        y *= (1 - .05 * S.puff * bu) * (1 - .08 * sq);
        if (S.open > 0 && v >= .925) y = tear * (1 - .05 * S.puff * bu) * (1 - .08 * sq) - .006 * Math.abs(Math.sin(u * 37)) * S.open;   // the top crimp is torn off: a jagged edge
        const z = Math.max(.0012, T) + cr;
        p.setXYZ(i, x, y, sgn * z);
      }
      p.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere();
    }
  }
  const B = {
    group, body, w, h, P, outM, inM, gas, chips: new THREE.Group(), xray: 0, parts: { fO, fI, bO, bI },
    set({ puff = 1, open = 0, crinkle, squash = 0, xray = 0, cut = false } = {}) {
      fO.visible = fI.visible = !cut;   // a cutaway: the front face removed to show the inside
      puff = clamp(puff); crinkle = crinkle ?? (1 - puff) * .9 + .1;
      const q = x => Math.round(x * 200) / 200;
      if (q(puff) !== S.puff || q(open) !== S.open || q(crinkle) !== S.crinkle || q(squash) !== S.squash) { S.puff = q(puff); S.open = q(open); S.crinkle = q(crinkle); S.squash = q(squash); build(); }
      B.xray = xray; const k = clamp(xray);
      for (const m of [...outM, inM]) { if (m.transparent !== k > 0) { m.transparent = k > 0; m.needsUpdate = true; } m.depthWrite = k < .5; }
      for (const m of outM) { m.opacity = 1 - .7 * k; m.color.setRGB(1, 1 - .05 * k, 1 - .05 * k); }
      inM.opacity = 1 - .92 * k;
      gas.visible = k > 0; gas.material.opacity = .5 * k; gas.scale.set(w * .4, h * .36, Math.max(.004, puff * P * .8));
      B.chips.visible = k > 0 || B.showChips;
      return B;
    },
    showChips: false,
  };
  body.add(B.chips);
  B.set({ puff: 1 });
  if (o.scale) group.scale.setScalar(o.scale);
  return B;
}

// —— chips: a wavy oval disc in three wedges that crack apart ——
const chipMat = (() => { const W = 128, c = cvs(W, W), g = c.getContext('2d'), d = g.createImageData(W, W);
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const n = fbm(x / 10, y / 10, 21, 3), s = fbm(x / 5, y / 5, 22, 2) > .72 ? 1 : 0, i = (y * W + x) * 4;
    d.data[i] = 236 - s * 40 + n * 14; d.data[i + 1] = 180 - s * 50 + n * 18; d.data[i + 2] = 82 - s * 30 + n * 10; d.data[i + 3] = 255; }
  g.putImageData(d, 0, 0); return new THREE.MeshStandardMaterial({ map: ctex(c), roughness: .55, metalness: 0, side: THREE.DoubleSide }); })();
export { chipMat };
function wedgeGeo(r, a0, a1, seed, ox = 1, oy = .82) {
  const pos = [], idx = [], NR = 5, NA = 10;
  const z = (x, y) => .18 * r * (x * x - y * y) / (r * r) + .05 * r * Math.sin(Math.atan2(y, x) * 4 + seed) * (x * x + y * y) / (r * r);
  pos.push(0, 0, z(0, 0));
  for (let i = 1; i <= NR; i++) for (let j = 0; j <= NA; j++) { const a = lerp(a0, a1, j / NA), rr = r * i / NR * (1 + .06 * Math.sin(a * 5 + seed)), x = Math.cos(a) * rr * ox, y = Math.sin(a) * rr * oy; pos.push(x, y, z(x, y)); }
  for (let j = 0; j < NA; j++) idx.push(0, 1 + j, 2 + j);
  for (let i = 1; i < NR; i++) for (let j = 0; j < NA; j++) { const a = 1 + (i - 1) * (NA + 1) + j, b = a + NA + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  const uv = []; for (let i = 0; i < pos.length; i += 3) uv.push(pos[i] / (2 * r) + .5, pos[i + 1] / (2 * r) + .5); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals(); return g;
}
export function makeChip(r = .028, seed = 0) {
  const g = new THREE.Group(), cuts = [0, 2.1 + h2(seed, 1, 5) * .6, 4.1 + h2(seed, 2, 5) * .5, Math.PI * 2], parts = [];
  for (let k = 0; k < 3; k++) { const m = new THREE.Mesh(wedgeGeo(r, cuts[k], cuts[k + 1], seed), chipMat); m.castShadow = true; m.receiveShadow = true; g.add(m); parts.push({ m, a: (cuts[k] + cuts[k + 1]) / 2 }); }
  g.userData = { parts, r };
  g.crack = k => { for (const p of parts) { p.m.position.set(Math.cos(p.a) * r * .45 * k, Math.sin(p.a) * r * .45 * k, 0); p.m.rotation.set(Math.sin(p.a) * .4 * k, -Math.cos(p.a) * .4 * k, .2 * k); } };
  g.crack(0); return g;
}

// —— crumbs: instanced golden bits ——
export function makeCrumbs(n = 400, size = .006) {
  const geo = new THREE.IcosahedronGeometry(1, 0), m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .6 });
  const im = new THREE.InstancedMesh(geo, m, n); im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false;
  const col = new THREE.Color();
  for (let i = 0; i < n; i++) { col.setRGB(.93 - h2(i, 1, 9) * .12, .7 - h2(i, 2, 9) * .14, .32 - h2(i, 3, 9) * .1).convertSRGBToLinear(); im.setColorAt(i, col); }
  const dummy = new THREE.Object3D();
  im.userData = { n, size, place(i, p, s = 1, rot = 0) { dummy.position.copy(p); dummy.scale.setScalar(size * s * (.6 + h2(i, 4, 9) * .8)); dummy.rotation.set(i * 1.7 + rot, i * 2.3, rot); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); },
    hideAll() { dummy.scale.setScalar(0); dummy.updateMatrix(); for (let i = 0; i < n; i++) im.setMatrixAt(i, dummy.matrix); }, done() { im.instanceMatrix.needsUpdate = true; } };
  im.userData.hideAll(); im.userData.done();
  return im;
}
// a heap of crumbs in a bowl: a low dome with a crumb texture, scaled by the fill level
export function makeHeap(r = .08) {
  const W = 128, c = cvs(W, W), g = c.getContext('2d'), d = g.createImageData(W, W);
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const n = h2(x, y, 31), m = fbm(x / 6, y / 6, 32, 2), i = (y * W + x) * 4; d.data[i] = 220 - n * 50 + m * 20; d.data[i + 1] = 160 - n * 50 + m * 20; d.data[i + 2] = 70 - n * 30; d.data[i + 3] = 255; }
  g.putImageData(d, 0, 0); const t = ctex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3);
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ map: t, roughness: .9, bumpMap: t, bumpScale: 2 }));
  m.castShadow = m.receiveShadow = true; m.scale.y = .3; return m;
}

// —— the blue lunchbox: a base and a lid hinged at the back (lid angle 0 = shut), a handle ——
export function makeLunchbox() {
  const blue = new THREE.MeshStandardMaterial({ color: '#2f7fd8', roughness: .35, metalness: .25 }), dark = new THREE.MeshStandardMaterial({ color: '#1d4f94', roughness: .4, metalness: .2 });
  const g = new THREE.Group(), W = .34, D = .25, Hb = .13;
  const wall = (w, h, d, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), blue); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  wall(W, .012, D, 0, .006, 0); wall(W, Hb, .012, 0, Hb / 2, D / 2 - .006); wall(W, Hb, .012, 0, Hb / 2, -D / 2 + .006); wall(.012, Hb, D, W / 2 - .006, Hb / 2, 0); wall(.012, Hb, D, -W / 2 + .006, Hb / 2, 0);
  const inner = new THREE.Mesh(new THREE.BoxGeometry(W - .03, .004, D - .03), new THREE.MeshStandardMaterial({ color: '#cfe2f6', roughness: .6 })); inner.position.y = .014; g.add(inner);
  const lid = new THREE.Group(); lid.position.set(0, Hb, -D / 2); g.add(lid);
  const top = new THREE.Mesh(new THREE.BoxGeometry(W + .01, .03, D + .01), blue); top.position.set(0, .015, D / 2); top.castShadow = true; lid.add(top);
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(W + .012, .012, .03), dark); stripe.position.set(0, .015, D + .002); lid.add(stripe);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(.05, .009, 8, 20, Math.PI), dark); handle.position.set(0, .03, D / 2); handle.castShadow = true; lid.add(handle);
  const latch = new THREE.Mesh(new THREE.BoxGeometry(.04, .03, .012), new THREE.MeshStandardMaterial({ color: '#ffd84a', roughness: .3, metalness: .5 })); latch.position.set(0, Hb - .01, D / 2 + .008); g.add(latch);
  g.userData = { lid, W, D, Hb, setLid: a => { lid.rotation.x = -a; } };
  return g;
}
// a flat bag as a cheap thin slab with the print (for the stack of twelve)
export function flatSlab() {
  _front = _front || bagCanvas(true); _back = _back || bagCanvas(false); _crinkle = _crinkle || crinkleCanvas();
  const side = new THREE.MeshStandardMaterial({ color: '#b81a12', metalness: .5, roughness: .35 });
  const map = _front.clone(); map.center.set(.5, .5); map.rotation = Math.PI / 2; map.needsUpdate = true;   // the portrait print turned to lie along the slab
  const top = new THREE.MeshStandardMaterial({ map, metalness: .5, roughness: .32, roughnessMap: _crinkle, bumpMap: _crinkle, bumpScale: .6 });
  const m = new THREE.Mesh(new THREE.BoxGeometry(.28, .009, .2), [side, side, top, side, side, side]);
  m.castShadow = m.receiveShadow = true; return m;
}

// —— the red wagon: painted-metal tub, four wheels, a handle pivoting at the front (−x is the front) ——
export function makeWagon() {
  const red = new THREE.MeshStandardMaterial({ color: '#d8342a', roughness: .38, metalness: .35 }), blk = new THREE.MeshStandardMaterial({ color: '#1e1c20', roughness: .7 }), steel = new THREE.MeshStandardMaterial({ color: '#c8ccd2', roughness: .3, metalness: .85 });
  const g = new THREE.Group(), L = .72, Wd = .4, Ht = .16, y0 = .13;
  const add = (m, x, y, z) => { m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  add(new THREE.Mesh(new THREE.BoxGeometry(L, .015, Wd), red), 0, y0, 0);
  for (const s of [-1, 1]) { add(new THREE.Mesh(new THREE.BoxGeometry(L, Ht, .015), red), 0, y0 + Ht / 2, s * Wd / 2); add(new THREE.Mesh(new THREE.BoxGeometry(.015, Ht, Wd), red), s * L / 2, y0 + Ht / 2, 0); }
  for (const s of [-1, 1]) add(new THREE.Mesh(new THREE.BoxGeometry(L + .02, .018, .025), new THREE.MeshStandardMaterial({ color: '#f4f0e6', roughness: .5 })), 0, y0 + Ht, s * (Wd / 2 + .004));
  const wheels = [];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const w = new THREE.Group(); const tyre = new THREE.Mesh(new THREE.TorusGeometry(.075, .028, 10, 24), blk); w.add(tyre); const hub = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, .05, 16), steel); hub.rotation.x = Math.PI / 2; w.add(hub);
    for (let k = 0; k < 4; k++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(.012, .1, .01), steel); sp.rotation.z = k * Math.PI / 4; w.add(sp); }
    w.position.set(sx * L * .36, .1, sz * (Wd / 2 + .03)); w.traverse(o => { if (o.isMesh) o.castShadow = true; }); g.add(w); wheels.push(w); }
  const handle = new THREE.Group(); handle.position.set(-L / 2 - .02, .14, 0); g.add(handle);
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .8, 8), blk); bar.rotation.z = Math.PI / 2; bar.position.x = -.4; bar.castShadow = true; handle.add(bar);
  const grip = new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, .16, 10), blk); grip.rotation.x = Math.PI / 2; grip.position.x = -.8; grip.castShadow = true; handle.add(grip);
  g.userData = { wheels, handle, L, Wd, deckY: y0 + .008, roll(d) { for (const w of wheels) w.rotation.z = d / .1; }, aim(a) { handle.rotation.z = a; } };
  return g;
}
export function makeRollingPin() {
  const woodM = new THREE.MeshStandardMaterial({ color: '#d8b07a', roughness: .6 }), g = new THREE.Group();
  const b = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, .3, 20), woodM); b.rotation.z = Math.PI / 2; b.castShadow = true; g.add(b);
  for (const s of [-1, 1]) { const hd = new THREE.Mesh(new THREE.CylinderGeometry(.012, .014, .09, 12), new THREE.MeshStandardMaterial({ color: '#b8864a', roughness: .6 })); hd.rotation.z = Math.PI / 2; hd.position.x = s * .195; hd.castShadow = true; g.add(hd); }
  return g;
}

// a dinner fork, tines down (−y), the handle's top at the origin's +y end
export function makeFork() {
  const steel = new THREE.MeshStandardMaterial({ color: '#d4d8de', roughness: .25, metalness: .9 }), g = new THREE.Group();
  const h = new THREE.Mesh(new THREE.BoxGeometry(.014, .13, .005), steel); h.position.y = .075; g.add(h);
  const n = new THREE.Mesh(new THREE.BoxGeometry(.026, .02, .004), steel); n.position.y = .0; g.add(n);
  for (let k = 0; k < 4; k++) { const t = new THREE.Mesh(new THREE.BoxGeometry(.0035, .055, .003), steel); t.position.set(-.0105 + k * .007, -.037, 0); g.add(t); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g;
}
