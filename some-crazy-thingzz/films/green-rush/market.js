// market.js — set A of "The Green Rush": a sunny supermarket toothpaste aisle.
// The aisle runs along z (the camera mostly looks toward −z). Hero shelf (toothpaste) on the right, its face at x = +0.72;
// the left shelf (brushes, floss, mouthwash) faces it at x = −0.72. A coral end wall at z = −7.4 with the channel poster;
// a glass shopfront on the far left lets the afternoon sun in. Beige tiles, fluorescent strips, price tags, baskets, boxes.
// Units: metres, floor y = 0.
import * as THREE from 'three';
import { paint, mat, fbm, h2, rbox, cyl, box } from './set.js';
import { clamp } from '/core/lib.js';

const hex = c => { const n = parseInt(c.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const mix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const cvs = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const ctex = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

function tiles() { const W = 512, s = 31; return paint(W, W, (x, y) => { const u = x / W * 4, v = y / W * 4, fu = u % 1, fv = v % 1, n = fbm(x / 40, y / 40, s, 4);
  const grout = fu < .025 || fv < .025; const alt = (Math.floor(u) + Math.floor(v)) % 2;
  let c = grout ? hex('#b8a58a') : mix3(hex('#efe2cb'), hex('#e6d4b6'), alt * .7 + h2(Math.floor(u), Math.floor(v), s) * .3).map(k => k * (.95 + n * .08));
  return { c, r: grout ? .9 : .35 + n * .2, h: grout ? .3 : .55 }; }); }
function plaster(col) { const W = 256, s = 52, c0 = hex(col); return paint(W, W, (x, y) => { const n = fbm(x / 30, y / 30, s, 5, 8); return { c: c0.map(k => k * (.93 + n * .12)), r: .9, h: n }; }); }

// one canvas per box design: stripes and a tooth, no words
function boxCanvas(col, accent, seed) {
  const c = cvs(256, 128), g = c.getContext('2d');
  g.fillStyle = col; g.fillRect(0, 0, 256, 128);
  g.fillStyle = accent; g.beginPath(); g.moveTo(0, 70); g.bezierCurveTo(80, 40 + seed * 10, 170, 100, 256, 60); g.lineTo(256, 128); g.lineTo(0, 128); g.fill();
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(60, 44, 20, 0, 7); g.fill();
  g.fillStyle = accent; g.globalAlpha = .6; g.fillRect(100, 26, 110, 10); g.fillRect(100, 44, 70, 8); g.globalAlpha = 1;
  return c;
}
export const BOXES = [['#f6f4ee', '#2f7fd8'], ['#3d8fe0', '#ffffff'], ['#d8342a', '#ffffff'], ['#f6f4ee', '#2fb84a'], ['#7fd0f0', '#1f5aa8'], ['#ffffff', '#d8342a']];

export function buildMarket(scene) {
  const K = { objs: [] };
  const add = (m, x, y, z, ry = 0) => { m.position.set(x, y, z); m.rotation.y = ry; m.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); scene.add(m); K.objs.push(m); return m; };
  const M = c => new THREE.MeshStandardMaterial({ color: c, roughness: .6 });
  // floor
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(14, 20), mat(tiles(), [7, 10], { bump: .4 })); fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0, -1.5); fl.receiveShadow = true; scene.add(fl); K.objs.push(fl);
  // end wall (coral), side walls far out, a ceiling band with fluorescent strips
  const coral = mat(plaster('#f08a72'), [3, 1.5]);
  const endW = new THREE.Mesh(new THREE.PlaneGeometry(7, 3.4), coral); endW.position.set(0, 1.7, -7.4); endW.receiveShadow = true; scene.add(endW); K.objs.push(endW);
  const backW = new THREE.Mesh(new THREE.PlaneGeometry(7, 3.4), mat(plaster('#f2e6d0'), [3, 1.5])); backW.position.set(0, 1.7, 5.5); backW.rotation.y = Math.PI; scene.add(backW); K.objs.push(backW);
  const rightW = new THREE.Mesh(new THREE.PlaneGeometry(14, 3.4), mat(plaster('#f2e6d0'), [5, 1.5])); rightW.position.set(2.6, 1.7, -1); rightW.rotation.y = -Math.PI / 2; scene.add(rightW); K.objs.push(rightW);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(7, 14), new THREE.MeshStandardMaterial({ color: '#f4ecdc', roughness: .9, side: THREE.DoubleSide })); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 3.2, -1); scene.add(ceil); K.objs.push(ceil);
  const tubeM = new THREE.MeshBasicMaterial({ color: new THREE.Color('#fffdf4').multiplyScalar(1.4) });
  for (let z = 3; z > -7; z -= 1.6) { const f = rbox(.12, .05, 1.3, .02, M('#e8e2d6')); add(f, 0, 3.15, z); const t = new THREE.Mesh(new THREE.BoxGeometry(.08, .02, 1.2), tubeM); t.position.set(0, 3.12, z); scene.add(t); K.objs.push(t); }
  // the glass shopfront far left: mullions, bright glass, a sale decal (shapes only)
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(14, 3.4), new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff1d2').multiplyScalar(1.25) })); glass.position.set(-2.6, 1.7, -1); glass.rotation.y = Math.PI / 2; scene.add(glass); K.objs.push(glass);
  for (let z = 5; z > -7.5; z -= 1.4) add(box(.08, 3.4, .08, M('#3a3a40')), -2.55, 1.7, z);
  // —— shelves ——
  const shelfM = new THREE.MeshStandardMaterial({ color: '#efe6d2', roughness: .45, metalness: .3 });
  const edgeM = new THREE.MeshStandardMaterial({ color: '#2f7fd8', roughness: .5 });
  const boxMats = BOXES.map(([a, b], i) => new THREE.MeshStandardMaterial({ map: ctex(boxCanvas(a, b, i)), roughness: .55 }));
  K.levels = [.12, .52, .92, 1.32, 1.72];
  const boxGeo = new THREE.BoxGeometry(.05, .045, .2); boxGeo.rotateY(Math.PI / 2);   // long side along x… re-oriented per shelf below
  K.bay = []; const INST = { main: BOXES.map(() => []), left: BOXES.map(() => []), bay: BOXES.map(() => []) }; K.left = []; K.hero = { x: .8, y: 1.32, z: -3.0 };
  function shelfUnit(side, z0, z1, seed) {
    const x = side * .95, face = side * .72, n0 = K.objs.length;
    const back = box(.04, 1.95, z0 - z1, M('#e2d8c4')); add(back, side * 1.17, .975, (z0 + z1) / 2);
    for (const y of [0, ...K.levels.slice(1)]) { const s = box(.45, .025, z0 - z1, shelfM); add(s, x, y + .06, (z0 + z1) / 2); const e = box(.02, .045, z0 - z1, edgeM); add(e, face, y + .05, (z0 + z1) / 2); }
    for (const z of [z0, z1]) add(box(.45, 1.95, .03, shelfM), x, .975, z);
    const top = box(.47, .04, z0 - z1, shelfM); add(top, x, 1.95, (z0 + z1) / 2);
    // boxes standing upright, face out
    for (const [li, y] of K.levels.entries()) {
      let z = z0 - .06;
      while (z > z1 + .06) {
        const w = .055, hgt = .2, k = Math.floor(h2(Math.round(z * 100), li, seed) * BOXES.length);
        const inBay = side > 0 && z < -2.45 && z > -3.55 && li === 3;
        for (let d = 0; d < 2; d++) {
          const q = new THREE.Object3D(); q.position.set(face + side * (.045 + d * .085), y + .07 + hgt / 2, z); q.rotation.y = (side > 0 ? -Math.PI / 2 : Math.PI / 2) + (h2(li, Math.round(z * 100), 3) - .5) * .08; q.updateMatrix();
          (inBay ? INST.bay : side < 0 ? INST.left : INST.main)[k].push(q.matrix.clone());
        }
        z -= w + .012;
      }
      // price tags along the shelf edge
      for (let z2 = z0 - .3; z2 > z1; z2 -= .6) { const tg = box(.004, .03, .06, M(h2(li, z2 * 10, 5) > .7 ? '#ffd84a' : '#ffffff')); add(tg, face + side * -.012 + side * .02, y + .045, z2); }
    }
  }
  shelfUnit(1, 3.5, -6.6, 1); const nL = K.objs.length; shelfUnit(-1, 3.5, -6.6, 2); K.left.push(...K.objs.slice(nL));
  const bgeo = new THREE.BoxGeometry(.05, .2, .055);
  for (const which of ['main', 'left', 'bay']) INST[which].forEach((ms, k) => { if (!ms.length) return; const im = new THREE.InstancedMesh(bgeo, boxMats[k], ms.length); ms.forEach((m, i) => im.setMatrixAt(i, m)); im.castShadow = im.receiveShadow = true; scene.add(im); K.objs.push(im); if (which === 'bay') K.bay.push(im); if (which === 'left') K.left.push(im); });
  // toothbrush hooks on the left shelf's top band
  for (let z = 3; z > -6; z -= .35) { const c = ['#ff6a8a', '#2fb84a', '#3d8fe0', '#ffd84a'][Math.floor(h2(Math.round(z * 10), 1, 8) * 4)]; const br = rbox(.02, .2, .03, .008, M(c)); add(br, -.7, 1.84, z); K.left.push(br); }
  // the hero bay: a spotlight lamp above, a dangling LAST ONE! sign, the empty shelf
  K.lastSign = (() => { const c = cvs(256, 128), g = c.getContext('2d'); g.fillStyle = '#ffd84a'; g.fillRect(0, 0, 256, 128); g.strokeStyle = '#d8231a'; g.lineWidth = 10; g.strokeRect(6, 6, 244, 116); g.fillStyle = '#d8231a'; g.font = '800 60px Baloo2'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('LAST ONE!', 128, 68);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(.2, .1), new THREE.MeshStandardMaterial({ map: ctex(c), roughness: .6, side: THREE.DoubleSide })); m.castShadow = true;
    const grp = new THREE.Group(); m.position.y = -.07; grp.add(m); const str = box(.002, .04, .002, M('#555')); str.position.y = -.0; grp.add(str); grp.position.set(.712, K.hero.y + .115, K.hero.z); grp.rotation.y = -Math.PI / 2; scene.add(grp); return grp; })();
  K.lastSign.visible = false;
  // shelf lamp: a strip above the hero spot that flickers on (emissive)
  K.spotM = new THREE.MeshBasicMaterial({ color: '#fff8dc' });
  const lamp = new THREE.Mesh(new THREE.BoxGeometry(.05, .02, .5), K.spotM); lamp.position.set(.82, K.hero.y + .37, K.hero.z); scene.add(lamp); K.objs.push(lamp);
  K.spot = new THREE.PointLight('#fffaf0', 0, 1.0, 2); K.spot.position.set(.7, K.hero.y + .3, K.hero.z); scene.add(K.spot);
  // the poster on the end wall: the channel logo (a toothbrush, smiling tooth, the wordmark)
  { const c = cvs(512, 720), g = c.getContext('2d'); g.fillStyle = '#fff6e6'; g.fillRect(0, 0, 512, 720); g.fillStyle = '#2f7fd8'; g.fillRect(0, 0, 512, 90); g.fillRect(0, 630, 512, 90);
    g.fillStyle = '#ffffff'; g.font = '800 54px Baloo2'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SOME CRAZY', 256, 48); g.fillText('THINGZZ', 256, 674);
    g.save(); g.translate(256, 360); g.fillStyle = '#ffffff'; g.strokeStyle = '#1c1418'; g.lineWidth = 12; g.beginPath(); g.moveTo(-110, -90); g.quadraticCurveTo(0, -170, 110, -90); g.quadraticCurveTo(140, 40, 70, 160); g.lineTo(35, 60); g.lineTo(-35, 60); g.lineTo(-70, 160); g.quadraticCurveTo(-140, 40, -110, -90); g.fill(); g.stroke();
    g.fillStyle = '#1c1418'; g.beginPath(); g.arc(-40, -40, 14, 0, 7); g.arc(40, -40, 14, 0, 7); g.fill(); g.lineWidth = 10; g.beginPath(); g.arc(0, 0, 40, .3, Math.PI - .3); g.stroke(); g.restore();
    const p = new THREE.Mesh(new THREE.PlaneGeometry(.9, 1.27), new THREE.MeshStandardMaterial({ map: ctex(c), roughness: .7 })); p.position.set(.2, 2.2, -7.38); scene.add(p); K.objs.push(p);
    const fr = rbox(.96, 1.33, .03, .01, M('#2f2a30')); add(fr, .2, 2.2, -7.4); }
  // —— dressing: carts, baskets, boxes, a display stack, a mop sign ——
  const baskM = new THREE.MeshStandardMaterial({ color: '#d8342a', roughness: .5 });
  K.baskets = [[-.5, 2.6], [-.3, -5.8], [.45, 1.9]].map(([x, z], i) => { const b = new THREE.Group(); const body = rbox(.42, .22, .3, .03, baskM); body.position.y = .11; b.add(body); const h = rbox(.36, .02, .02, .01, M('#2a2a2e')); h.position.y = .3; b.add(h); add(b, x, 0, z, h2(i, 3, 1) - .5); return b; });
  K.cartons = [[-.45, -6.4, .4], [.35, -6.6, .45], [-.2, 3.6, .35]].map(([x, z, s], i) => add(rbox(s, s * .8, s * .9, .01, M('#c99a5e')), x, s * .4, z, h2(i, 9, 2)));
  // a pyramid display of tube boxes at the end of the aisle
  for (let r = 0; r < 4; r++) for (let i = 0; i <= 3 - r; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(.24, .1, .1), boxMats[(r + i) % boxMats.length]); b.castShadow = true; b.position.set(-.4 + i * .25 + r * .125, .05 + r * .1, -6.0); scene.add(b); K.objs.push(b); }
  const wet = (() => { const c = cvs(128, 256), g = c.getContext('2d'); g.fillStyle = '#ffd23a'; g.fillRect(0, 0, 128, 256); g.fillStyle = '#1c1418'; g.beginPath(); g.moveTo(64, 40); g.lineTo(110, 130); g.lineTo(18, 130); g.fill(); g.fillStyle = '#ffd23a'; g.font = '800 70px Baloo2'; g.textAlign = 'center'; g.fillText('!', 64, 122); return c; })();
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(.3, .6), new THREE.MeshStandardMaterial({ map: ctex(wet), side: THREE.DoubleSide })); sign.position.set(-.45, .3, -4.6); sign.rotation.set(-.15, .5, 0); sign.castShadow = true; scene.add(sign); K.objs.push(sign);
  // floating dust in the sunbeams
  const NM = 140, mp = new Float32Array(NM * 3); K.moteBase = []; for (let i = 0; i < NM; i++) { const b = [-.6 + h2(i, 1, 4) * 1.2, .4 + h2(i, 2, 4) * 2.2, 2.5 - h2(i, 3, 4) * 8]; K.moteBase.push(b); mp.set(b, i * 3); }
  const mg = new THREE.BufferGeometry(); mg.setAttribute('position', new THREE.BufferAttribute(mp, 3));
  K.motes = new THREE.Points(mg, new THREE.PointsMaterial({ color: '#fff4d8', size: .012, transparent: true, opacity: .7, depthWrite: false })); scene.add(K.motes); K.objs.push(K.motes);
  K.updateMotes = t => { const a = K.motes.geometry.attributes.position; for (let i = 0; i < NM; i++) { const b = K.moteBase[i]; a.setXYZ(i, b[0] + Math.sin(t * .3 + i) * .05, b[1] + Math.sin(t * .2 + i * 2) * .05, b[2] + Math.cos(t * .25 + i * 1.3) * .05); } a.needsUpdate = true; };
  K.leftOn = true; K.setLeft = on => { K.leftOn = on; for (const o of K.left) o.visible = on && K.objs[0].visible; };
  K.setVisible = v => { for (const o of K.objs) o.visible = v; for (const b of K.bay) if (v) b.visible = K.bayFull; K.spot.visible = v; };
  K.bayFull = true;
  K.setBay = full => { K.bayFull = full; for (const b of K.bay) b.visible = full; };
  return K;
}
