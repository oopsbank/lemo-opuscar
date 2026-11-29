// yard.js — the one set of "Air Pillow": a backyard birthday party in low gold afternoon sun (from front-left; long shadows toward the back).
// Real scale (metres, y up, the camera mostly looks toward −z). Painted wood and metal with wear, a green lawn, a stone path, never toy plastic.
// Layout (top view): house + porch back-right (deck top y .48, 3 steps down toward +z at x ≈ 3), picket fence across the back (z −7.5), the big tree
// back-left with a tyre swing, the picnic table centre (z −2.2), the yellow metal slide left (chute running toward +z), the BBQ right, the DJ table by the porch.
import * as THREE from 'three';
import { paint, mat, fbm, h2, rbox, cyl, box, paintedMetal, wood, grass, foliage } from './set.js';
import { clamp, lerp } from '/core/lib.js';

const hex = c => { const n = parseInt(c.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const mix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const cvs = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const ctex = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

function stoneTex() { const W = 256, s = 51; return paint(W, W, (x, y) => { const u = x / W, v = y / W, n = fbm(u * 6, v * 6, s, 4, 6), f = h2(x, y, s);
  let c = mix3(hex('#9c958a'), hex('#c4bcae'), clamp(n * 1.3 - .1)).map(k => k * (.9 + f * .12)); const e = Math.min(u, 1 - u, v, 1 - v); if (e < .05) c = c.map(k => k * (.75 + e * 5));
  return { c, r: .85, h: n * .8 + (e < .05 ? -.2 : 0) }; }); }
function gingham() { const c = cvs(256, 256), g = c.getContext('2d'); g.fillStyle = '#fff6f8'; g.fillRect(0, 0, 256, 256);
  g.fillStyle = 'rgba(240,110,150,.55)'; for (let i = 0; i < 8; i++) { g.fillRect(i * 32, 0, 16, 256); g.fillRect(0, i * 32, 256, 16); }
  const t = ctex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
function siding() { return wood({ paint: '#f1dfb2', planks: 10, wear: .02, cols: ['#8a7a62', '#9a8a70', '#a89a7e', '#b4a68a'], seed: 61 }); }   // butter-cream clapboard: the blue, plum and lime clothes read against it

export function buildYard(scene) {
  const Y = { objs: [] };
  const M = (c, r = .6, met = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: met });
  const add = (m, x, y, z, ry = 0, par = scene) => { m.position.set(x, y, z); m.rotation.y = ry; m.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); par.add(m); Y.objs.push(m); return m; };
  const V = (x, y, z) => new THREE.Vector3(x, y, z);

  // —— lawn, a far hedge, distant trees ——
  const lawn = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), mat(grass({ a: '#5c8a33', b: '#97bb4e', d: '#3b6524', w: 512 }), [40, 40], { bump: .5 }));
  lawn.rotation.x = -Math.PI / 2; lawn.position.set(0, 0, -6); lawn.receiveShadow = true; scene.add(lawn);
  const leaf = mat(foliage({ a: '#2d5a26', b: '#79a446', seed: 9 }), [2, 2], { bump: .8 }), leafFar = mat(foliage({ a: '#3d6a3a', b: '#8aa85a', seed: 13 }), [2, 2]);
  for (let i = 0; i < 26; i++) { const r = 1.4 + h2(i, 1, 3) * 1.6, b = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 2), leafFar); b.position.set(-16 + i * 1.4, r * .7 + h2(i, 2, 3) * 1.2, -11 - h2(i, 3, 3) * 3); b.scale.y = .8; scene.add(b); Y.objs.push(b); }

  // —— picket fence across the back (white paint, peeling), instanced ——
  const picketM = mat(wood({ paint: '#f4f0e6', planks: 1, wear: .08, seed: 63 }), [1, 1], { bump: .3 });
  const pg = new THREE.BufferGeometry().copy(new THREE.BoxGeometry(.085, .95, .022)); { const p = pg.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > .4) p.setY(i, .475 + (Math.abs(p.getX(i)) < .01 ? .05 : -.02)); pg.computeVertexNormals(); }
  const xs = []; for (let x = -10; x < 1.4; x += .15) xs.push(x);
  const pickets = new THREE.InstancedMesh(pg, picketM, xs.length); xs.forEach((x, i) => pickets.setMatrixAt(i, new THREE.Matrix4().makeTranslation(x, .5 + h2(i, 4, 5) * .02, -7.5)));
  pickets.castShadow = pickets.receiveShadow = true; scene.add(pickets); Y.objs.push(pickets);
  for (const y of [.25, .78]) add(box(11.6, .07, .03, picketM), -4.3, y, -7.53);

  // —— house wall + porch (deck .48 high, three steps toward +z at x ≈ 3) ——
  const sid = mat(siding(), [3, 2], { bump: .4 });
  add(box(8, 3.4, .2, sid), 5.2, 1.7, -7.3);
  { const roofM = mat(paintedMetal('#6a4a46', { chips: .02, seed: 83 }), [4, 1], { bump: .4 }), sh = new THREE.Shape(); sh.moveTo(-1.6, 0); sh.lineTo(1.6, 0); sh.lineTo(0, 1.25); sh.closePath();   // a gable roof over the house
    const rg = new THREE.ExtrudeGeometry(sh, { depth: 8.6, bevelEnabled: false }); rg.translate(0, 0, -4.3); const roof = new THREE.Mesh(rg, roofM); roof.rotation.y = Math.PI / 2; add(roof, 5.2, 3.4, -8.6);
    add(box(8.7, .12, .16, M('#f6f2e8', .5)), 5.2, 3.42, -7.18);   // the fascia board
    add(box(8, 3.4, 2.6, sid), 5.2, 1.7, -8.7); }
  add(rbox(.95, 2.05, .08, .02, M('#3f8a86', .5)), 3.0, 1.5, -7.17);   // the back door (teal)
  add(rbox(.07, .07, .07, .01, M('#e0c060', .3, .8)), 3.36, 1.45, -7.12);
  { const w = rbox(1.1, .9, .06, .02, M('#f6f2e8', .5)); add(w, 5.0, 1.9, -7.17); add(box(.96, .76, .02, M('#9fc6e0', .15, .1)), 5.0, 1.9, -7.13); }
  const deckM = mat(wood({ planks: 8, cols: ['#6a4a30', '#8a6440', '#a07448', '#b4875a'], seed: 65 }), [2, 1], { bump: .5 });
  add(box(4.6, .48, 2.3, deckM), 4.0, .24, -6.15);
  for (const [hh, z] of [[.32, -4.85], [.16, -4.55]]) add(box(1.3, hh, .3, deckM), 3.0, hh / 2, z);   // two treads below the deck edge: three steps down (.48 → .32 → .16 → 0) toward +z
  for (const x of [1.85, 6.2]) add(box(.12, 1.3, .12, picketM), x, 1.13, -5.05);
  Y.porchTop = .48; Y.stepX = 3.0; Y.stepZ = [-5.0, -4.7, -4.4];   // edge of each tread (deck edge, then two treads)
  // Gus's snack table on the porch (left of the door) with a crate of puffed bags behind it
  Y.snackTable = V(3.9, .48 + .74, -5.75);
  { const st = wood({ planks: 3, cols: ['#8a6440', '#a07448', '#b4875a', '#c09464'], seed: 69 }), m = mat(st, [1, 1], { bump: .4 });
    add(rbox(.9, .04, .55, .01, m), 3.9, .48 + .72, -5.75); for (const sx of [-.4, .4]) for (const sz of [-.22, .22]) add(box(.04, .7, .04, m), 3.9 + sx, .48 + .35, -5.75 + sz);
    add(rbox(.5, .3, .36, .015, mat(wood({ planks: 4, cols: ['#9a7a50', '#b08c5c', '#c49e6a', '#d0ac78'], seed: 71 }), [1, 1], { bump: .5 })), 4.75, .48 + .15, -6.25); }

  // —— stone path from the steps to the table ——
  const paverM = mat(stoneTex(), [1, 1], { bump: .6 });
  Y.pavers = [[2.95, -4.0], [2.75, -3.5], [2.5, -3.0], [2.2, -2.55], [1.9, -2.1], [1.6, -1.65], [1.25, -1.2], [.85, -.8]];
  Y.pavers.forEach(([x, z], i) => { const p = rbox(.48, .05, .36, .02, paverM); add(p, x, .02, z, h2(i, 7, 7) * .6 - .3); });

  // —— the big tree with a tyre swing (back-left) ——
  const bark = mat(paint(256, 256, (x, y) => { const n = fbm(x / 12, y / 50, 71, 4, 0); return { c: mix3(hex('#4a3424'), hex('#7a5a3e'), n).map(k => k * (.85 + h2(x, y, 7) * .2)), r: .9, h: n }; }), [1, 2], { bump: 1.2 });
  add(cyl(.22, .34, 3.4, bark, 18), -3.6, 1.7, -5.8);
  const br = cyl(.07, .13, 1.9, bark, 12); br.rotation.z = Math.PI / 2 + .12; add(br, -2.75, 2.75, -5.8);
  for (const [x, y, z, r] of [[-3.6, 4.2, -5.9, 1.5], [-2.6, 3.7, -5.6, 1.1], [-4.6, 3.8, -5.7, 1.2], [-3.3, 3.4, -4.9, 1.0], [-3.9, 4.9, -6.2, 1.1], [-2.3, 4.4, -6.3, .9]]) {
    const b = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 2), leaf); const p = b.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const v = V(p.getX(i), p.getY(i), p.getZ(i)), k = 1 + (fbm(v.x * 1.5 + 9, v.y * 1.5 + v.z, 77, 3) - .5) * .35; p.setXYZ(i, v.x * k, v.y * k * .85, v.z * k); } b.geometry.computeVertexNormals();
    add(b, x, y, z); }
  Y.swing = new THREE.Group(); { const tyre = new THREE.Mesh(new THREE.TorusGeometry(.3, .1, 12, 28), M('#262224', .85)); tyre.position.y = -1.95; Y.swing.add(tyre);
    for (const s of [-1, 1]) { const r = cyl(.012, .012, 1.7, M('#c8b48a', .9), 6); r.position.set(s * .22, -1.0, 0); Y.swing.add(r); } }
  add(Y.swing, -2.05, 2.72, -5.8);

  // —— bunting from the branch to the porch post, sagging ——
  { const a = V(-2.2, 2.6, -5.75), b = V(1.85, 2.0, -5.05), n = 22, cols = ['#e8432e', '#ffcc2a', '#2bb5a8', '#7d5aa8', '#ff8ac0'], pts = [];
    for (let i = 0; i <= 40; i++) { const t = i / 40; pts.push(a.clone().lerp(b, t).add(V(0, -Math.sin(Math.PI * t) * .35, 0))); }
    const line = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, .006, 4), M('#f6f2e8', .8)); scene.add(line); Y.objs.push(line); Y.bunting = [line];
    for (let i = 1; i < n; i++) { const t = i / n, p = a.clone().lerp(b, t).add(V(0, -Math.sin(Math.PI * t) * .35, 0)), g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute([-.07, 0, 0, .07, 0, 0, 0, -.16, 0], 3)); g.computeVertexNormals();
      const f = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: cols[i % cols.length], roughness: .7, side: THREE.DoubleSide })); f.position.copy(p); f.rotation.y = -.17; f.castShadow = true; scene.add(f); Y.objs.push(f); Y.bunting.push(f); } }

  // —— picnic table with a gingham cloth, benches ——
  const tw = mat(wood({ planks: 5, cols: ['#7a5a3a', '#94704a', '#a8845a', '#b8946a'], seed: 67 }), [1, 1], { bump: .5 });
  Y.table = V(0, .76, -2.2);
  const cloth = new THREE.Mesh(new THREE.BoxGeometry(1.96, .012, 1.0), new THREE.MeshStandardMaterial({ map: (() => { const t = gingham(); t.repeat.set(4, 2); return t; })(), roughness: .85 }));
  add(cloth, 0, .757, -2.2);
  for (const s of [-1, 1]) { const d = new THREE.Mesh(new THREE.PlaneGeometry(1.96, .22), new THREE.MeshStandardMaterial({ map: (() => { const t = gingham(); t.repeat.set(4, .45); return t; })(), roughness: .85, side: THREE.DoubleSide })); add(d, 0, .65, -2.2 + s * .5); }
  add(box(1.9, .05, .9, tw), 0, .725, -2.2);
  for (const sx of [-.75, .75]) for (const sz of [-.3, .3]) add(box(.07, .7, .07, tw), sx, .35, -2.2 + sz);
  for (const s of [-1, 1]) { add(box(1.8, .05, .26, tw), 0, .44, -2.2 + s * .66); for (const sx of [-.75, .75]) add(box(.06, .42, .06, tw), sx, .21, -2.2 + s * .66); }

  // —— the cake (candles), bowls and cups on the table ——
  Y.cake = new THREE.Group(); { const sp = M('#f8e8f0', .55), icing = M('#ff8ac0', .45);
    const c1 = cyl(.16, .16, .13, sp, 32); c1.position.y = .065; Y.cake.add(c1); const c2 = cyl(.165, .165, .025, icing, 32); c2.position.y = .135; Y.cake.add(c2);
    for (let i = 0; i < 12; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(.018, 10, 8), icing); const a = i / 12 * Math.PI * 2; d.position.set(Math.cos(a) * .15, .13, Math.sin(a) * .15); Y.cake.add(d); }
    Y.flames = []; for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, cdl = cyl(.006, .006, .07, M(['#2bb5a8', '#ffcc2a', '#7d5aa8'][i % 3], .5), 8); cdl.position.set(Math.cos(a) * .09, .18, Math.sin(a) * .09); Y.cake.add(cdl);
      const fl = new THREE.Mesh(new THREE.SphereGeometry(.011, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffb030', toneMapped: false })); fl.scale.y = 1.7; fl.position.set(cdl.position.x, .23, cdl.position.z); Y.cake.add(fl); Y.flames.push(fl); } }
  add(Y.cake, -.35, .763, -2.3);
  Y.bowlCols = ['#2bb5a8', '#ffcc2a', '#ff8ac0', '#7d5aa8', '#ff8a2a'];
  for (const [x, z, i] of [[-.62, -2.05, 0], [-.15, -2.52, 3]]) add(bowlMesh(Y.bowlCols[i], .085), x, .763, z);
  for (const [x, z, c] of [[-.75, -2.45, '#ffcc2a'], [-.85, -2.05, '#2bb5a8'], [-.05, -2.48, '#ff8ac0']]) add(cyl(.032, .026, .1, M(c, .5), 16), x, .813, z);

  // —— balloons tied at the table's back-left corner ——
  Y.balloons = new THREE.Group(); { const cols = ['#e8231a', '#ffcc2a', '#2bb5a8', '#e8231a', '#ffcc2a'], base = V(0, 0, 0);
    [[0, 1.05, 0], [.17, .98, .05], [-.16, .96, -.04], [.06, .86, -.14], [-.06, 1.2, .06]].forEach(([x, y, z], i) => {
      const b = new THREE.Mesh(new THREE.SphereGeometry(.11, 24, 16), new THREE.MeshStandardMaterial({ color: cols[i], roughness: .25, metalness: .05 })); b.scale.y = 1.18; b.position.set(x, y, z); Y.balloons.add(b);
      const s = new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(base, V(x, y - .13, z)), 2, .002, 4), M('#f6f2e8', .8)); Y.balloons.add(s); }); }
  add(Y.balloons, -.95, .76, -2.62);

  // —— the yellow metal slide (left): ladder at the back, platform 1.45 high, chute toward +z, a stone slab at the bottom ——
  //    (yellow, not red: the red chip bags have to stand out on it in the test and the race)
  const red = mat(paintedMetal('#f2b51e', { chips: .04, seed: 81, grime0: .85 }), [1, 2], { metal: .35, bump: .4 }), steel = M('#c8ccd2', .35, .8);
  Y.slide = { x: -2.6, top: V(-2.6, 1.45, -2.05), bot: V(-2.6, .34, .05), w: .56 };
  { const g = new THREE.Group(), L = Y.slide.top.distanceTo(Y.slide.bot), ang = Math.atan2(Y.slide.top.y - Y.slide.bot.y, Y.slide.bot.z - Y.slide.top.z);
    const ch = box(.56, .025, L, red); ch.position.set(0, 0, 0); g.add(ch); for (const s of [-1, 1]) { const w = box(.035, .12, L, red); w.position.set(s * .3, .05, 0); g.add(w); }
    g.position.copy(Y.slide.top.clone().lerp(Y.slide.bot, .5)); g.rotation.x = ang; scene.add(g); g.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } }); Y.objs.push(g); Y.chute = g;
    const run = box(.56, .025, .45, red); add(run, -2.6, .33, .27); for (const s of [-1, 1]) add(box(.035, .12, .45, red), -2.6 + s * .3, .38, .27);
    add(box(.6, .04, .4, red), -2.6, 1.45, -2.25);
    for (const s of [-1, 1]) { add(cyl(.025, .025, 1.95, steel, 10), -2.6 + s * .3, .97, -2.45); add(cyl(.025, .025, 1.5, steel, 10), -2.6 + s * .3, .72, -2.05); add(cyl(.02, .02, .4, steel, 8), -2.6 + s * .3, .33, .48 + .0); }
    for (let k = 0; k < 6; k++) { const r = cyl(.018, .018, .6, steel, 8); r.rotation.z = Math.PI / 2; add(r, -2.6, .22 + k * .24, -2.45); }
    for (const s of [-1, 1]) { const h = cyl(.018, .018, .5, steel, 8); h.rotation.x = .9; add(h, -2.6 + s * .3, 1.72, -2.2); } }
  Y.slab = add(rbox(.9, .06, .7, .02, paverM), -2.6, .03, .95);

  // —— BBQ (right): a kettle grill with smoke ——
  { const blk = M('#262326', .4, .5), g = new THREE.Group();
    const bowl = new THREE.Mesh(new THREE.SphereGeometry(.3, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), blk); bowl.position.y = .82; g.add(bowl);
    const grate = cyl(.29, .29, .01, M('#8a8a8a', .4, .7), 24); grate.position.y = .82; g.add(grate);
    for (const [x, z] of [[.1, -.08], [-.08, .05], [.02, .1]]) { const pt = rbox(.14, .025, .07, .01, M('#9a4a2a', .6)); pt.position.set(x, .84, z); g.add(pt); }
    for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2, l = cyl(.015, .015, .62, blk, 8); l.position.set(Math.cos(a) * .2, .32, Math.sin(a) * .2); l.rotation.set(Math.sin(a) * .25, 0, -Math.cos(a) * .25); g.add(l); }
    add(g, 1.8, 0, -2.75); Y.grill = g; }
  Y.smoke = []; { const c = cvs(64, 64), x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
    const t = ctex(c); for (let i = 0; i < 8; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, color: '#ece6dc', transparent: true, opacity: .4, depthWrite: false })); scene.add(s); Y.smoke.push({ s, ph: i / 8 }); } }
  Y.updateSmoke = t => { for (const p of Y.smoke) { const k = (t * .3 + p.ph) % 1; p.s.position.set(1.8 + Math.sin(t * .8 + p.ph * 9) * .1 + k * .25, .95 + k * 1.6, -2.75 - k * .3); const sz = .2 + k * .7; p.s.scale.set(sz, sz, 1); p.s.material.opacity = .4 * Math.sin(Math.PI * k); } };

  // —— DJ table + speaker by the porch ——
  { const blk = M('#2a2a2e', .5), t = new THREE.Group();
    const top = rbox(.9, .06, .5, .02, M('#3a3a40', .5)); top.position.y = .8; t.add(top); for (const s of [-1, 1]) { const l = box(.05, .78, .45, blk); l.position.set(s * .4, .39, 0); t.add(l); }
    for (const s of [-1, 1]) { const tt = cyl(.13, .13, .03, M('#1c1c20', .3, .3), 24); tt.position.set(s * .2, .845, 0); t.add(tt); const lab = cyl(.04, .04, .032, M(s < 0 ? '#ff4fa3' : '#2bb5a8', .4), 16); lab.position.set(s * .2, .848, 0); t.add(lab); }
    add(t, 2.3, 0, -3.5, -.4);
    const sp = new THREE.Group(), cab = rbox(.42, .7, .36, .02, blk); cab.position.y = .35; sp.add(cab);
    for (const [y, r] of [[.5, .12], [.22, .08]]) { const c = cyl(r, r, .02, M('#4a4a52', .4, .3), 24); c.rotation.x = Math.PI / 2; c.position.set(0, y, .18); sp.add(c); }
    add(sp, 2.95, 0, -3.3, -.5); Y.speaker = sp; }

  // —— garden hose coil + a sprinkler on the lawn by the path ——
  { const hoseM = M('#3aa04a', .55); const coil = new THREE.Mesh(new THREE.TorusGeometry(.22, .025, 8, 32), hoseM); coil.rotation.x = Math.PI / 2; add(coil, .9, .03, -4.5);
    const pts = []; for (let i = 0; i <= 20; i++) { const t = i / 20; pts.push(V(1.1 + t * .15, .03, -4.4 + t * .8 + Math.sin(t * 6) * .08)); }
    add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, .022, 6), hoseM), 0, 0, 0);
    Y.sprinkler = V(1.25, .1, -3.6); add(cyl(.05, .07, .08, M('#e8432e', .4), 16), 1.25, .04, -3.6); }
  Y.drops = []; { const dm = new THREE.MeshBasicMaterial({ color: '#d8f0ff', transparent: true, opacity: .75 }); for (let i = 0; i < 40; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(.012, 6, 4), dm); scene.add(d); Y.drops.push({ d, ph: h2(i, 1, 91), a: h2(i, 2, 91) * Math.PI * 2 }); } }
  Y.updateDrops = t => { for (const p of Y.drops) { const k = (t * .9 + p.ph) % 1, sp = 1.4; p.d.position.set(Y.sprinkler.x + Math.cos(p.a + t * .5) * k * .9, Y.sprinkler.y + sp * k - 2.2 * k * k, Y.sprinkler.z + Math.sin(p.a + t * .5) * k * .9); p.d.visible = p.d.position.y > .02; } };

  // —— the channel logo on a balloon banner over the porch door ——
  { const c = cvs(512, 160), g = c.getContext('2d'); g.fillStyle = '#d8342a'; g.beginPath(); g.roundRect(4, 4, 504, 152, 40); g.fill(); g.fillStyle = '#ffffff'; g.font = '800 58px Baloo2'; const fs = Math.min(58, 58 * 452 / g.measureText('SOME CRAZY THINGZZ').width); g.font = `800 ${fs.toFixed(1)}px Baloo2`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SOME CRAZY THINGZZ', 256, 84);   // fitted: the whole name, never truncated
    const b = new THREE.Mesh(new THREE.PlaneGeometry(1.4, .44), new THREE.MeshStandardMaterial({ map: ctex(c), roughness: .6 })); add(b, 3.85, 2.78, -7.15); Y.banner = b; }

  Y.setVisible = v => { for (const o of Y.objs) o.visible = v; };
  return Y;
}

// a bowl (lathe), coloured glaze; r = rim radius
export function bowlMesh(col, r = .09) {
  const pts = []; for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push(new THREE.Vector2(Math.max(.002, r * Math.sin(t * Math.PI / 2) * (.45 + .55 * t)), r * .62 * (1 - Math.cos(t * Math.PI / 2)))); }
  for (let i = 12; i >= 0; i--) { const t = i / 12; pts.push(new THREE.Vector2(Math.max(.001, r * .9 * Math.sin(t * Math.PI / 2) * (.45 + .55 * t)), r * .62 * (1 - Math.cos(t * Math.PI / 2)) + .006)); }
  const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 40), new THREE.MeshStandardMaterial({ color: col, roughness: .35, side: THREE.DoubleSide })); m.castShadow = m.receiveShadow = true; return m;
}
