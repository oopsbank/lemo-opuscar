// factory.js — set B of "The Green Rush": a sunny toothpaste factory, built around the world point (OX, 0, 0).
// A cherry-red machine with rivets and yellow/black hazard trim; a conveyor (along x, top at y = BY) carrying empty tubes upright
// (cap down, the open tail up); a filling nozzle; the MACHINE'S EYE station (a lens with a cartoon eye) with a clamp and a blade;
// a tray of finished tubes; cream brick wall with the TOOTHPASTE FACTORY sign; skylight beams through steam; a red alarm beacon;
// a big green START button on a console; a hazard-striped railing in front for the visitors.
import * as THREE from 'three';
import { paint, mat, fbm, h2, rbox, cyl, box, paintedMetal } from './set.js';
import { makeTube, makeEyeTexture } from './props.js';
import { clamp, lerp, ss, ei, eo } from '/core/lib.js';

export const OX = 30;
const hex = c => { const n = parseInt(c.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const mix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const cvs = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const ctex = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

function bricks() { const W = 512, s = 41; return paint(W, W, (x, y) => { const v = y / W * 8, row = Math.floor(v), u = x / W * 4 + (row % 2) * .5, fu = u % 1, fv = v % 1, n = fbm(x / 20, y / 20, s, 4);
  const mortar = fu < .04 || fv < .08; let c = mortar ? hex('#d8cbb2') : mix3(hex('#f2e2c4'), hex('#e6cfa6'), h2(Math.floor(u), row, s)).map(k => k * (.92 + n * .12));
  return { c, r: .9, h: mortar ? .2 : .6 + n * .2 }; }); }
function concrete() { const W = 512, s = 43; return paint(W, W, (x, y) => { const n = fbm(x / 30, y / 30, s, 5), f = h2(x, y, s); let c = hex('#b9b2a6').map(k => k * (.88 + n * .2 + f * .03));
  const u = x / W; if (Math.abs(u - .5) < .03) c = mix3(c, hex('#ffcc2a'), .9);   // a yellow walkway line
  return { c, r: .85, h: n }; }); }
function hazardTex() { const c = cvs(256, 64), g = c.getContext('2d'); g.fillStyle = '#ffcc2a'; g.fillRect(0, 0, 256, 64); g.fillStyle = '#1c1418'; for (let x = -64; x < 256; x += 48) { g.beginPath(); g.moveTo(x, 64); g.lineTo(x + 24, 64); g.lineTo(x + 88, 0); g.lineTo(x + 64, 0); g.fill(); } const t = ctex(c); t.wrapS = THREE.RepeatWrapping; return t; }

export function buildFactory(scene) {
  const F = { objs: [], OX };
  const root = new THREE.Group(); root.position.set(OX, 0, 0); scene.add(root); F.root = root;
  const add = (m, x, y, z, ry = 0, par = root) => { m.position.set(x, y, z); m.rotation.y = ry; m.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); par.add(m); return m; };
  const M = (c, r = .6, met = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: met });
  const W = (x, y, z) => new THREE.Vector3(OX + x, y, z);
  F.W = W;
  // floor, walls
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(12, 10), mat(concrete(), [3, 2.5], { bump: .5 })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; root.add(fl);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(12, 5), mat(bricks(), [5, 2.2], { bump: .6 })); wall.position.set(0, 2.5, -2.6); wall.receiveShadow = true; root.add(wall);
  const lw = new THREE.Mesh(new THREE.PlaneGeometry(10, 5), mat(bricks(), [4, 2.2], { bump: .6 })); lw.position.set(-4.2, 2.5, 1); lw.rotation.y = Math.PI / 2; root.add(lw);
  const rw = lw.clone(); rw.position.x = 4.2; rw.rotation.y = -Math.PI / 2; root.add(rw);
  // the sign
  { const c = cvs(1024, 440), g = c.getContext('2d'); g.fillStyle = '#2f7fd8'; g.fillRect(0, 0, 1024, 440); g.strokeStyle = '#ffffff'; g.lineWidth = 14; g.strokeRect(16, 16, 992, 408);
    g.fillStyle = '#ffffff'; g.font = '800 150px Baloo2'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('TOOTHPASTE', 512, 140); g.fillText('FACTORY', 512, 310);
    const s = new THREE.Mesh(new THREE.PlaneGeometry(1.5, .64), new THREE.MeshStandardMaterial({ map: ctex(c), roughness: .5 })); s.position.set(-.45, 2.95, -2.57); root.add(s); F.signW = W(-.45, 2.95, -2.57); }   // y 2.95: above the hopper and tank, readable in the factory wide
  // the channel logo plate on the wall (small)
  { const c = cvs(256, 256), g = c.getContext('2d'); g.fillStyle = '#d8342a'; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '800 46px Baloo2'; g.textAlign = 'center'; g.fillText('SOME', 128, 92); g.fillText('CRAZY', 128, 142); g.fillText('THINGZZ', 128, 192);
    const s = new THREE.Mesh(new THREE.CircleGeometry(.28, 40), new THREE.MeshStandardMaterial({ map: ctex(c), roughness: .5 })); s.position.set(2.3, 2.1, -2.56); root.add(s); }
  // pipes along the wall, gauges, a clock
  const steel = M('#c8ccd2', .3, .8), copper = M('#c97a44', .35, .7);
  for (const [y, m, r] of [[3.6, steel, .07], [3.35, copper, .045], [1.5, steel, .05]]) { const p = cyl(r, r, 11, m, 16); p.rotation.z = Math.PI / 2; add(p, 0, y, -2.45); }
  for (const x of [-3, -1.6, 1.2, 3.1]) { const p = cyl(.05, .05, 2.2, steel, 12); add(p, x, 2.5, -2.4); }
  for (const x of [-2.4, 3.4]) { const g = cyl(.12, .12, .05, M('#f4f2ec', .4), 24); g.rotation.x = Math.PI / 2; add(g, x, 1.7, -2.38); }
  // windows high in the back wall (bright), skylight beams
  for (const x of [-3, -1, 1, 3]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(1.2, .7), new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff2d2').multiplyScalar(1.3) })); w.position.set(x, 4.2, -2.56); root.add(w); }
  const beamM = new THREE.MeshBasicMaterial({ color: '#fff0c8', transparent: true, opacity: .09, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  F.beams = [];
  for (const [x, z] of [[-1.6, -.8], [.6, -1.2], [2.2, -.4]]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(.25, .6, 5, 16, 1, true), beamM); b.position.set(x + .9, 2.4, z + .6); b.rotation.z = -.35; b.rotation.x = .2; b.renderOrder = 4; root.add(b); F.beams.push(b); }
  // —— the machine ——
  const red = mat(paintedMetal('#c8102e', { seed: 7 }), [2, 1]); red.roughness = .5;
  const BY = .92; F.BY = BY;
  const base = rbox(4.6, .78, .7, .03, red); add(base, 0, .39, -.15);
  const haz = new THREE.Mesh(new THREE.PlaneGeometry(4.6, .1), new THREE.MeshStandardMaterial({ map: (() => { const t = hazardTex(); t.repeat.set(8, 1); return t; })(), roughness: .6 })); haz.position.set(0, .1, .205); root.add(haz);
  for (let x = -2.2; x <= 2.2; x += .25) for (const y of [.2, .7]) { const r = new THREE.Mesh(new THREE.SphereGeometry(.012, 8, 6), M('#8a0a1e', .4, .5)); r.position.set(x, y, .206); root.add(r); }
  // the belt
  const beltC = cvs(512, 64), bg = beltC.getContext('2d'); bg.fillStyle = '#2a2a2e'; bg.fillRect(0, 0, 512, 64); bg.fillStyle = '#3a3a40'; for (let x = 0; x < 512; x += 32) bg.fillRect(x, 0, 6, 64);
  F.beltTex = ctex(beltC); F.beltTex.wrapS = THREE.RepeatWrapping; F.beltTex.repeat.set(9, 1);
  const belt = new THREE.Mesh(new THREE.BoxGeometry(4.6, .04, .36), new THREE.MeshStandardMaterial({ map: F.beltTex, roughness: .8 })); belt.position.set(0, BY - .02, 0); belt.receiveShadow = true; root.add(belt);
  for (const s of [-1, 1]) { const rail = rbox(4.6, .05, .04, .01, steel); add(rail, 0, BY + .015, s * .2); }
  // filling nozzle at x = −1.1
  F.NX = -1.1; F.SX = 0; F.TX = 1.5;
  const tower = rbox(.4, 1.0, .4, .04, red); add(tower, F.NX, BY + 1.05, -.3);
  const arm = rbox(.12, .08, .34, .02, red); add(arm, F.NX, BY + .62, -.12);
  F.nozzle = cyl(.02, .012, .14, steel, 12); add(F.nozzle, F.NX, BY + .5, 0);
  const tank = cyl(.28, .28, .6, steel, 24); add(tank, F.NX - .5, BY + 1.3, -.4);
  // the eye station at x = 0: a housing beside the belt, the lens facing +z (toward the visitors), a label, an LED
  const house = rbox(.36, .32, .26, .04, red); add(house, F.SX - .02, BY + .36, -.36);
  F.eye = makeEyeTexture();
  const lensRim = cyl(.11, .11, .06, steel, 32); lensRim.rotation.x = Math.PI / 2; add(lensRim, F.SX - .02, BY + .36, -.22);
  F.lens = new THREE.Mesh(new THREE.CircleGeometry(.095, 48), new THREE.MeshBasicMaterial({ map: F.eye.tex, toneMapped: false })); F.lens.position.set(F.SX - .02, BY + .36, -.188); root.add(F.lens);
  F.lensW = () => F.lens.getWorldPosition(new THREE.Vector3());
  { const c = cvs(512, 96), g = c.getContext('2d'); g.fillStyle = '#ffcc2a'; g.fillRect(0, 0, 512, 96); g.strokeStyle = '#1c1418'; g.lineWidth = 8; g.strokeRect(4, 4, 504, 88); g.fillStyle = '#1c1418'; g.font = '800 58px Baloo2'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText("MACHINE'S EYE", 256, 52);
    const l = new THREE.Mesh(new THREE.PlaneGeometry(.34, .064), new THREE.MeshStandardMaterial({ map: ctex(c), roughness: .5 })); l.position.set(F.SX - .02, BY + .57, -.228); root.add(l); F.labelW = W(F.SX - .02, BY + .57, -.228); l.position.x -= .04; }
  F.ledM = new THREE.MeshBasicMaterial({ color: '#2a4a2a' });
  const led = new THREE.Mesh(new THREE.SphereGeometry(.018, 12, 8), F.ledM); led.position.set(F.SX + .13, BY + .45, -.22); root.add(led);
  // clamp jaws above the tail height, the blade
  const jawM = M('#9aa1ab', .3, .8);
  F.jaws = [-1, 1].map(s => { const j = new THREE.Group(); const b = rbox(.045, .08, .13, .008, jawM); j.add(b); const tip = rbox(.012, .08, .13, .004, M('#ffcc2a', .5)); tip.position.x = -s * .028; j.add(tip); j.traverse(o => { if (o.isMesh) o.castShadow = true; }); add(j, F.SX + .26 + s * .1, BY + .45, 0); return j; });
  const jawArm = rbox(.3, .06, .1, .02, red); add(jawArm, F.SX + .26, BY + .66, -.05);
  for (const s of [-1, 1]) { const r = cyl(.02, .02, .2, steel, 10); add(r, F.SX + .26 + s * .1, BY + .56, 0); }
  F.blade = rbox(.18, .006, .05, .003, M('#e8ecf0', .15, .9)); add(F.blade, F.SX + .22, BY + .245, 0);
  F.strip = rbox(.06, .008, .004, .002, M('#e8e4da', .5)); F.strip.visible = false; root.add(F.strip);
  F.rope = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, 1, 12), new THREE.MeshStandardMaterial({ color: '#f4fbf8', roughness: .2 })); F.rope.visible = false; root.add(F.rope);
  // tray of finished tubes at x = +1.9
  const tray = rbox(.6, .1, .45, .02, M('#3d8fe0', .5)); add(tray, F.TX + .45, .6, .1);
  const trayLeg = rbox(.5, .55, .35, .02, M('#2a2a2e', .7)); add(trayLeg, F.TX + .45, .275, .1);
  // the console with the big START button (worker side, x = −2.1)
  const con = rbox(.5, 1.0, .4, .04, M('#5f6873', .45)); add(con, -1.15, .5, .95, .3);   // steel-grey control box (beige read as "the machine")
  { const c = cvs(512, 200), g = c.getContext('2d'); g.fillStyle = '#1c2026'; g.fillRect(0, 0, 512, 200); g.strokeStyle = '#ffcc2a'; g.lineWidth = 12; g.strokeRect(10, 10, 492, 180);   // it says what it is
    g.fillStyle = '#ffcc2a'; g.font = '800 130px Baloo2'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('START', 256, 108);
    const l = new THREE.Mesh(new THREE.PlaneGeometry(.38, .15), new THREE.MeshStandardMaterial({ map: ctex(c), roughness: .5 })); l.position.set(0, .3, .203); con.add(l); }
  F.btnM = M('#2fb84a', .35); F.btnM.emissive = new THREE.Color('#1a6a2a'); const btn = cyl(.14, .15, .08, F.btnM, 32); add(btn, -1.15, 1.03, .95); F.btn = btn;
  const btnRing = cyl(.18, .18, .025, M('#ffcc2a', .5), 32); add(btnRing, -1.15, 1.005, .95);
  // a red alarm beacon on the machine
  F.alarmM = new THREE.MeshBasicMaterial({ color: '#5a1010' }); const bea = new THREE.Mesh(new THREE.SphereGeometry(.08, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), F.alarmM); bea.position.set(-1.6, BY + .25, -.4); root.add(bea);
  F.alarmLight = new THREE.PointLight('#ff2a1a', 0, 6, 1.5); F.alarmLight.position.set(OX + .1, BY + .6, .2); scene.add(F.alarmLight);
  // the visitors' railing (hazard stripes), at z = +.75
  const railT = hazardTex(); railT.repeat.set(10, 1);
  const rail = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 5, 12), new THREE.MeshStandardMaterial({ map: railT, roughness: .5 })); rail.rotation.z = Math.PI / 2; rail.position.set(0, 1.0, .75); rail.castShadow = true; root.add(rail);
  for (let x = -2.4; x <= 2.4; x += .8) { const p = cyl(.025, .025, 1.0, M('#ffcc2a', .5), 10); add(p, x, .5, .75); }
  // crates, a stack of empty tubes in a bin, a forklift pallet
  for (const [x, z, s] of [[-3.3, -1.6, .6], [-2.7, -1.9, .5], [3.3, -1.5, .55], [3.4, -.6, .45]]) add(rbox(s, s * .7, s, .02, M('#c99a5e', .8)), x, s * .35, z, h2(x * 9, z, 3) - .5);
  const bin = rbox(.6, .5, .5, .03, M('#3d8fe0', .5)); add(bin, -2.6, .25, -.7);
  // steam puffs from the machine (billboards)
  F.steam = [];
  const pc = cvs(128, 128), pg = pc.getContext('2d'); const gr = pg.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); pg.fillStyle = gr; pg.fillRect(0, 0, 128, 128);
  const pt = ctex(pc);
  for (let i = 0; i < 14; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: pt, transparent: true, opacity: .25, depthWrite: false })); s.renderOrder = 3; scene.add(s); F.steam.push({ s, x: -1.6 + h2(i, 1, 6) * 3.2, ph: h2(i, 2, 6) }); }
  F.updateSteam = t => { for (const p of F.steam) { const k = (t * .25 + p.ph) % 1; p.s.position.set(OX + p.x + Math.sin(t + p.ph * 9) * .1, 1.6 + k * 1.6, -.9 + p.ph * .4); const sz = .4 + k * .9; p.s.scale.set(sz, sz, 1); p.s.material.opacity = .22 * Math.sin(Math.PI * k); } };
  // —— the tubes on the belt ——
  F.pool = [];
  F.getTube = (i, o) => { while (F.pool.length <= i) { const T = makeTube({ body: '#f6f4ee', stripe: '#2f7fd8', square: '#111114' }); root.add(T.group); F.pool.push(T); } const T = F.pool[i]; T.group.visible = true; return T; };
  F.hideTubes = () => { for (const T of F.pool) T.group.visible = false; };
  F.setVisible = v => { root.visible = v; F.alarmLight.visible = v; for (const p of F.steam) p.s.visible = v; };
  return F;
}
