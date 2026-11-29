// "Flatty" — Some Crazy Thingzz. Stylized 3D cartoon, 1080×1920, 24 fps, 72 s, no dialogue, on-screen text in English.
// Why is the bottom of a soda can domed? Fizzville, a city of living cans inside a vending machine.
// Page contract: window.READY, window.render(t), window.DUR, window.TEXTS, window.EV.   Debug: ?fast · ?ssaa=1.5 · ?cam=x,y,z,lx,ly,lz,fov
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { makePost } from '/core/three/post.js';
import { clamp, lerp, seg, ss, eio, eo, ei, back, hash, mulberry } from '/core/lib.js';

const W = 1080, H = 1920, QS = new URLSearchParams(location.search);
await document.fonts.load('800 80px Baloo2');
const STORY = await (await fetch('story.json')).json();

const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.getElementById('stage').appendChild(renderer.domElement);
const ov = document.getElementById('ov'), og = ov.getContext('2d');

const scene = new THREE.Scene();
scene.background = new THREE.Color('#0c1730');
scene.fog = new THREE.Fog('#0c1730', 45, 170);
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .55;
const camera = new THREE.PerspectiveCamera(40, W / H, .01, 400);
const SSAA = QS.has('fast') ? 1 : +(QS.get('ssaa') ?? 1.5);
const post = makePost(renderer, scene, camera, W, H, { ssaa: SSAA, ao: false });
post.bloom.strength = .3; post.bloom.threshold = 1.05; post.bloom.radius = .45;
const VG = post.vig.uniforms; VG.amt.value = .3; VG.warm.value = .05; VG.contrast.value = .12; VG.sat.value = 1.15;

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const R = mulberry(7);
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .55, metalness: 0, ...o });
const phys = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: .35, metalness: 0, ...o });
function mesh(geo, mat, p, parent = scene, shadow = true) { const m = new THREE.Mesh(geo, mat); if (p) m.position.copy(p); m.castShadow = shadow; m.receiveShadow = true; parent.add(m); return m; }
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.userData = { c, draw }; return t; }
function redraw(tex, ...a) { const c = tex.userData.c, g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); tex.userData.draw(g, c.width, c.height, ...a); tex.needsUpdate = true; }
const softTex = canvasTex(128, 128, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.35, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
softTex.colorSpace = THREE.NoColorSpace;
const sprite = (col, op, sc, add = true, parent = scene) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, color: col, transparent: true, opacity: op, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending })); s.scale.setScalar(sc); parent.add(s); return s; };
const LV = (a, b, u) => a.clone().lerp(b, u);
const jelly = (t, t0, amp = .25, f = 22, d = 7) => { const k = t - t0; return k < 0 ? 0 : amp * Math.exp(-k * d) * Math.sin(k * f); };
const font = (px, w = 800) => `${w} ${px}px Baloo2`;
const TAU = Math.PI * 2;

// ———————————————————————————— timeline ————————————————————————————
const T = { boom0: 2.05, frz: 2.38, card: 4.3, night: 4.3, crane: 6.3, door: 8.3, place: 10.55, wake: 11.1, spin: 12.0, tip: 14.0, laugh: 16.0, blush: 17.0, pose: 18.0,
  sunrise: 20.0, off: 21.0, thermo: 22.0, sweat: 24.2, fan: 26.2, xray: 28.0, brace: 31.0, bump: 32.4, xray2: 34.0, roll: 36.0, fall: 37.4, drop: 42.05, ecu: 44.0, boom: 45.05,
  after: 46.6, truth: 48.0, dome: 50.6, stack: 53.0, truck: 56.0, crush: 57.0, molten: 58.0, stamp: 59.0, back: 60.0, tap: 62.0, self: 63.5, sq: 65.0, sqPose: 67.0, stare: 68.0,
  sqBulge: 70.0, loop: 71.2 };
const SLOW = t => t <= T.frz ? t : T.frz + (t - T.frz) * .04;   // the freeze: a near-stop slow motion
const HOOK = t => SLOW(t) + (T.boom - T.boom0);   // the hook replays 43.0–45.4 s of the story

// ———————————————————————————— materials ————————————————————————————
const alu = std('#d7dbe2', { metalness: .85, roughness: .28 });
const chrome = std('#f4f6fa', { metalness: 1, roughness: .09, envMapIntensity: 2.1 });
const gold = std('#ffbe2e', { metalness: 1, roughness: .22, emissive: '#5a3a00', emissiveIntensity: .25 });
const eyeWhite = std('#f1f1f1', { roughness: .45, envMapIntensity: .4 });
const pupilMat = std('#14121c', { roughness: .3 });
const darkMetal = std('#3a4352', { metalness: .7, roughness: .35 });
const coilMat = std('#e4e9f0', { metalness: 1, roughness: .16 });

// ———————————————————————————— cans ————————————————————————————
const CR = .36;
const TOP = [[.36, .09], [.36, .84], [.348, .895], [.318, .94], [.302, .968], [.306, .982], [.300, .995], [.286, .992], [.280, .982], [0.0005, .982]];
const P_FLAT = [[0.0005, 0], [.30, 0], [.335, .012], [.356, .045], ...TOP];
const P_DOME = [[0.0005, .17], [.11, .158], [.19, .125], [.245, .075], [.272, .03], [.286, .004], [.31, 0], [.338, .014], [.356, .045], ...TOP];
const lathe = (pts, n = 48) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), n);
const G_FLAT = lathe(P_FLAT), G_DOME = lathe(P_DOME.slice(5)), G_DOMEIN = lathe(P_DOME.slice(0, 6));
const domeIn = std('#646a74', { metalness: .9, roughness: .45 });
const G_LABEL = new THREE.CylinderGeometry(CR + .0015, CR + .0015, .72, 48, 1, true, Math.PI, TAU); G_LABEL.translate(0, .47, 0);
const tabShape = (() => { const s = new THREE.Shape(); const w = .055, L = .19, r = .05;
  s.moveTo(-w, 0); s.lineTo(-w, L - r); s.quadraticCurveTo(-w, L, -w + r, L); s.lineTo(w - r, L); s.quadraticCurveTo(w, L, w, L - r); s.lineTo(w, 0); s.quadraticCurveTo(0, -.035, -w, 0);
  const h = new THREE.Path(); h.absarc(0, .125, .033, 0, TAU, true); s.holes.push(h); return s; })();
const G_TAB = new THREE.ExtrudeGeometry(tabShape, { depth: .014, bevelEnabled: false, curveSegments: 10 }); G_TAB.rotateX(-Math.PI / 2);
const G_EYE = new THREE.SphereGeometry(.105, 24, 16), G_PUP = new THREE.SphereGeometry(.058, 16, 10), G_HL = new THREE.SphereGeometry(.018, 8, 6);
const G_LID = new THREE.SphereGeometry(.112, 24, 12, 0, TAU, 0, Math.PI / 2);
const EYE_Y = .6, EYE_X = .118, EYE_Z = CR - .035;

function labelTex(base, swoosh, extra) {   // white-based so the material colour tints it
  return canvasTex(512, 256, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    g.fillStyle = swoosh; g.beginPath(); g.moveTo(0, 150); for (let x = 0; x <= w; x += 8) g.lineTo(x, 132 + 26 * Math.sin(x / w * TAU * 2)); for (let x = w; x >= 0; x -= 8) g.lineTo(x, 178 + 22 * Math.sin(x / w * TAU * 2 + .6)); g.fill();
    g.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 26; i++) { g.beginPath(); g.arc(hash(i) * w, 40 + hash(i + 9) * 70, 3 + hash(i + 3) * 7, 0, TAU); g.fill(); }
    g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, 0, w, 14); g.fillRect(0, h - 14, w, 14);
    if (extra) extra(g, w, h); });
}
const resLabelTex = labelTex('#cfcfcf', '#ffffff');
const dentLabelTex = labelTex('#d2d2d2', '#f4f4f4', (g, w, h) => {   // scratches
  g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 2; for (let i = 0; i < 14; i++) { const x = hash(i + 40) * w, y = hash(i + 50) * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 20 + hash(i) * 40, y + (hash(i + 5) - .5) * 12); g.stroke(); }
  g.strokeStyle = 'rgba(60,60,60,.35)'; g.lineWidth = 1.5; for (let i = 0; i < 10; i++) { const x = hash(i + 70) * w, y = hash(i + 80) * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 30, y + 6); g.stroke(); } });
const mirrorTex = canvasTex(256, 256, (g, w, h) => {   // the mirror bottom, reflecting the cans that look at it
  const r = g.createRadialGradient(128, 128, 10, 128, 128, 128); r.addColorStop(0, '#f6f8fc'); r.addColorStop(1, '#8c94a3'); g.fillStyle = r; g.fillRect(0, 0, w, h);
  const cols = ['#e8413c', '#ff8a2a', '#9be23c', '#8d5cf6', '#2fc4b2'];
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + .3, x = 128 + Math.cos(a) * 62, y = 128 + Math.sin(a) * 62; g.fillStyle = cols[i]; g.globalAlpha = .75; g.beginPath(); g.ellipse(x, y, 26, 34, a, 0, TAU); g.fill();
    g.globalAlpha = 1; g.fillStyle = '#fff'; for (const s of [-1, 1]) { g.beginPath(); g.arc(x + s * 8, y - 6, 7, 0, TAU); g.fill(); } g.fillStyle = '#111'; for (const s of [-1, 1]) { g.beginPath(); g.arc(x + s * 8, y - 5, 3.5, 0, TAU); g.fill(); } }
  g.globalAlpha = .9; g.fillStyle = '#fff'; g.beginPath(); g.ellipse(92, 80, 30, 9, -.6, 0, TAU); g.fill(); g.globalAlpha = 1; });

function boltGeo(r = CR + .003) {   // a gold lightning bolt wrapped on the can
  const s = new THREE.Shape(); const P = [[.02, .5], [.12, .5], [.04, .36], [.11, .36], [-.07, .12], [-.01, .29], [-.08, .29]];
  s.moveTo(P[0][0], P[0][1]); for (const p of P.slice(1)) s.lineTo(p[0], p[1]);
  const g = new THREE.ShapeGeometry(s, 4); const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), y = pos.getY(i), a = x / r + .55; pos.setXYZ(i, r * Math.sin(a), y, r * Math.cos(a)); }
  g.computeVertexNormals(); return g;
}
const G_BOLT = boltGeo();

function makeEye(parent, x, lidMat) {
  const e = new THREE.Group(); e.position.set(x, EYE_Y, EYE_Z); parent.add(e);
  mesh(G_EYE, eyeWhite, null, e, false);
  const pv = new THREE.Group(); e.add(pv);
  const pupil = mesh(G_PUP, pupilMat, V(0, 0, .086), pv, false); pupil.scale.z = .45;
  mesh(G_HL, new THREE.MeshBasicMaterial({ color: '#ffffff' }), V(.022, .026, .112), pv, false);
  const lid = mesh(G_LID, lidMat, null, e, false);
  return { e, pv, pupil, lid, set(o) {   // o: {lx, ly, lid, pup, big}
    pv.rotation.set(-(o.ly ?? 0) * .55, (o.lx ?? 0) * .6, 0);
    lid.rotation.x = lerp(-1.95, 1.45, clamp(o.lid ?? 0)); pv.visible = clamp(o.lid ?? 0) < .9;   /* a shut lid hides the pupil (it would poke through) */ const ps = o.pup ?? 1; pupil.scale.set(ps, ps, .45); e.scale.setScalar(o.big ?? 1); } };
}

// a can rig: G (contact point on the ground, yaw) → piv (tilt about the contact) → up (lifted by the bulge, squashed) → body parts
function makeCan(o) {
  const G = new THREE.Group(); scene.add(G); const piv = new THREE.Group(); G.add(piv); const up = new THREE.Group(); piv.add(up);
  const bodyMat = o.bodyMat ?? alu;
  const body = mesh(o.dome ? G_DOME : G_FLAT, bodyMat, null, up); if (o.dome) mesh(G_DOMEIN, o.domeMat ?? domeIn, null, up);
  let label = null;
  if (o.label) { label = mesh(G_LABEL, new THREE.MeshStandardMaterial({ map: o.label, color: o.col, roughness: .3, metalness: .15 }), null, up); }
  if (o.bolt) mesh(G_BOLT, gold, null, up, false);
  const lidMat = o.lidMat ?? (label ? label.material : bodyMat);
  const eyes = [makeEye(up, -EYE_X, lidMat), makeEye(up, EYE_X, lidMat)];
  const tabG = new THREE.Group(); tabG.position.set(0, .985, .05); up.add(tabG); const tab = mesh(G_TAB, alu, null, tabG, false);
  mesh(new THREE.CylinderGeometry(.022, .022, .02, 12), alu, V(0, .985, .05), up, false);   // rivet
  let disc = null, cap = null;
  if (!o.dome) {
    disc = mesh(new THREE.CircleGeometry(.3, 40).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ map: mirrorTex, emissiveMap: mirrorTex, emissive: '#ffffff', emissiveIntensity: .25, metalness: .5, roughness: .12 }), V(0, -.001, 0), up, false);
    cap = mesh(new THREE.SphereGeometry(.3, 40, 14, 0, TAU, Math.PI / 2, Math.PI / 2), chrome, null, up);
  }
  const rig = { G, piv, up, body, label, eyes, tabG, tab, disc, cap, dome: !!o.dome,
    set(s) {   // s: {pos, yaw, tx, tz, sq, bulge, tab, eyes{}, vis, wob}
      G.visible = s.vis ?? true; if (!G.visible) return;
      G.position.copy(s.pos); G.rotation.set(0, s.yaw ?? 0, 0);
      piv.rotation.set(s.tx ?? 0, 0, s.tz ?? 0, 'XZY');
      const b = s.bulge ?? 0, sq = s.sq ?? 1, wob = s.wob ?? 0;
      up.position.set(0, cap ? .3 * b : 0, 0); up.scale.set((1 / Math.sqrt(sq)) * (1 + wob), sq, (1 / Math.sqrt(sq)) * (1 + wob));
      if (cap) { cap.visible = b > .015; cap.scale.set(1, Math.max(b, .001), 1); disc.visible = b < .02; }
      tabG.rotation.x = s.tab ?? 0;
      const e = s.eyes ?? {}; eyes.forEach(x => x.set(e)); } };
  return rig;
}

// ———————————————————————————— the machine ————————————————————————————
const ROWY = [8.6, 6.6, 4.6, 2.6, .6], COLX = [-2.1, -.7, .7, 2.1], SLOTZ = [.525, -.425, -1.375, -2.325];
const WALKZ = 1.4, GLASSZ = 2.62, ROWS = 'ABCDE';
const FL0 = V(-.7, 4.6, WALKZ), DENT0 = V(-2.05, 4.6, WALKZ), NEWF = V(.7, 4.6, WALKZ), TRAYP = V(-.35, -1.25, 1.75);
const MACH = new THREE.Group(); scene.add(MACH);
const gradTex = canvasTex(64, 512, (g, w, h) => { const r = g.createLinearGradient(0, 0, 0, h); r.addColorStop(0, '#3a4a6e'); r.addColorStop(.5, '#22304e'); r.addColorStop(1, '#141b2e'); g.fillStyle = r; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(160,200,255,.08)'; for (let y = 0; y < h; y += 64) g.fillRect(0, y, w, 3); });
const shelfTex = canvasTex(256, 256, (g, w, h) => { const r = g.createLinearGradient(0, 0, 0, h); r.addColorStop(0, '#7c8696'); r.addColorStop(1, '#c4cbd6'); g.fillStyle = r; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.12)'; for (let x = 0; x < w; x += 16) g.fillRect(x, 0, 2, h); });
const innerMat = std('#ffffff', { map: gradTex, roughness: .8 }), shelfMat = std('#ffffff', { map: shelfTex, metalness: .5, roughness: .4 });
mesh(new THREE.BoxGeometry(6.0, 12.2, .1), innerMat, V(0, 4.6, -3.05), MACH);                                   // back wall
for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(.1, 12.2, 5.8), innerMat, V(s * 3.0, 4.6, -.2), MACH);      // side walls
mesh(new THREE.BoxGeometry(6.0, .1, 5.8), innerMat, V(0, 10.5, -.2), MACH);                                    // ceiling
const backTex = canvasTex(512, 1024, (g, w, h) => { g.fillStyle = '#1b2742'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(120,170,255,.07)'; g.lineWidth = 2; for (let y = 0; y < h; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } });
MACH.children[0].material = std('#ffffff', { map: backTex, roughness: .85 });
// shelves, front lips with labels, coils
function helix(x, y, z0, z1, turns, r) { const c = new THREE.Curve(); c.getPoint = (u, tgt = new THREE.Vector3()) => { const a = u * turns * TAU; return tgt.set(x + r * Math.sin(a), y + r * Math.cos(a), lerp(z1, z0, u)); }; return c; }
const lipTex = [];
ROWY.forEach((y, k) => {
  mesh(new THREE.BoxGeometry(5.9, .06, 4.7), shelfMat, V(0, y - .03, -.55), MACH);
  const tx = canvasTex(1024, 48, (g, w, h) => { g.fillStyle = '#10161f'; g.fillRect(0, 0, w, h); g.font = font(34); g.textAlign = 'center'; g.textBaseline = 'middle';
    COLX.forEach((x, c) => { const u = (x + 2.95) / 5.9 * w; g.fillStyle = 'rgba(120,200,255,.25)'; g.fillRect(u - 44, 6, 88, 36); g.fillStyle = '#bfe6ff'; g.fillText(ROWS[k] + (c + 1), u, h / 2 + 2); }); });
  lipTex.push(tx);
  const lm = std('#ffffff', { map: tx, emissiveMap: tx, emissive: '#ffffff', emissiveIntensity: .7, roughness: .5 });
  mesh(new THREE.BoxGeometry(5.9, .24, .05), [shelfMat, shelfMat, shelfMat, shelfMat, lm, shelfMat], V(0, y - .13, 1.83), MACH);
  COLX.forEach(x => { const t = mesh(new THREE.TubeGeometry(helix(x, y + .52, -2.8, 1.0, 4, .5), 170, .03, 6, false), coilMat, null, MACH, false); });
});
// THE DROP: the bin at the bottom
mesh(new THREE.BoxGeometry(5.9, .08, 2.0), std('#2a3140', { metalness: .5, roughness: .45 }), V(0, -1.29, 1.62), MACH);
const dropTex = canvasTex(512, 96, (g, w, h) => { g.fillStyle = '#121822'; g.fillRect(0, 0, w, h); g.font = font(64); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffcf5a'; g.fillText('THE DROP', w / 2, h / 2 + 4); });
mesh(new THREE.BoxGeometry(5.9, .7, .06), innerMat, V(0, -.9, .6), MACH);
mesh(new THREE.BoxGeometry(1.7, .34, .04), [innerMat, innerMat, innerMat, innerMat, std('#ffffff', { map: dropTex, emissiveMap: dropTex, emissive: '#ffffff', emissiveIntensity: .45 }), innerMat], V(1.85, -.72, .65), MACH);
mesh(new THREE.BoxGeometry(5.9, .06, 3.0), innerMat, V(0, -.25, -1.6), MACH);    // floor under row E's coils
// the "sky": coin-slot sun (top right), SOLD OUT moon (top left), the vent and its mist, LED strips
const sunSlot = mesh(new THREE.BoxGeometry(.08, .6, .16), new THREE.MeshBasicMaterial({ color: '#ffd35a' }), V(2.92, 9.8, 1.3), MACH, false);
const sunGlow = sprite('#ffb52a', .8, 2.6, true, MACH); sunGlow.position.set(2.7, 9.8, 1.3);
const soldTex = canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#300'; g.fillRect(0, 0, w, h); g.font = font(46); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ff4a3a'; g.fillText('SOLD', w / 2, 40); g.fillText('OUT', w / 2, 92); });
const moon = mesh(new THREE.CircleGeometry(.42, 32), new THREE.MeshBasicMaterial({ map: soldTex }), V(-2.94, 9.75, 1.0), MACH, false); moon.rotation.y = Math.PI / 2;
const moonGlow = sprite('#ff3a2a', .7, 2.4, true, MACH); moonGlow.position.set(-2.7, 9.75, 1.0);
const vent = new THREE.Group(); MACH.add(vent); vent.position.set(0, 9.9, -2.98);
for (let i = 0; i < 6; i++) mesh(new THREE.BoxGeometry(2.2, .05, .06), darkMetal, V(0, i * .1 - .25, .03), vent, false);
const mist = []; for (let i = 0; i < 26; i++) { const s = sprite('#9fd8ff', 0, 1, false, MACH); mist.push({ s, ph: hash(i + 3), x: (hash(i + 7) - .5) * 4.6, r: .9 + hash(i + 11) * 1.4 }); }
const ledMat = new THREE.MeshBasicMaterial({ color: '#8fd4ff' });
for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(.06, 10.4, .06), ledMat, V(s * 2.9, 5.0, 2.45), MACH, false);
const leds = [9.2, 6.2, 3.2, .6].map(y => { const l = new THREE.PointLight('#7fc8ff', 0, 9, 1.6); l.position.set(0, y, 2.2); scene.add(l); return l; });
// the glass door: hinged on the left edge, swings out to the street
const door = new THREE.Group(); door.position.set(-2.98, 0, GLASSZ); MACH.add(door);
const glass = mesh(new THREE.PlaneGeometry(5.96, 10.5), new THREE.MeshPhysicalMaterial({ color: '#d4ecff', transparent: true, opacity: .1, roughness: .04, metalness: .1, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.2 }), V(2.98, 5.15, 0), door, false);
glass.castShadow = false; glass.renderOrder = 5;
const frameMat = std('#c9ced8', { metalness: .9, roughness: .25 });
for (const [w, h, x, y] of [[6.1, .14, 2.98, -.1], [6.1, .14, 2.98, 10.4], [.14, 10.6, 0, 5.15], [.14, 10.6, 5.96, 5.15]]) mesh(new THREE.BoxGeometry(w, h, .06), frameMat, V(x, y, 0), door);
function sticker(tex, w, h, x, y, round = false) {   // readable from both sides
  const g = round ? new THREE.CircleGeometry(w / 2, 48) : new THREE.PlaneGeometry(w, h);
  const m = new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: .45, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: .12 });
  const a = mesh(g, m, V(x + 2.98, y, .012), door, false), b = mesh(g, m, V(x + 2.98, y, -.012), door, false); b.rotation.y = Math.PI; return [a, b];
}
const welcomeTex = canvasTex(1024, 200, (g, w, h) => { g.fillStyle = '#ffe14d'; g.beginPath(); g.roundRect(6, 6, w - 12, h - 12, 90); g.fill(); g.strokeStyle = '#e8413c'; g.lineWidth = 10; g.stroke();
  g.font = font(92); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#e8413c'; g.fillText('WELCOME TO FIZZVILLE', w / 2, h / 2 + 6); });
sticker(welcomeTex, 4.6, .9, 0, 9.75);
const iceTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#2f9bff'; g.beginPath(); g.arc(256, 256, 250, 0, TAU); g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 18; g.beginPath(); g.arc(256, 256, 222, 0, TAU); g.stroke();
  g.font = font(132); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffffff'; g.fillText('ICE', 256, 196); g.fillText('COLD', 256, 330);
  g.fillStyle = '#d8f2ff'; for (const [x, y] of [[120, 120], [395, 140], [410, 380]]) { g.beginPath(); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU; g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 26, y + Math.sin(a) * 26); } g.lineWidth = 7; g.strokeStyle = '#d8f2ff'; g.stroke(); } });
sticker(iceTex, .9, .9, -.7, 6.12, true);
const thermoTex = canvasTex(256, 1280, (g, w, h, temp = 4) => {
  g.fillStyle = '#fffaf0'; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 40); g.fill(); g.strokeStyle = '#333'; g.lineWidth = 6; g.stroke();
  g.fillStyle = '#e8413c'; g.font = font(78); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(Math.round(temp) + '°C', w / 2, 92);
  const y0 = 1170, y1 = 210, yt = lerp(y0, y1, clamp(temp / 50));
  g.fillStyle = '#dde3ea'; g.fillRect(w / 2 - 22, y1, 44, y0 - y1); g.fillStyle = '#e8413c'; g.fillRect(w / 2 - 22, yt, 44, y0 - yt); g.beginPath(); g.arc(w / 2, y0 + 20, 42, 0, TAU); g.fill();
  g.fillStyle = '#333'; g.font = font(40, 700); g.textAlign = 'right';
  for (let v = 0; v <= 50; v += 10) { const y = lerp(y0, y1, v / 50); g.fillRect(w / 2 + 28, y - 3, 30, 6); g.textAlign = 'left'; g.fillText(v + '', w / 2 + 64, y + 2); g.fillRect(w / 2 - 58, y - 3, 30, 6); } });
sticker(thermoTex, .6, 3.0, 2.45, 4.0);
const dew = new THREE.InstancedMesh(new THREE.SphereGeometry(.022, 10, 8), phys('#eaf6ff', { transparent: true, opacity: .3, roughness: .05, clearcoat: 1 }), 40); dew.castShadow = false; door.add(dew);
for (let i = 0; i < 40; i++) { const m = new THREE.Matrix4().compose(V(.2 + hash(i) * 5.6, .2 + hash(i + 31) * 9.8, .03), new THREE.Quaternion(), V(1, 1.3, .35).multiplyScalar(.6 + hash(i + 61) * .9)); dew.setMatrixAt(i, m); }
// the outside of the machine: red body, the control column, the lit header, the base with the bin
const red = phys('#d42a2d', { roughness: .28, clearcoat: .6, clearcoatRoughness: .2 });
mesh(new THREE.BoxGeometry(.32, 14.6, 6.4), red, V(-3.2, 4.6, -.5), MACH);
mesh(new THREE.BoxGeometry(8.4, 14.6, .3), red, V(.6, 4.6, -3.8), MACH);
const panelTex = canvasTex(256, 1600, (g, w, h) => { g.fillStyle = '#c42326'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#1b1b22'; g.beginPath(); g.roundRect(30, 200, 196, 120, 14); g.fill(); g.fillStyle = '#7dff8a'; g.font = font(30, 700); g.textAlign = 'center'; g.fillText('INSERT COIN', w / 2, 268);
  g.fillStyle = '#ffd35a'; g.beginPath(); g.roundRect(108, 380, 40, 140, 10); g.fill(); g.fillStyle = '#ffffff'; g.font = font(26, 700); g.fillText('COINS', w / 2, 560);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) { g.fillStyle = '#eef0f4'; g.beginPath(); g.roundRect(42 + c * 60, 640 + r * 72, 48, 52, 10); g.fill(); g.fillStyle = '#333'; g.font = font(28, 700); g.fillText('' + (r * 3 + c + 1) % 10, 66 + c * 60, 676 + r * 72); }
  for (let i = 0; i < 5; i++) { g.fillStyle = '#ff5a4a'; g.beginPath(); g.roundRect(50, 960 + i * 64, 156, 40, 8); g.fill(); g.fillStyle = '#fff'; g.font = font(22, 700); g.fillText('SOLD OUT', w / 2, 988 + i * 64); } });
mesh(new THREE.BoxGeometry(1.9, 14.6, 6.4), [red, red, red, red, std('#ffffff', { map: panelTex, emissiveMap: panelTex, emissive: '#ffffff', emissiveIntensity: .15, roughness: .35 }), red], V(3.95, 4.6, -.5), MACH);
const headTex = canvasTex(1024, 220, (g, w, h) => { const r = g.createLinearGradient(0, 0, 0, h); r.addColorStop(0, '#ff5a4a'); r.addColorStop(1, '#b3191c'); g.fillStyle = r; g.fillRect(0, 0, w, h);
  g.font = font(150); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff6d8'; g.fillText('FIZZ', w / 2, h / 2 + 10); });
mesh(new THREE.BoxGeometry(8.4, 1.5, 6.4), [red, red, red, red, std('#ffffff', { map: headTex, emissiveMap: headTex, emissive: '#ffffff', emissiveIntensity: .9 }), red], V(.6, 11.15, -.5), MACH);
for (const [w, h, x, y] of [[8.4, .95, .6, -2.0], [.65, 1.4, -2.8, -.85], [3.0, 1.4, 3.5, -.85]]) mesh(new THREE.BoxGeometry(w, h, 6.4), red, V(x, y, -.5), MACH);
const flapTex = canvasTex(512, 128, (g, w, h) => { g.fillStyle = 'rgba(20,24,32,.55)'; g.fillRect(0, 0, w, h); g.font = font(56); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(255,255,255,.8)'; g.fillText('PUSH', w / 2, h / 2 + 4); });
const flap = mesh(new THREE.PlaneGeometry(4.1, .4), new THREE.MeshBasicMaterial({ map: flapTex, transparent: true, depthWrite: false }), V(-.4, -1.78, GLASSZ + .01), MACH, false);
// the street: sidewalk, wall behind, the building across, a streetlamp, the sky's sun
const ground = mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), std('#3b3f47', { roughness: .95 }), V(0, -2.5, 0));
mesh(new THREE.BoxGeometry(60, .15, 13), std('#a7a29a', { roughness: .9 }), V(0, -2.45, 1.5));
const wallTex = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#e7cfa8'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(120,80,40,.18)'; g.lineWidth = 3; for (let y = 0; y < h; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } });
wallTex.wrapS = wallTex.wrapT = THREE.RepeatWrapping; wallTex.repeat.set(6, 2);
mesh(new THREE.BoxGeometry(60, 16, 1), std('#ffffff', { map: wallTex, roughness: .9 }), V(0, 5.5, -4.6));
const bldTex = canvasTex(1024, 1024, (g, w, h, lit = 1) => { g.fillStyle = '#c98a5a'; g.fillRect(0, 0, w, h);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 10; c++) { const on = hash(r * 13 + c) < .5 * lit; g.fillStyle = on ? '#ffd88a' : '#3a4a66'; g.fillRect(40 + c * 98, 120 + r * 300, 60, 160); } });
const bld = mesh(new THREE.BoxGeometry(70, 16, 4), [std('#c98a5a'), std('#c98a5a'), std('#c98a5a'), std('#c98a5a'), std('#c98a5a'), std('#ffffff', { map: bldTex, emissiveMap: bldTex, emissive: '#ffffff', emissiveIntensity: .5 })], V(0, 5.5, 34));
const lampPost = new THREE.Group(); lampPost.position.set(-7.5, -2.4, 5.5); scene.add(lampPost);
mesh(new THREE.CylinderGeometry(.1, .14, 10, 10), darkMetal, V(0, 5, 0), lampPost); mesh(new THREE.BoxGeometry(1.4, .2, .5), darkMetal, V(.6, 10, 0), lampPost);
const lampGlow = sprite('#ffc878', .9, 3, true, lampPost); lampGlow.position.set(1.0, 9.8, 0);
const lampLight = new THREE.PointLight('#ffb766', 0, 26, 1.4); lampLight.position.set(-6.5, 7.3, 5.5); scene.add(lampLight);
const skySun = sprite('#fff1c2', 0, 10); const skyHalo = sprite('#ffb04a', 0, 34);
const stars = []; for (let i = 0; i < 40; i++) { const s = sprite('#ffffff', 0, .25); s.position.set((hash(i) - .5) * 80, 22 + hash(i + 4) * 30, 34 + hash(i + 8) * 6); stars.push(s); }

// ———————————————————————————— the cast ————————————————————————————
const flatty = makeCan({ bodyMat: chrome, bolt: true });
const newF = makeCan({ bodyMat: chrome, bolt: true, dome: true });
const dent = makeCan({ dome: true, label: dentLabelTex, col: new THREE.Color('#5fb8ac') });
const DENT_COL = new THREE.Color('#5fb8ac'), BLUSH = new THREE.Color('#f06a74');
// Flatty, flattened: a crumpled copy of his body
const crumpled = (() => { const g = G_FLAT.clone(); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(x, z); const n = .06 * Math.sin(a * 5 + y * 9) + .04 * Math.sin(a * 11 - y * 17);
    p.setXYZ(i, x * (1.3 + n), y * .26 + .03 * Math.sin(a * 7), z * (1.18 + n)); }
  g.computeVertexNormals(); const G = new THREE.Group(); scene.add(G); mesh(g, std('#e9edf3', { metalness: 1, roughness: .18 }), null, G);
  const tabG = new THREE.Group(); tabG.position.set(.05, .27, .05); G.add(tabG); mesh(G_TAB, alu, null, tabG, false);
  const eyes = [-1, 1].map(s => { const e = mesh(new THREE.SphereGeometry(.07, 16, 10), eyeWhite, V(s * .12, .2, .38), G, false); mesh(new THREE.SphereGeometry(.03, 10, 8), pupilMat, V(0, -.02, .06), e, false); e.scale.y = .55; return e; });
  return { G, tabG }; })();
// Square: a glossy pink cube "can" with four flat faces that bulge
const square = (() => { const g = new THREE.BoxGeometry(.74, .9, .74, 10, 12, 10); const p = g.attributes.position; const base = Float32Array.from(p.array);
  const G = new THREE.Group(); scene.add(G); const up = new THREE.Group(); G.add(up);
  const m = mesh(g, phys('#ff4fa8', { roughness: .12, clearcoat: 1, clearcoatRoughness: .05, metalness: .25 }), V(0, .45, 0), up);
  mesh(new THREE.BoxGeometry(.6, .03, .6), alu, V(0, .915, 0), up); const tabG = new THREE.Group(); tabG.position.set(0, .93, .05); up.add(tabG); mesh(G_TAB, alu, null, tabG, false);
  const eyes = [-1, 1].map(s => { const e = makeEye(up, s * .13, m.material); e.e.position.set(s * .13, .6, .38); return e; });
  return { G, up, tabG, eyes, setBulge(b) { for (let i = 0; i < p.count; i++) { let x = base[i * 3], y = base[i * 3 + 1], z = base[i * 3 + 2];
      const u = x / .37, v = y / .45, w = z / .37; const fx = Math.abs(u) > .999 ? 1 : 0, fz = Math.abs(w) > .999 ? 1 : 0;
      const k = b * .16 * (1 - v * v); if (fx) x += Math.sign(u) * k * (1 - w * w); if (fz) z += Math.sign(w) * k * (1 - u * u);
      p.setXYZ(i, x, y, z); } p.needsUpdate = true; g.computeVertexNormals(); } }; })();

// residents: every coil slot, instanced
const PAL = ['#e8413c', '#ff8a2a', '#9be23c', '#8d5cf6', '#ff5fa2', '#ffd23a', '#2f9bff'];
const RES = []; ROWY.forEach((y, k) => COLX.forEach((x, c) => SLOTZ.forEach((z, d) => RES.push({ k, c, d, p: V(x, y, z), col: PAL[(k * 5 + c * 3 + d * 2) % PAL.length], ph: hash(k * 31 + c * 7 + d) }))));
// two bumpers on the sidewalks of rows D and E, and two passers-by
RES.push({ k: 3, c: 1, d: -1, p: V(.15, 2.6, WALKZ), col: '#ff8a2a', ph: .3, bump: 1 }, { k: 4, c: 2, d: -1, p: V(1.35, .6, WALKZ), col: '#9be23c', ph: .6, bump: 2 },
  { k: 1, c: 2, d: -1, p: V(1.6, 6.6, WALKZ), col: '#8d5cf6', ph: .8 }, { k: 3, c: 3, d: -1, p: V(-1.9, 2.6, WALKZ), col: '#ffd23a', ph: .1 });
const NR = RES.length;
const iDomeIn = new THREE.InstancedMesh(G_DOMEIN, domeIn, NR), iBody = new THREE.InstancedMesh(G_DOME, alu, NR), iLab = new THREE.InstancedMesh(G_LABEL, new THREE.MeshStandardMaterial({ map: resLabelTex, roughness: .3, metalness: .15 }), NR);
const iTab = new THREE.InstancedMesh(G_TAB, alu, NR), iEye = new THREE.InstancedMesh(G_EYE, eyeWhite, NR * 2), iPup = new THREE.InstancedMesh(G_PUP, pupilMat, NR * 2);
const iLid = new THREE.InstancedMesh(G_LID, new THREE.MeshStandardMaterial({ roughness: .35 }), NR * 2);
for (const m of [iBody, iDomeIn, iLab, iTab, iEye, iPup, iLid]) { m.castShadow = m === iBody || m === iLab; m.receiveShadow = true; m.frustumCulled = false; scene.add(m); }
const _c = new THREE.Color(); RES.forEach((r, i) => { _c.set(r.col); iLab.setColorAt(i, _c); iLid.setColorAt(i * 2, _c); iLid.setColorAt(i * 2 + 1, _c); });
// sweat: drops on the front cans and on the cast
const SWEAT = []; RES.forEach((r, i) => { if (r.d <= 0) for (let j = 0; j < 5; j++) SWEAT.push({ i, a: (hash(i * 9 + j) - .5) * 2.4, y: .2 + hash(i * 5 + j) * .6, ph: hash(i + j * 3) }); });
const iSweat = new THREE.InstancedMesh(new THREE.SphereGeometry(.018, 10, 8), phys('#ffffff', { transparent: true, opacity: .45, roughness: .05, clearcoat: 1 }), SWEAT.length + 30); iSweat.frustumCulled = false; scene.add(iSweat);

// ———————————————————————————— the restock arm ————————————————————————————
const armMat = std('#f2b300', { roughness: .4, metalness: .2 }), jointMat = std('#222630', { roughness: .5, metalness: .5 });
const arm = new THREE.Group(); scene.add(arm);
const ARM_S = V(0, 13.5, 8.5), L1 = 5.2, L2 = 4.8;
const bone1 = mesh(new THREE.CylinderGeometry(.16, .2, 1, 14), armMat, null, arm), bone2 = mesh(new THREE.CylinderGeometry(.12, .16, 1, 14), armMat, null, arm);
const jS = mesh(new THREE.SphereGeometry(.3, 16, 12), jointMat, null, arm), jE = mesh(new THREE.SphereGeometry(.24, 16, 12), jointMat, null, arm), jW = mesh(new THREE.SphereGeometry(.17, 14, 10), jointMat, null, arm);
const fingers = [-1, 1].map(s => mesh(new THREE.BoxGeometry(.07, .5, .16), jointMat, null, arm));
const _up = V(0, 1, 0);
function placeBone(m, a, b) { const d = b.clone().sub(a); m.position.copy(a).addScaledVector(d, .5); m.scale.set(1, d.length(), 1); m.quaternion.setFromUnitVectors(_up, d.normalize()); }
function setArm(g, open, vis) {   // g = gripper point (the top of the can it holds)
  arm.visible = vis; if (!vis) return;
  const S = ARM_S, d = g.clone().sub(S), L = Math.min(d.length(), L1 + L2 - .01);
  const a = Math.acos(clamp((L1 * L1 + L * L - L2 * L2) / (2 * L1 * L), -1, 1));
  const dir = d.clone().normalize(), side = new THREE.Vector3().crossVectors(dir, V(1, 0, 0)).normalize(); if (side.y < 0) side.negate();
  const E = S.clone().addScaledVector(dir, Math.cos(a) * L1).addScaledVector(side, Math.sin(a) * L1);
  const Wp = g.clone().add(V(0, .55, 0));
  placeBone(bone1, S, E); placeBone(bone2, E, Wp); jS.position.copy(S); jE.position.copy(E); jW.position.copy(Wp);
  fingers.forEach((f, i) => { f.position.copy(g).add(V((i ? 1 : -1) * (.3 + .14 * open), .2, 0)); f.rotation.set(0, 0, (i ? -1 : 1) * .15 * open); });
}

// ———————————————————————————— FX: foam, droplets, splats, puffs, steam ————————————————————————————
const NF = 420, ND = 700;
const iFoam = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), phys('#ffffff', { roughness: .25, transparent: true, opacity: .92, clearcoat: .6, emissive: '#cfe8ff', emissiveIntensity: .15 }), NF);
const iDrop = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({ transparent: true, opacity: .9 }), ND);
for (const m of [iFoam, iDrop]) { m.frustumCulled = false; m.castShadow = false; scene.add(m); }
const FOAM = Array.from({ length: NF }, (_, i) => ({ a: hash(i * 3.1) * TAU, sp: .4 + hash(i * 5.7) * 1.0, up: .7 + hash(i * 1.3) * .9, r: .05 + hash(i * 2.9) * .13, te: hash(i * 7.7) * .5 }));
const DROP = Array.from({ length: ND }, (_, i) => ({ a: hash(i * 1.7) * TAU, el: .2 + hash(i * 4.3) * 1.25, sp: 1.5 + hash(i * 8.1) * 3.5, r: .012 + hash(i * 6.2) * .025 }));
for (let i = 0; i < ND; i++) { _c.setHSL((DROP[i].a / TAU + DROP[i].el * .2) % 1, .85, .66); iDrop.setColorAt(i, _c); }
const splatTex = canvasTex(256, 256, (g) => { g.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 18; i++) { g.beginPath(); g.arc(128 + (hash(i) - .5) * 160, 128 + (hash(i + 3) - .5) * 160, 8 + hash(i + 6) * 30, 0, TAU); g.fill(); } });
const splats = []; for (let i = 0; i < 26; i++) { const m = mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: splatTex, transparent: true, opacity: 0, depthWrite: false }), V(-2.7 + hash(i + 2) * 5.4, -.2 + hash(i + 8) * 10, .03), door, false); m.scale.setScalar(.6 + hash(i + 5) * .9); splats.push({ m, t: hash(i + 9), x: m.position.x, y: m.position.y }); }
const puffs = Array.from({ length: 14 }, () => sprite('#ffffff', 0, .2, false));
const steam = Array.from({ length: 10 }, () => sprite('#ffffff', 0, .3, false));
const flash = new THREE.PointLight('#ffffff', 0, 14, 1.2); scene.add(flash);
const rainbow = sprite('#ffffff', 0, 4, true);
const flood = sprite('#fff4d6', 0, 12, true); const floodLight = new THREE.PointLight('#fff1d8', 0, 30, 1.2); scene.add(floodLight);

// ———————————————————————————— the X-ray studio ————————————————————————————
const XR = V(60, 0, 0), XS = 2.4;
const xrGrid = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#071a33'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(90,200,255,.25)'; g.lineWidth = 2; for (let i = 0; i <= w; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); } });
xrGrid.wrapS = xrGrid.wrapT = THREE.RepeatWrapping; xrGrid.repeat.set(8, 14);
const xrBack = mesh(new THREE.PlaneGeometry(30, 52), new THREE.MeshBasicMaterial({ map: xrGrid }), V(XR.x, 6, XR.z - 6), scene, false);
const xrMat = new THREE.MeshStandardMaterial({ color: '#7fe3ff', transparent: true, opacity: .14, depthWrite: false, side: THREE.DoubleSide, emissive: '#1d6b8c', emissiveIntensity: .5, roughness: .3 });
const xrLine = new THREE.MeshBasicMaterial({ color: '#c8fbff' });
const xDent = makeCan({ dome: true, bodyMat: xrMat, domeMat: xrMat, lidMat: std('#5fb8ac') }), xFlat = makeCan({ bodyMat: xrMat, lidMat: chrome });
for (const r of [xDent, xFlat]) { r.G.scale.setScalar(XS); r.tab.material = alu; }
xFlat.disc.visible = false; xFlat.cap.material = xrMat;
const XD = XR.clone().add(V(-1.12, 0, 0)), XF = XR.clone().add(V(1.12, 0, 0));
const xOutline = (pts) => { const c = new THREE.CatmullRomCurve3(pts); return new THREE.TubeGeometry(c, 80, .012, 6, false); };
function profile3(dome, b) {   // the cross-section outline (x = r, y), left and right halves joined across the bottom
  let P;
  if (dome) P = P_DOME.slice(0, -1); else { P = []; for (let k = 0; k <= 8; k++) { const r = .3 * k / 8; P.push([r, -.3 * b * (1 - (r / .3) ** 2)]); } P.push(...P_FLAT.slice(2, -1)); }
  const right = P.map(p => V(p[0], p[1], 0)), left = right.slice(1).reverse().map(v => V(-v.x, v.y, 0));
  return [...left, ...right];
}
const xdLine = mesh(xOutline(profile3(true, 0)), xrLine, null, xDent.up, false);
let xfLine = mesh(xOutline(profile3(false, 0)), xrLine, null, xFlat.up, false), xfLineB = -1;
const NB = 80;
const iBub = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshStandardMaterial({ color: '#e6fbff', transparent: true, opacity: .8, roughness: .1, emissive: '#3aa6d6', emissiveIntensity: .6 }), NB * 2);
iBub.frustumCulled = false; scene.add(iBub);
const BUB = Array.from({ length: NB * 2 }, (_, i) => ({ r: Math.sqrt(hash(i * 2.3)) * .3, a: hash(i * 3.7) * TAU, y: .22 + hash(i * 5.1) * .68, s: .018 + hash(i * 6.6) * .024, ph: hash(i * 9.2) * TAU }));
const NA = 26;
const arrowGeo = (() => { const s = new THREE.CylinderGeometry(.018, .018, .1, 8); s.translate(0, .05, 0); const h = new THREE.ConeGeometry(.045, .07, 10); h.translate(0, .135, 0);
  const g = new THREE.BufferGeometry(); const a = s.toNonIndexed(), b = h.toNonIndexed(); const pos = new Float32Array([...a.attributes.position.array, ...b.attributes.position.array]);
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.computeVertexNormals(); return g; })();
const iArr = new THREE.InstancedMesh(arrowGeo, new THREE.MeshBasicMaterial({ color: '#ff3b30' }), NA * 2); iArr.frustumCulled = false; scene.add(iArr);

// ———————————————————————————— the stack (a clean demo set) ————————————————————————————
const STK = V(60, 0, 40);
mesh(new THREE.PlaneGeometry(30, 52), new THREE.MeshBasicMaterial({ map: xrGrid }), V(STK.x, 6, STK.z - 6), scene, false);
const stackCans = ['#e8413c', '#ffd23a', '#9be23c', '#8d5cf6'].map(c => makeCan({ dome: true, label: resLabelTex, col: new THREE.Color(c) }));
const stkFloor = mesh(new THREE.CylinderGeometry(1.4, 1.4, .12, 40), std('#2a3d5e', { roughness: .4, metalness: .3 }), V(STK.x, -.06, STK.z), scene);

// ———————————————————————————— recycling: truck, crusher and furnace, molten river, stamp ————————————————————————————
const truck = new THREE.Group(); scene.add(truck);
const truckGreen = phys('#2fa84f', { roughness: .3, clearcoat: .6 });
const recTex = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#2fa84f'; g.fillRect(0, 0, w, h); g.strokeStyle = '#ffffff'; g.fillStyle = '#ffffff'; g.lineWidth = 22; g.lineCap = 'round';
  for (let k = 0; k < 3; k++) { const a0 = k * TAU / 3 - Math.PI / 2 + .25, a1 = a0 + TAU / 3 - .5; g.beginPath(); g.arc(256, 128, 76, a0, a1); g.stroke(); const ax = 256 + Math.cos(a1) * 76, ay = 128 + Math.sin(a1) * 76, ta = a1 + Math.PI / 2;
    g.beginPath(); g.moveTo(ax + Math.cos(ta) * 34, ay + Math.sin(ta) * 34); g.lineTo(ax + Math.cos(ta + 2.3) * 30, ay + Math.sin(ta + 2.3) * 30); g.lineTo(ax + Math.cos(ta - 2.3) * 30, ay + Math.sin(ta - 2.3) * 30); g.fill(); } });
mesh(new THREE.BoxGeometry(5.0, 2.4, 2.6), [truckGreen, truckGreen, truckGreen, truckGreen, std('#ffffff', { map: recTex }), truckGreen], V(-.8, 1.9, 0), truck);
mesh(new THREE.BoxGeometry(1.9, 2.2, 2.4), truckGreen, V(2.6, 1.7, 0), truck); mesh(new THREE.BoxGeometry(.05, .9, 1.9), std('#9fd6ff', { metalness: .3, roughness: .1 }), V(3.56, 2.1, 0), truck);
for (const [x, z] of [[-2.4, 1.25], [-2.4, -1.25], [2.4, 1.25], [2.4, -1.25]]) { const w = mesh(new THREE.CylinderGeometry(.62, .62, .4, 18), std('#1b1d22'), V(x, .62, z), truck); w.rotation.x = Math.PI / 2; }
const truckLoad = []; for (let i = 0; i < 9; i++) { const m = mesh(new THREE.BoxGeometry(.7, .22, .7), std(PAL[i % PAL.length], { metalness: .4, roughness: .4 }), V(-2.6 + (i % 3) * .85, 3.2, -.8 + Math.floor(i / 3) * .8), truck); m.rotation.set(hash(i) * .5, hash(i + 2) * 3, hash(i + 4) * .4); truckLoad.push(m); }
const FAC = V(120, 0, 0);
const plantMat = std('#3a3f4a', { metalness: .6, roughness: .45 });
mesh(new THREE.BoxGeometry(14, .4, 10), plantMat, V(FAC.x, -.2, FAC.z));
const press = mesh(new THREE.BoxGeometry(1.4, .8, 1.4), std('#8a93a3', { metalness: .8, roughness: .3 }), V(FAC.x - .75, 3, FAC.z), scene);
const pressRod = mesh(new THREE.CylinderGeometry(.25, .25, 6, 14), std('#c0c6d0', { metalness: 1, roughness: .2 }), V(FAC.x - .75, 6.5, FAC.z), scene);
const bale = mesh(new THREE.BoxGeometry(.8, .8, .8, 4, 4, 4), std('#d8dde5', { metalness: .9, roughness: .35 }), V(FAC.x - .75, .4, FAC.z), scene);
{ const p = bale.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) * (1 + (hash(i) - .5) * .12), p.getY(i) * (1 + (hash(i + 3) - .5) * .12), p.getZ(i) * (1 + (hash(i + 6) - .5) * .12)); bale.geometry.computeVertexNormals(); }
const moltenTex = canvasTex(256, 512, (g, w, h) => { for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 4) { const v = .5 + .5 * Math.sin(x * .05 + Math.sin(y * .03) * 3) * Math.sin(y * .021 + x * .013); g.fillStyle = `rgb(255,${Math.round(120 + 120 * v)},${Math.round(40 + 160 * v * v)})`; g.fillRect(x, y, 4, 2); } });
moltenTex.wrapS = moltenTex.wrapT = THREE.RepeatWrapping;
const furnace = mesh(new THREE.CylinderGeometry(.75, .75, .3, 32), new THREE.MeshBasicMaterial({ map: moltenTex }), V(FAC.x + .9, .05, FAC.z), scene, false);
mesh(new THREE.TorusGeometry(.8, .14, 12, 40).rotateX(Math.PI / 2), plantMat, V(FAC.x + .9, .15, FAC.z));
const furnLight = new THREE.PointLight('#ff8a2a', 0, 14, 1.4); furnLight.position.set(FAC.x + .9, 1.6, FAC.z); scene.add(furnLight);
const RIV = V(120, 0, 40);
const river = mesh(new THREE.PlaneGeometry(2.2, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: moltenTex }), V(RIV.x, .05, RIV.z - 10), scene, false); moltenTex.repeat.set(1, 4);
for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(.6, .8, 40), plantMat, V(RIV.x + s * 1.4, .2, RIV.z - 10));
mesh(new THREE.PlaneGeometry(40, 60).rotateX(-Math.PI / 2), std('#1d2027', { roughness: .9 }), V(RIV.x, -.2, RIV.z - 10));
const rivLight = new THREE.PointLight('#ff9a3a', 0, 18, 1.2); rivLight.position.set(RIV.x, 2.5, RIV.z); scene.add(rivLight);
const sparks = Array.from({ length: 24 }, (_, i) => ({ s: sprite('#ffcf6a', 0, .12), ph: hash(i * 3), x: (hash(i * 5) - .5) * 1.6 }));
const STP = V(120, 0, 80);
mesh(new THREE.BoxGeometry(8, .5, 5), plantMat, V(STP.x, -.25, STP.z));
const sheet = mesh(new THREE.BoxGeometry(6, .03, 1.6), std('#dfe4ec', { metalness: 1, roughness: .22 }), V(STP.x, .015, STP.z), scene);
const stampHead = mesh(new THREE.CylinderGeometry(.55, .55, 1.2, 32), std('#8a93a3', { metalness: .9, roughness: .3 }), V(STP.x, 3, STP.z), scene);
const stampCan = makeCan({ dome: true, bodyMat: chrome, bolt: true });

// ———————————————————————————— lights ————————————————————————————
const hemi = new THREE.HemisphereLight('#3b5a9a', '#12141c', .5); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffb56a', 0); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .02;
Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: .5, far: 60 }); scene.add(sun); scene.add(sun.target);
const fill = new THREE.DirectionalLight('#a8c4ff', .25); fill.position.set(6, 5, 10); scene.add(fill);
const spot = new THREE.SpotLight('#fff2cf', 0, 9, .32, .5, 1.2); scene.add(spot); scene.add(spot.target);   // the spotlight on Flatty, the light in Dent's dome

// ———————————————————————————— shots ————————————————————————————
const SHOTS = []; const shot = (t0, t1, name, cam) => SHOTS.push({ t0, t1, name, cam });
const C = (p, l, fov = 40, focus, aper = 3, shake = 0) => ({ pos: p, look: l, fov, focus: focus ?? p.distanceTo(l), aper, shake });
const ECU = (p, k = 0, sh = 0) => C(p.clone().add(V(1.0 - .1 * k, .45, 1.9 - .2 * k)), p.clone().add(V(-.05, .85, 0)), 48, 2.1 - .2 * k, 4, sh);   // low, close, from the front right
shot(0, T.boom0, 'hook', t => ECU(TRAYP, seg(t, 0, 2), .2 + .9 * seg(t, 0, 2)));
shot(T.boom0, T.card, 'boom', t => { const c = ECU(TRAYP, 1, t < T.frz ? 2.5 : 0); if (t >= T.frz) { const k = ss(seg(t, T.frz, T.card)); c.pos.add(V(.05 * k, -.06 * k, .25 + .1 * k)); c.look.add(V(0, .25 + .05 * k, 0)); c.fov = 50; c.focus = 1.4; c.aper = 2; } return c; });
shot(T.night, T.crane, 'street', t => { const k = eio(seg(t, T.night, T.crane)); return C(LV(V(2.8, 1.2, 31), V(-.2, 5.0, 3.4), k), LV(V(.4, 4.4, 0), V(-.4, 5.2, 0), k), lerp(44, 46, k), lerp(30, 3.4, k), 1.0); });
shot(T.crane, T.door, 'crane', t => { const k = eio(seg(t, T.crane, T.door)); const y = lerp(.4, 7.7, k); return C(V(.65, y, 5.2), V(.15, y + .5, 0), 50, 5.0, 1.4); });   // ends on rows A–B and the vent mist, under the WELCOME sticker
shot(T.door, 10.2, 'door', t => C(V(2.0, 4.9, .7), V(-.6, 5.9, 2.3), 50, 3.0, 1.8));
shot(10.2, T.wake, 'land', t => C(V(1.4, 5.25, 2.5), V(-.7, 5.0, 1.3), 44, 2.4, 3.5, t < 10.8 ? 0 : .6 * Math.exp(-(t - 10.62) * 6)));
shot(T.wake, T.spin, 'wake', t => C(V(0, 5.0, 9.6), V(0, 4.85, 0), 46, 8.3, 1.2));
shot(T.spin, T.tip, 'spin', t => { const k = ss(seg(t, 13.1, 13.7)); return C(LV(V(1.3, 5.3, 2.5), V(.35, 4.75, 2.55), k), LV(V(-.7, 5.05, 1.35), V(-.7, 4.95, 1.35), k), 42, lerp(2.3, 1.5, k), 4); });
shot(T.tip, T.laugh, 'tip',t => C(V(-1.45, 4.55, 3.9), V(-1.85, 4.9, 1.5), 40, 2.45, 2.5));
shot(T.laugh, T.blush, 'laugh', t => C(V(1.4, 5.7, 6.4), V(1.3, 5.65, .4), 40, 6.0, 1.5));
shot(T.blush, T.pose, 'blush', t => C(V(-1.55, 5.3, 2.95), V(-2.05, 5.05, 1.4), 40, 1.65, 4));
shot(T.pose, T.sunrise, 'pose',t => { const k = ss(seg(t, T.pose, T.sunrise)); return C(V(-.5 + .1 * k, 4.3, 4.75 - .2 * k), V(-.7, 5.75, 1.5), 40, 3.4, 2); });
shot(T.sunrise, T.thermo, 'timelapse', t => C(V(1.75, 5.3, .9), V(-1.0, 10.5, 16), 56, 14, .8));
shot(T.thermo, T.sweat, 'thermo', t => { const k = seg(t, T.thermo, T.sweat); return C(V(2.65, 4.1, 7.0 - .3 * k), V(2.45, 4.05, 2.62), 40, 4.3 - .3 * k, 3); });
shot(T.sweat, T.fan, 'sweat', t => C(V(1.55, 5.3, 4.7), V(1.4, 5.1, .5), 38, 4.2, 2.5));
shot(T.fan, T.xray, 'fan',t => C(V(-.45, 5.4, 3.6), V(-.7, 5.15, 1.4), 40, 2.2, 3));
const XCAM = t0 => t => { const k = ss(seg(t, t0 + 1.2, t0 + 2.0)); return C(LV(XR.clone().add(V(0, 1.1, 10.6)), XR.clone().add(V(0, .8, 8.9)), k), LV(XR.clone().add(V(0, .95, 0)), XR.clone().add(V(0, .7, 0)), k), 34, lerp(10.6, 8.9, k), .2); };
shot(T.xray, T.brace, 'xray', XCAM(T.xray));
shot(T.brace, T.bump, 'brace',t => C(V(2.2, 5.4, 4.8), V(-.5, 5.0, .5), 46, 5.0, 1.4));
shot(T.bump, T.xray2, 'bump',t => C(V(.1, 4.95, 3.4), V(-.7, 4.95, 1.4), 40, 2.15, 3));
shot(T.xray2, T.roll, 'xray2', XCAM(T.xray2 - .6));
shot(T.roll, T.fall, 'roll',t => C(V(.35, 4.85, 3.4), V(-.7, 5.0, 1.6), 44, 2.1, 3));
const FC = t => { const p = fallPos(t); return C(p.clone().add(V(.85, .35, 3.0)), p.clone().add(V(0, .05, 0)), 46, 3.1, 1.8, .3); };
shot(T.fall, 39.8, 'pinball1', FC);
shot(39.8, T.drop, 'pinball2', FC);
shot(T.drop, T.ecu, 'tray', t => C(V(.75, -.7, 3.55), V(-.35, -.85, 1.75), 40, 2.15, 3, t < 42.4 ? 1.2 * Math.exp(-(t - T.drop) * 6) : 0));
shot(T.ecu, T.boom, 'ecu', t => ECU(TRAYP, seg(t, T.ecu, T.boom), .5 + .9 * seg(t, T.ecu, T.boom)));
shot(T.boom, T.after, 'boomwide', t => C(V(0, 4.4, 21.5), V(0, 4.2, 0), 42, 21, .4, t < 45.6 ? 2.0 * Math.exp(-(t - T.boom) * 3) : 0));
shot(T.after, T.truth, 'after',t => C(V(.6, -.8, 3.45), V(-.35, -1.05, 1.75), 40, 1.95, 3));
shot(T.truth, T.dome, 'rows', t => { const k = seg(t, T.truth, T.dome); return C(V(0, 4.9, 11.2 - .5 * k), V(0, 4.6, 0), 44, 9, .8); });
shot(T.dome, T.stack, 'dome', t => C(V(-1.75, 4.95, 3.95), V(-2.05, 4.95, 1.65), 34, 2.3, 2.5));
shot(T.stack, T.truck, 'stack', t => C(STK.clone().add(V(0, 2.1, 7.8)), STK.clone().add(V(0, 1.75, 0)), 40, 7.8, .6));
shot(T.truck, T.crush, 'truck',t => { const x = truckX(t); return C(V(x + 2.0, 3.4, 15.5), V(x - .4, 1.4, 9), 44, 7, 1); });
shot(T.crush, T.molten, 'crush',t => C(FAC.clone().add(V(.1, 1.7, 4.7)), FAC.clone().add(V(.1, .8, 0)), 46, 4.8, 1.5));
shot(T.molten, T.stamp, 'molten', t => { const k = seg(t, T.molten, T.stamp); return C(RIV.clone().add(V(.5, 1.3, 3.5 - 1.2 * k)), RIV.clone().add(V(0, .1, -6)), 50, 5, 1.2); });
shot(T.stamp, T.back, 'stamp', t => C(STP.clone().add(V(.4, 1.6, 4.6)), STP.clone().add(V(0, .85, 0)), 40, 4.8, 1.5));
shot(T.back, T.tap, 'newF',t => C(V(.95, 4.85, 3.5), V(.7, 4.98, 1.6), 38, 1.95, 3));
shot(T.tap, T.sq, 'tap', t => { const x = lerp(.28, .55, ss(seg(t, 63.4, 63.9))); return C(V(x + .05, 5.2, 4.3), V(x, 5.0, 1.5), 60, 2.75, 2.5); });   // both cans whole, then follow Flatty's hop
shot(T.sq, T.sqPose, 'square', t => C(V(.3, 5.4, 11.5), V(-.4, 5.6, 1.0), 44, 10.5, .8));
shot(T.sqPose, T.stare, 'sqPose', t => C(V(-.35, 5.2, 3.55), V(-.7, 5.0, 1.45), 44, 2.15, 3));
shot(T.stare, T.sqBulge, 'stare', t => C(V(0, 5.0, 8.6), V(0, 4.95, 0), 50, 7.3, 1.2));
shot(T.sqBulge, T.loop, 'sqBulge',t => C(V(-.3, 5.12, 3.3), V(-.7, 5.0, 1.45), 40, 1.9, 3));
shot(T.loop, 72.01, 'loop', t => ECU(V(-.7, 4.6, WALKZ), 0, .3));
const NOPUSH = new Set(['loop', 'pinball1', 'pinball2', 'street', 'crane', 'truck', 'boom']);
const shotAt = t => SHOTS.find(s => t >= s.t0 && t < s.t1) ?? SHOTS[SHOTS.length - 1];

// ———————————————————————————— motion paths ————————————————————————————
// the arm brings Flatty (8.6–10.6), the new Flatty (59.6–60.7) and Square (65.2–66.7)
const ARMP = (spot, t0) => t => { const out = spot.clone().add(V(.4, 4.6, 6.2)), above = spot.clone().add(V(0, 1.6, .25)), at = spot.clone().add(V(0, 1.02, 0));
  const k1 = eio(seg(t, t0, t0 + 1.2)), k2 = eio(seg(t, t0 + 1.2, t0 + 1.9)), k3 = eio(seg(t, t0 + 2.3, t0 + 3.3));
  const g = k2 > 0 ? LV(above, at, k2) : LV(out, above, k1); return k3 > 0 ? LV(at, out, k3) : g; };
const armF = ARMP(FL0, 8.6), armN = ARMP(NEWF, 59.0), armS = ARMP(FL0, 65.0);
// the pinball fall: bounce points (t, x, y, z)
const FALL = [[T.fall, -.7, 4.4, 2.05], [38.0, -.05, 3.15, 2.05], [38.45, .35, 2.9, 2.42], [39.0, .25, 2.95, 1.95], [39.55, .9, 1.6, 2.42], [40.2, 1.25, 1.2, 2.0], [40.75, .6, .75, 2.4], [41.3, .1, -.05, 2.1], [T.drop, TRAYP.x, TRAYP.y + .45, TRAYP.z]];
function fallPos(t) { for (let i = 0; i < FALL.length - 1; i++) { const a = FALL[i], b = FALL[i + 1]; if (t <= b[0] || i === FALL.length - 2) { const u = clamp((t - a[0]) / (b[0] - a[0])); const h = .35 * Math.sin(Math.PI * u) * (b[2] > a[2] ? .3 : 1);
  return V(lerp(a[1], b[1], u), lerp(a[2], b[2], u) + h, lerp(a[3], b[3], u)); } } return V(TRAYP.x, TRAYP.y, TRAYP.z); }
const BOUNCES = FALL.slice(1, -1).map(f => f[0]);
const truckX = t => lerp(-9, 7, seg(t, T.truck - .2, T.crush + .1));
const day = t => t < T.card ? 1 : t < T.sunrise ? 0 : t < 22 ? ss(seg(t, 20.15, 21.9)) : t < T.back ? 1 : 0;
const morning = t => t >= T.back ? 1 : 0;
const ledOn = t => t < T.card ? 0 : t < T.off ? 1 : t < T.off + .18 ? (Math.sin(t * 80) > 0 ? 1 : 0) : t < T.back ? 0 : 1;

// ———————————————————————————— the state of the world at time t ————————————————————————————
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3();
let texts = [];
function flattyState(t) {   // the original Flatty (flat bottom)
  const s = { pos: FL0.clone(), yaw: 0, tx: 0, tz: 0, sq: 1, bulge: 0, tab: .35, eyes: { lid: .3, lx: 0, ly: 0 }, vis: true, wob: 0 };
  if (t < T.door + .3) { s.vis = false; return s; }
  if (t < T.place) { const g = armF(t); s.pos = g.clone().add(V(0, -1.02, 0)); s.tz = .05 * Math.sin(t * 5); s.yaw = Math.PI * (1 - ss(seg(t, 9.6, 10.4))); s.eyes = { lid: .15, lx: .3 * Math.sin(t * 2) }; s.tab = 1.0; return s; }
  if (t < T.spin) { const k = t - T.place; s.pos.y += Math.max(0, .22 - k * 2.6) ; s.sq = 1 + jelly(t, T.place + .09, .22, 26, 6); s.eyes = { lid: .25, lx: Math.sin(t * 1.6) * .6 }; s.tab = 1.2 + jelly(t, T.place + .09, .3, 30, 5); return s; }
  if (t < T.tip) { const k = eio(seg(t, T.spin, 13.15)); s.yaw = k * TAU; s.sq = 1 + .06 * Math.sin(k * Math.PI);
    const k2 = ss(seg(t, 13.2, 13.6)) * (1 - ss(seg(t, 13.85, 14.0))); s.tx = -1.05 * k2; s.eyes = { lid: .45, lx: -.2, ly: .3 }; s.tab = 1.25; return s; }
  if (t < T.laugh) { const k = ss(seg(t, T.tip, 14.6)); s.pos = LV(FL0, V(-1.22, 4.6, 1.5), k); s.tz = .45 * ss(seg(t, 14.6, 14.9)) * (1 - ss(seg(t, 15.7, 16)));
    s.tab = 1.0 + (t > 15 && t < 15.6 ? .5 * Math.abs(Math.sin((t - 15) * Math.PI * 3.4)) : 0); s.eyes = { lid: .4, lx: -.7, ly: -.2 }; s.yaw = -.5 * k; return s; }
  if (t < T.pose) { const k = ss(seg(t, T.laugh, 16.7)); s.pos = LV(V(-1.22, 4.6, 1.5), FL0, k); s.yaw = -.5 * (1 - k); s.sq = 1 + .05 * Math.sin(t * 30) * (t < 17.2 ? 1 : 0);
    s.eyes = { lid: .5, lx: -.4 }; s.tab = 1.2 + .25 * Math.sin(t * 20); return s; }
  if (t < T.sunrise) { const k = ss(seg(t, T.pose, 18.5)); s.sq = 1 + .08 * k; s.tz = -.12 * k; s.eyes = { lid: .5, lx: .2, ly: -.1 }; s.tab = 1.45; return s; }
  if (t < T.xray) { s.eyes = { lid: .45, lx: .3 * Math.sin(t) }; s.tab = .9;
    if (t > T.fan) { s.tab = 1.0 + .55 * Math.sin(t * 26); s.eyes = { lid: .55, ly: .2 }; s.tz = .04 * Math.sin(t * 13); } return s; }
  if (t < T.roll) {   // the bump: looks down, stomps on it, it pops back
    const b0 = ss(seg(t, 31.0, 33.0)) * .25; s.bulge = b0; s.eyes = { lid: 0, ly: -.9, pup: .8 }; s.tab = 1.3;
    if (t > 33.0 && t < 33.5) { const k = seg(t, 33.0, 33.5); s.pos.y += .35 * Math.sin(Math.PI * k); s.bulge = b0 * (1 - .8 * Math.sin(Math.PI * k)); }
    if (t > 33.5) { s.bulge = .25 + .2 * ss(seg(t, 33.5, 33.62)) + jelly(t, 33.6, .08, 30, 6) + .35 * ss(seg(t, 34.0, 36.0)); s.eyes = { lid: 0, pup: .55, ly: -.6 }; s.tab = 1.5; }
    s.sq = 1 + jelly(t, 33.5, .18, 26, 7); s.tz = t > 34.5 ? .08 * Math.sin(t * 7) : 0; return s; }
  if (t < T.fall) { s.bulge = 1.0; const k = seg(t, T.roll, T.fall); s.tz = .35 * Math.sin(t * 6) * (1 - ss(seg(t, 36.8, 37.0)));
    s.tx = 1.4 * ss(seg(t, 36.8, 37.3)); s.pos.z += .7 * ss(seg(t, 36.85, 37.4)); s.pos.y -= .6 * ei(seg(t, 37.0, 37.4)); s.eyes = { lid: 0, pup: .5, lx: .6 * Math.sin(t * 6) }; s.tab = 1.55; return s; }
  if (t < T.drop) { s.pos = fallPos(t); s.bulge = 1.0; s.tx = (t - T.fall) * 9; s.tz = (t - T.fall) * 4; s.eyes = { lid: 0, pup: .45, big: 1.15 }; s.tab = 1.5 + .3 * Math.sin(t * 20); return s; }
  // in the tray: wobbling like a roly-poly, then the bulge grows to bursting
  s.pos = TRAYP.clone(); const k = t - T.drop; s.bulge = 1.0 + .5 * ss(seg(t, T.ecu - .4, T.boom)); s.tz = .4 * Math.exp(-k * 1.2) * Math.sin(k * 7) + (t > T.ecu ? .1 * Math.sin(t * 9) : 0);
  s.tx = .15 * Math.exp(-k * 1.5) * Math.sin(k * 5); s.sq = 1 + jelly(t, T.drop, .25, 24, 6); s.wob = t > T.ecu ? .035 * ss(seg(t, T.ecu, T.boom)) + .012 * Math.sin(t * 70) : 0;
  s.eyes = { lid: 0, pup: .45, big: 1 + .25 * ss(seg(t, T.ecu, T.boom)), lx: .3 * Math.sin(t * 4) }; s.tab = 1.55;
  if (t >= T.boom) { const k2 = t - T.boom; s.vis = k2 < .5; s.bulge = 0; s.pos.y += 3.2 * k2 - 5 * k2 * k2 + .5; s.tz = k2 * 6; s.tx = k2 * 3; s.eyes = { lid: 0, pup: .35, big: 1.3 }; }
  return s;
}
function newFState(t) {
  const s = { pos: NEWF.clone(), yaw: 0, tx: 0, tz: 0, sq: 1, tab: .6, eyes: { lid: .2 }, vis: t >= T.back };
  if (t < T.back) { s.pos = STP.clone(); return s; }
  if (t < 60.65) { s.pos = armN(t).add(V(0, -1.02, 0)); s.eyes = { lid: .1, lx: .4 }; s.tab = 1.0; return s; }
  s.sq = 1 + jelly(t, 60.7, .18, 24, 6);
  const lk = ss(seg(t, 60.9, 61.3)) * (1 - ss(seg(t, 64.9, 65.0))); s.tx = -1.2 * lk; s.pos.z += .25 * lk; s.eyes = { lid: 0, ly: -1, pup: .7, big: 1 + .25 * ss(seg(t, 61.2, 61.4)) }; s.tab = .6 + 1.0 * ss(seg(t, 61.25, 61.4));
  if (t > T.tap) { s.tx = -1.0; s.eyes = { lid: 0, ly: -.6, lx: -.6 }; }
  if (t > T.self) { const k = t - T.self; s.tx = -1.0 * (1 - ss(seg(t, T.self, T.self + .25))); const h = Math.abs(Math.sin(k * Math.PI * 2.2)); s.pos.y += .3 * h * (k < 1.0 ? 1 : 0); s.sq = 1 + (h < .15 && k < 1 ? -.15 : 0);
    s.tab = 1.1 + .5 * Math.sin(t * 22); s.eyes = { lid: .35, ly: .2 }; }
  if (t > T.sq) { s.tab = .9; s.eyes = { lid: .2, lx: -.8 }; s.tx = 0; }
  if (t > T.stare) { s.yaw = 0; s.eyes = { lid: .1, lx: 0, ly: 0, big: 1.1 }; }
  return s;
}
function dentState(t) {
  const s = { pos: DENT0.clone(), yaw: .2, tx: 0, tz: 0, sq: 1, tab: .3, eyes: { lid: .3, lx: .5 }, vis: true };
  if (t < T.wake) { s.eyes = { lid: 1 }; s.tab = 0; return s; }
  if (t < T.tip) { s.tab = .9 * ss(seg(t, T.wake + .35, T.wake + .5)); s.eyes = { lid: .25, lx: .8 }; return s; }
  if (t < T.laugh) { const k = ss(seg(t, 14.55, 14.95)) * (1 - ss(seg(t, 15.75, 16.0)));   // tipped onto his side: the dome faces Flatty
    s.tx = -1.0 * k; s.yaw = 0; s.pos.z += .3 * k; s.sq = 1 + jelly(t, 15.0, .05, 30, 8) + jelly(t, 15.35, .05, 30, 8); s.eyes = { lid: 0, lx: .5, pup: .7 }; s.tab = .3; return s; }
  if (t < T.pose) { s.eyes = { lid: .55, ly: -.6, lx: .2 }; s.tab = .1 * (1 - ss(seg(t, T.blush, 17.3))) ; s.sq = .96; return s; }
  if (t < T.brace) { s.eyes = { lid: .4, lx: .4 }; s.tab = .4; return s; }
  if (t < T.roll) { s.tab = 1.5; s.sq = 1.03; s.eyes = { lid: 0, lx: .6, pup: .8 }; return s; }
  if (t < T.truth) { s.eyes = { lid: 0, lx: .8, ly: -.4, pup: .7 }; s.tab = 1.2; return s; }
  if (t < T.stack) { const k = ss(seg(t, 51.0, 51.6)); s.tx = -1.3 * k; s.pos.z += .25 * k; s.yaw = 0; s.eyes = { lid: .3, ly: -.3, lx: .2 }; s.tab = 1.0; return s; }
  if (t < T.tap) return s;
  if (t < T.sq) { const k = ss(seg(t, T.tap, 62.6)) * (1 - ss(seg(t, 64.2, 64.9))); s.pos = LV(DENT0, V(-.15, 4.6, WALKZ), k); s.pos.y += .2 * Math.abs(Math.sin((t - T.tap) * Math.PI * 3)) * (k > 0 && k < 1 ? 1 : 0);
    s.tz = -.35 * ss(seg(t, 62.7, 62.9)) * (1 - ss(seg(t, 63.1, 63.3))); s.tab = .8 + (t > 62.75 && t < 63.1 ? .6 : 0); s.eyes = { lid: .4, lx: .7 }; s.yaw = .4; return s; }
  if (t > T.stare) { s.yaw = 0; s.eyes = { lid: .1, big: 1.1 }; s.tab = .8; return s; }
  s.eyes = { lid: .3, lx: .7 }; s.tab = .6; return s;
}
function placeRes(t) {
  const L = day(t), fp = flatty.G.position;
  let n = 0; const sw = []; const look = new THREE.Vector3();
  for (let i = 0; i < NR; i++) { const r = RES[i]; const p = r.p.clone(); let yaw = 0, sx = 1, sy = 1, tilt = 0, tab = .45, lid = .25, vis = true; look.set(p.x + Math.sin(r.ph * 9) * 2, p.y + .6, p.z + 6);
    const front = r.d <= 0, nearF = Math.abs(p.y - 4.6) < .1;
    if (t < T.card) { lid = .1; tab = 0; look.copy(TRAYP); sy = .97; }   // the hook: huddled, tabs down
    else if (t < T.wake) { lid = 1; tab = 0; sy = 1 + .015 * Math.sin(t * 1.5 + r.ph * 9); }   // asleep
    else if (t < T.sunrise) { const w = T.wake + (Math.abs(p.x + .7) + Math.abs(p.y - 4.6) * .6) * .12; const k = ss(seg(t, w, w + .12)); tab = lerp(0, 1.1, k) + jelly(t, w + .12, .3, 30, 6); lid = lerp(1, .15, k);
      if (t > T.spin) look.copy(fp).add(V(0, .5, 0)); if (front) yaw = Math.atan2(fp.x - p.x, 3) * .3;
      if (t > T.laugh && t < 17.6 && Math.abs(p.y - 4.6) < 2.1 && front) { const a = Math.sin(t * 34 + r.ph * 20); sy = 1 + .05 * a; tilt = .06 * a; lid = .6; tab = 1.3 + .2 * a; }
    }
    else if (t < T.brace) { tab = .7; lid = .3; if (t > T.sweat) { lid = .45; sy = 1 - .02 * Math.sin(t * 3 + r.ph * 5); } }
    else if (t < T.truth) { const w = T.brace + (hash(i) * .9) + (front ? 0 : .3); const k = ss(seg(t, w, w + .1)); tab = lerp(.7, 1.55, k); sy = 1 + .04 * k; lid = lerp(.3, 0, k); if (t > T.roll) look.copy(fallPos(clamp(t, T.fall, T.drop)));
      if (r.bump) { const tb = r.bump === 1 ? 38.0 : 40.2; const k2 = ss(seg(t, tb + .05, tb + .3)); p.x += (r.bump === 1 ? -1 : 1) * .9 * k2; tilt = .2 * jelly(t, tb, 1, 20, 5); }
      if (front && t > T.fall && t < T.drop) { const fpos = fallPos(t); const dy = Math.abs(fpos.y - p.y - .5); if (dy < 1.2) { const k3 = 1 - dy / 1.2; p.x += Math.sign(p.x - fpos.x || 1) * .25 * k3 * (r.d === 0 ? 1 : 0); } }
    }
    else if (t < T.back) { tab = 1.3; lid = .15; }
    else { tab = .9; lid = .2; if (t > T.sq) look.copy(FL0).add(V(0, .6, 0)); if (t > T.stare + .3) { look.copy(camera.position); yaw = 0; lid = .05; } else if (t > T.sq && front) yaw = Math.atan2(FL0.x - p.x, 2.5) * .5; }
    if (!vis) { _m.makeScale(0, 0, 0); iBody.setMatrixAt(i, _m); iDomeIn.setMatrixAt(i, _m); iLab.setMatrixAt(i, _m); iTab.setMatrixAt(i, _m); for (let j = 0; j < 2; j++) { iEye.setMatrixAt(i * 2 + j, _m); iPup.setMatrixAt(i * 2 + j, _m); iLid.setMatrixAt(i * 2 + j, _m); } continue; }
    _q.setFromEuler(_e.set(0, yaw, tilt)); _m.compose(p, _q, _s.set(1 / Math.sqrt(sy), sy, 1 / Math.sqrt(sy))); iBody.setMatrixAt(i, _m); iDomeIn.setMatrixAt(i, _m); iLab.setMatrixAt(i, _m);
    const cm = _m.clone();
    const tm = new THREE.Matrix4().compose(V(0, .985, .05), new THREE.Quaternion().setFromEuler(_e.set(tab, 0, 0)), V(1, 1, 1)); iTab.setMatrixAt(i, cm.clone().multiply(tm));
    for (let j = 0; j < 2; j++) { const ep = V(j ? EYE_X : -EYE_X, EYE_Y, EYE_Z); const em = cm.clone().multiply(new THREE.Matrix4().makeTranslation(ep.x, ep.y, ep.z)); iEye.setMatrixAt(i * 2 + j, em);
      const wp = ep.clone().applyMatrix4(cm); const dir = look.clone().sub(wp).normalize(); const inv = new THREE.Matrix4().copy(cm).invert(); const ld = dir.clone().transformDirection(inv); ld.z = Math.max(ld.z, .35); ld.normalize();
      iPup.setMatrixAt(i * 2 + j, lid >= .9 ? new THREE.Matrix4().makeScale(0, 0, 0) : em.clone().multiply(new THREE.Matrix4().compose(ld.clone().multiplyScalar(.086), new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), ld), V(1, 1, .45))));   // shut lids hide the pupils
      iLid.setMatrixAt(i * 2 + j, em.clone().multiply(new THREE.Matrix4().makeRotationX(lerp(-1.95, 1.45, lid)))); }
    if (front && t > T.sweat && t < T.back) sw.push({ cm, i }); }
  for (const m of [iBody, iDomeIn, iLab, iTab, iEye, iPup, iLid]) m.instanceMatrix.needsUpdate = true;
  // sweat on the front cans
  let k = 0; const sk = ss(seg(t, T.sweat, T.sweat + 1.2)) * (t < T.back ? 1 : 0);
  const byI = new Map(sw.map(o => [o.i, o.cm]));
  for (const d of SWEAT) { const cm = byI.get(d.i); if (!cm || sk <= 0) { _m.makeScale(0, 0, 0); iSweat.setMatrixAt(k++, _m); continue; }
    const yy = d.y - ((t * .05 + d.ph) % .5) * .6; const pp = V(Math.sin(d.a) * (CR + .01), Math.max(.12, yy), Math.cos(d.a) * (CR + .01)).applyMatrix4(cm); _m.compose(pp, _q.identity(), V(.8, 1.3, .8).multiplyScalar(sk)); iSweat.setMatrixAt(k++, _m); }
  // sweat on the cast (Flatty, Dent) + fill the rest
  for (const rig of [flatty, dent]) for (let j = 0; j < 15; j++) { const vis = rig.G.visible && sk > 0; const a = (hash(j * 7 + (rig === dent ? 3 : 0)) - .5) * 2.6, yy = .2 + hash(j * 3) * .6 - ((t * .05 + hash(j)) % .5) * .6;
    const pp = V(Math.sin(a) * (CR + .01), Math.max(.12, yy), Math.cos(a) * (CR + .01)); rig.G.updateMatrixWorld(true); pp.applyMatrix4(rig.up.matrixWorld); _m.compose(pp, _q.identity(), V(.8, 1.3, .8).multiplyScalar(vis ? sk : 0)); iSweat.setMatrixAt(k++, _m); }
  iSweat.count = k; iSweat.instanceMatrix.needsUpdate = true;
}
function foamAt(t, origin, scale, t0, frz, big) {   // the burst: foam and rainbow droplets, a function of time only
  const te = (frz ? SLOW(t) : t) - t0; let n = 0;
  for (let i = 0; i < NF; i++) { const f = FOAM[i], k = te - f.te * .25; if (k <= 0 || te > (big ? 3.2 : 1.6)) { _m.makeScale(0, 0, 0); iFoam.setMatrixAt(i, _m); continue; }
    const up = f.up * (big ? 9 : 3.2), out = f.sp * (big ? 2.2 : 1.1); const h = up * (1 - Math.exp(-k * 2.6)) - (big ? .9 : .5) * k * k * .6;
    const r = out * (1 - Math.exp(-k * 3)); const p = origin.clone().add(V(Math.cos(f.a) * r, Math.max(h, 0), Math.sin(f.a) * r * .5));
    const sc = f.r * scale * (big ? 2.6 : .9) * clamp(k * 6) * (1 - ss(seg(te, big ? 2.2 : 1.2, big ? 3.2 : 1.6))); _m.compose(p, _q.identity(), V(sc, sc, sc)); iFoam.setMatrixAt(i, _m); }
  for (let i = 0; i < ND; i++) { const d = DROP[i]; const k = te; if (k <= 0 || te > (big ? 2.6 : 1.6)) { _m.makeScale(0, 0, 0); iDrop.setMatrixAt(i, _m); continue; }
    const sp = d.sp * scale * (big ? 2.4 : 1), c = Math.cos(d.el), sn = Math.sin(d.el); const p = origin.clone().add(V(Math.cos(d.a) * c * sp * k, sn * sp * k * 1.3 - 4.9 * k * k * (big ? 1 : .6), Math.sin(d.a) * c * sp * k * .6));
    const sc = d.r * (big ? 2.2 : 1) * (1 - ss(seg(te, big ? 1.8 : 1.2, big ? 2.6 : 1.6))); _m.compose(p, _q.identity(), V(sc, sc, sc)); iDrop.setMatrixAt(i, _m); }
  iFoam.instanceMatrix.needsUpdate = true; iDrop.instanceMatrix.needsUpdate = true; iFoam.visible = iDrop.visible = true;
}
function xray(t) {
  const on = (t >= T.xray && t < T.brace) || (t >= T.xray2 && t < T.roll); iBub.visible = iArr.visible = on; xDent.G.visible = xFlat.G.visible = on; if (!on) return;
  const b = t < T.brace ? .12 * ss(seg(t, 29.2, 29.5)) + .12 * ss(seg(t, 29.9, 30.2)) + .1 * ss(seg(t, 30.5, 30.8))
                        : .34 + .2 * ss(seg(t, 34.2, 34.35)) + .22 * ss(seg(t, 34.75, 34.9)) + .26 * ss(seg(t, 35.3, 35.45)) + .25 * ss(seg(t, 35.7, 35.85));
  const rock = t > 35.6 ? .12 * Math.sin((t - 35.6) * 9) : 0;
  xDent.set({ pos: XD, eyes: { lid: .05, lx: .5, ly: -.3 }, tab: 1.45, sq: 1 + .006 * Math.sin(t * 40), yaw: 0 });
  xFlat.set({ pos: XF, bulge: b, tz: rock, eyes: { lid: 0, pup: .55 - .15 * b, ly: -.5, lx: -.3, big: 1 + .25 * b }, tab: 1.55, yaw: 0, wob: .01 * Math.sin(t * 60) * b });
  if (Math.abs(xfLineB - b) > .004) { xFlat.up.remove(xfLine); xfLine.geometry.dispose(); xfLine = mesh(xOutline(profile3(false, b)), xrLine, null, xFlat.up, false); xfLineB = b; }
  // bubbles: a crowd jostling inside each can
  xDent.G.updateMatrixWorld(true); xFlat.G.updateMatrixWorld(true);
  const press = t < T.brace ? .5 + .5 * seg(t, T.xray, T.brace) : 1;
  for (let i = 0; i < NB * 2; i++) { const q = BUB[i], rig = i < NB ? xDent : xFlat; const j = .02 * press; const a = q.a + Math.sin(t * 3 + q.ph) * .3;
    const lp = V(Math.cos(a) * q.r + Math.sin(t * 9 + q.ph) * j, q.y + Math.sin(t * 7 + q.ph * 2) * j, Math.sin(a) * q.r * .2); lp.applyMatrix4(rig.up.matrixWorld);
    const sc = q.s * XS * (.85 + .25 * press); _m.compose(lp, _q.identity(), V(sc, sc, sc)); iBub.setMatrixAt(i, _m); }
  iBub.instanceMatrix.needsUpdate = true;
  // arrows: out to the walls, down on the bottoms; on the dome they slide along the arch to the rim
  xDent.G.updateMatrixWorld(true); xFlat.G.updateMatrixWorld(true); let n = 0; const put = (rig, p, d, s = 1) => { const wp = p.clone().applyMatrix4(rig.up.matrixWorld); const wd = d.clone().transformDirection(rig.up.matrixWorld);
    _q.setFromUnitVectors(_up, wd); _m.compose(wp, _q, V(XS * s, XS * s, XS * s)); iArr.setMatrixAt(n++, _m); };
  const pulse = .9 + .1 * Math.sin(t * 12);
  for (const rig of [xDent, xFlat]) for (let k = 0; k < 4; k++) { const y = .3 + k * .15; put(rig, V(-.12, y, 0), V(-1, 0, 0), pulse); put(rig, V(.12, y, 0), V(1, 0, 0), pulse); }
  for (let k = 0; k < 5; k++) { const u = ((t * .55 + k / 5) % 1); const r = lerp(.03, .28, u); const y = .17 - .17 * (r / .29) ** 1.6 + .06;   // on Dent's dome, sliding outward
    const dx = (k % 2 ? 1 : -1); put(xDent, V(dx * r, y, 0), V(dx * .9, -.45 - .3 * (1 - u), 0).normalize(), .85); }
  for (let k = 0; k < 5; k++) { const x = (k - 2) * .11; put(xFlat, V(x, .3 - .05 * Math.sin(t * 10 + k), 0), V(0, -1, 0), 1.05 + .15 * b); }
  for (let k = n; k < NA * 2; k++) { _m.makeScale(0, 0, 0); iArr.setMatrixAt(k, _m); }
  iArr.instanceMatrix.needsUpdate = true;
}
function setScene(t) {
  const S = shotAt(t); const tf = t < T.card ? HOOK(t) : t;   // the hook replays the burst
  const L = day(t), M = morning(t), led = ledOn(t);
  // sky, light
  scene.background.set('#0c1730').lerp(new THREE.Color('#8ecbff'), L).lerp(new THREE.Color('#bfe0ff'), M * .9); scene.fog.color.copy(scene.background);
  if (['crush', 'molten', 'stamp'].includes(S.name)) { scene.background.set('#1c1612'); scene.fog.color.set('#1c1612'); }
  const studio = ['xray', 'xray2', 'stack'].includes(S.name); ground.visible = !studio; if (studio) { scene.background.set('#071a33'); scene.fog.color.set('#071a33'); }
  hemi.color.set('#3b5a9a').lerp(new THREE.Color('#ffe2b8'), L).lerp(new THREE.Color('#e2ecff'), M); hemi.groundColor.set('#12141c').lerp(new THREE.Color('#6a4a32'), L); hemi.intensity = .32 + .4 * L + .3 * M;
  sun.intensity = (2.8 * L + 1.6 * M) * (S.name === 'dome' ? .4 : 1); sun.color.set('#ffb15e').lerp(new THREE.Color('#ffe8cc'), M);
  const tl = seg(t, T.sunrise, 21.9); skySun.position.set(-4, lerp(-6, 30, ss(tl)), 40); skySun.material.opacity = L > 0 ? .95 : 0; skyHalo.position.copy(skySun.position); skyHalo.material.opacity = .5 * L;
  if (M) { skySun.position.set(-20, 12, 40); skySun.material.opacity = .7; skyHalo.material.opacity = .25; }
  stars.forEach(s => s.material.opacity = (1 - L) * (1 - M) * .7);
  lampLight.intensity = (1 - L) * (1 - M) * 14; lampGlow.material.opacity = (1 - L) * (1 - M) * .9;
  redraw(bldTex, 1 - L);
  ledMat.color.set('#8fd4ff').multiplyScalar(.2 + .8 * led); leds.forEach(l => l.intensity = 4.5 * led);
  mist.forEach((m, i) => { const k = (t * .12 + m.ph) % 1; m.s.position.set(m.x + Math.sin(t * .5 + i) * .3, 9.7 - k * 4, -2.6 + k * 2.4); m.s.scale.setScalar(m.r * (1 + k)); m.s.material.opacity = led * .16 * Math.sin(Math.PI * k) * (t < T.off || t > T.back ? 1 : 0); });
  // thermometer
  const temp = t < T.card ? 49 : t < T.thermo ? 4 : t < T.sweat ? lerp(4, 25, ss(seg(t, 22.4, 23.1))) + lerp(0, 24, ss(seg(t, 23.2, 24.0))) : t < T.back ? 49 : 6;
  if (thermoTex.userData.last !== Math.round(temp)) { redraw(thermoTex, temp); thermoTex.userData.last = Math.round(temp); }
  dew.visible = t > T.card && t < T.off;
  // door
  const dOpen = Math.max(ss(seg(t, 8.45, 9.1)) * (1 - ss(seg(t, 10.95, 11.6))), ss(seg(t, 58.9, 59.5)) * (1 - ss(seg(t, 61.0, 61.6))), ss(seg(t, 64.9, 65.5)) * (1 - ss(seg(t, 66.9, 67.5))));
  door.rotation.y = -1.75 * dOpen; flap.visible = true;
  flood.position.set(-.5, 7, 9); flood.material.opacity = .3 * dOpen; floodLight.position.set(0, 6.5, 6); floodLight.intensity = 22 * dOpen;
  // the arm
  if (t > 8.5 && t < 11.0) setArm(armF(t), t > T.place ? 1 : 0, true); else if (t > 58.9 && t < 61.6) setArm(armN(t), t > 60.65 ? 1 : 0, true); else if (t > 64.9 && t < 67.5) setArm(armS(t), t > 66.6 ? 1 : 0, true); else setArm(V(0, 0, 0), 0, false);
  // the cast
  const fs = flattyState(tf); flatty.set(fs);
  if (t >= T.after && t < T.truck) { flatty.G.visible = false; crumpled.G.visible = true; crumpled.G.position.copy(TRAYP).add(V(0, 0, 0)); crumpled.G.rotation.set(.05, .4, -.08); crumpled.tabG.rotation.x = .5 + .35 * Math.sin(t * 5) * Math.exp(-(t - T.after) * .5); }
  else crumpled.G.visible = false;
  if (t < T.card && t >= T.boom0) foamAt(t, TRAYP.clone().add(V(0, .05, 0)), 1, T.boom0, T.frz, false);
  else if (t >= T.boom && t < T.boom + 3.3) foamAt(t, TRAYP.clone().add(V(0, .05, 0)), 1, T.boom, null, true);
  else iFoam.visible = iDrop.visible = false;
  const fl = t < T.card ? seg(t, T.boom0, T.boom0 + .03) * (1 - seg(t, T.boom0 + .05, T.boom0 + .3)) : seg(t, T.boom, T.boom + .03) * (1 - seg(t, T.boom + .05, T.boom + .45));
  flash.intensity = 80 * fl; flash.position.copy(TRAYP).add(V(0, .6, .3));
  rainbow.material.opacity = 0;
  // splats on the glass after the big burst, then drips
  const splatOn = ['boomwide', 'rows'].includes(S.name); splats.forEach(s => { const k = seg(t, T.boom + .2 + s.t * .4, T.boom + .5 + s.t * .4); s.m.material.opacity = splatOn && t > T.boom && t < T.truck ? .8 * k : 0; s.m.position.y = s.y - Math.max(0, t - T.boom - 1) * .08 * (.5 + s.t); });
  dent.set(dentState(t)); const bl = clamp(seg(t, T.blush, 17.3) * (1 - seg(t, T.pose + .4, T.pose + .8))); dent.label.material.color.copy(DENT_COL).lerp(BLUSH, bl);
  newF.set(newFState(t));
  // Square
  square.G.visible = t > 65.2; if (square.G.visible) { let p = FL0.clone(), sq = 1, yaw = 0, tab = .8, e = { lid: .4, lx: .1 };
    if (t < 66.6) p = armS(t).add(V(0, -.95, 0)); else { sq = 1 + jelly(t, 66.62, .2, 24, 6); }
    if (t > T.sqPose && t < T.stare) { yaw = eio(seg(t, T.sqPose, 67.6)) * TAU; e = { lid: .55, lx: .3 }; tab = 1.3; }
    if (t > T.stare) { yaw = 0; e = { lid: .2, big: 1 }; }
    if (t > T.sqBulge) { e = { lid: 0, pup: .55, big: 1.2, ly: -.3 }; tab = 1.5; }
    square.G.position.copy(p); square.G.rotation.y = yaw; square.up.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq)); square.tabG.rotation.x = tab; square.eyes.forEach(x => x.set(e));
    const sb = t > T.sqBulge ? .35 * ss(seg(t, 70.2, 70.35)) + .35 * ss(seg(t, 70.75, 70.9)) + .3 * ss(seg(t, 71.3, 71.45)) : 0; square.setBulge(sb);
  }
  placeRes(tf);
  xray(t);
  // the stack
  stackCans.forEach((c, i) => { const tt = T.stack + .2 + i * .62; const k = ss(seg(t, tt, tt + .35)); const y = i * .955; c.set({ pos: STK.clone().add(V(0, lerp(y + 3.2, y, ei(k)), 0)), sq: 1 + jelly(t, tt + .35, .12, 30, 8), tab: 1.0, eyes: { lid: .2, ly: i ? -.5 : .2 }, vis: t > tt - .05 && t < T.truck }); });
  // recycling
  truck.visible = t >= T.truck - .3 && t < T.crush + .2; truck.position.set(truckX(t), -2.5, 9); truck.rotation.y = 0;
  if (truck.visible) { crumpled.G.visible = true; crumpled.G.position.set(truckX(t) - 1.6, .95, 9.1); crumpled.G.rotation.set(.1, .3, .05); crumpled.tabG.rotation.x = .3; }
  const pk = seg(t, 57.15, 57.4), pu = seg(t, 57.5, 57.8); press.position.y = lerp(3.0, 1.3, ei(pk)) + (pu > 0 ? lerp(0, 1.7, eo(pu)) : 0); pressRod.position.y = press.position.y + 3.5;
  bale.visible = t > 57.38 && t < T.molten; const bk = ss(seg(t, 57.55, 57.95)); bale.position.set(lerp(FAC.x - .75, FAC.x + .9, bk), .4 + 1.0 * Math.sin(Math.PI * bk) - .9 * ei(seg(t, 57.85, 58.0)), FAC.z); bale.rotation.z = -bk * 2;
  const crushCan = t > T.crush && t < 57.4; if (crushCan) { crumpled.G.visible = true; crumpled.G.position.set(FAC.x - .75, .05, FAC.z); crumpled.G.rotation.set(0, .3, 0); crumpled.G.scale.set(1, 1 - .7 * ei(pk), 1); } else crumpled.G.scale.set(1, 1, 1);
  furnLight.intensity = t > T.crush && t < T.molten ? 26 : 0; rivLight.intensity = t > T.molten && t < T.stamp ? 30 : 0;
  moltenTex.offset.y = -t * .35; sparks.forEach((s, i) => { const k = (t * .9 + s.ph) % 1; s.s.position.set(RIV.x + s.x, .2 + k * 2.4, RIV.z - 2 - s.ph * 6); s.s.material.opacity = t > T.molten && t < T.stamp ? .9 * (1 - k) : 0; });
  const sk = seg(t, 59.1, 59.3), su = seg(t, 59.35, 59.6); stampHead.position.set(STP.x, lerp(3.0, 1.2, ei(sk)) + lerp(0, 1.6, eo(su)), STP.z); sheet.position.x = STP.x - lerp(1.5, 0, ss(seg(t, T.stamp, 59.1)));
  stampCan.set({ pos: STP.clone(), sq: lerp(.05, 1, ss(seg(t, 59.3, 59.45))) + jelly(t, 59.45, .15, 26, 7), vis: t > 59.3 && t < T.back, tab: .8, eyes: { lid: .3 }, yaw: (t - 59.3) * 3 });
  stampCan.body.material = t > 59.7 ? chrome : alu;
  // spotlight: on Flatty when he poses; inside Dent's dome for the truth
  spot.intensity = 0;
  if (t > T.spin && t < T.sunrise) { spot.intensity = 6; spot.position.copy(FL0).add(V(.3, 2.4, .4)); spot.target.position.copy(FL0).add(V(0, .4, 0)); }
  if (t > T.dome && t < T.stack) { spot.intensity = 4 * ss(seg(t, 51.0, 51.5)); spot.color.set('#ffd28a'); spot.position.copy(DENT0).add(V(.3, 1.6, 2.4)); spot.target.position.copy(DENT0).add(V(0, .3, 0)); } else spot.color.set('#fff2cf');
  // puffs of "psst" when the young cans laugh
  const LAUGH = [24, 28, 40, 44, 20, 56, 60, 36]; puffs.forEach((p, i) => { const r = RES[LAUGH[i % LAUGH.length]]; const k = ((t - T.laugh) * 2.3 + i * .37) % 1; p.position.copy(r.p).add(V(0, 1.12 + k * .6, .15)); p.scale.setScalar(.2 + k * .45); p.material.opacity = t > T.laugh && t < 17.6 ? .6 * (1 - k) : 0; });
  steam.forEach((p, i) => { const k = (t * 1.6 + i / 10) % 1; p.position.copy(TRAYP).add(V((hash(i) - .5) * .9, .05 + k * .8, -.2 + (hash(i + 2) - .5) * .4)); p.scale.setScalar(.15 + k * .4);
    const on = (t > T.ecu && t < T.boom) || (t < T.boom0); p.material.opacity = on ? .12 * (1 - k) : 0; });
  return S;
}

// ———————————————————————————— on-screen text ————————————————————————————
function textBox(lines, t, t0, t1, y, size = 74, col = '#ffffff', pop = true, shake = 0) {
  if (t < t0 || t > t1) return; const a = Math.min(clamp((t - t0) / .15), clamp((t1 - t) / .2)), s = pop ? back(seg(t, t0, t0 + .3), 2.2) : 1;
  og.save(); og.globalAlpha = a; og.translate(W / 2 + (shake ? (hash(Math.floor(t * 24)) - .5) * shake : 0), y + (shake ? (hash(Math.floor(t * 24) + 9) - .5) * shake : 0)); og.scale(s, s);
  og.font = font(size); og.textAlign = 'center'; og.textBaseline = 'middle'; og.lineJoin = 'round';
  lines.forEach((l, i) => { const yy = (i - (lines.length - 1) / 2) * size * 1.18; og.lineWidth = size * .2; og.strokeStyle = 'rgba(20,12,30,.92)'; og.strokeText(l, 0, yy); og.fillStyle = col; og.fillText(l, 0, yy); });
  og.restore(); texts.push(lines.join(' '));
}
function drawTexts(t) {
  texts = [];
  // the burst's white flash
  const fl = Math.max(seg(t, T.boom0, T.boom0 + .02) * (1 - seg(t, T.boom0 + .14, T.boom0 + .3)), seg(t, T.boom, T.boom + .02) * (1 - seg(t, T.boom + .14, T.boom + .4)));
  if (fl > 0) { og.fillStyle = `rgba(255,255,255,${fl})`; og.fillRect(0, 0, W, H); }
  textBox(['WHY DID ONLY', 'HE EXPLODE?'], t, T.frz + .04, T.card - .05, 330, 104, '#ffe14d', true, 8 * (1 - seg(t, 2.6, 3.4)) + 2);
  if (t >= T.night && t < T.night + .5) { og.fillStyle = `rgba(0,0,0,${1 - ss(seg(t, T.night, T.night + .5))})`; og.fillRect(0, 0, W, H); }
  textBox(['12 HOURS EARLIER'], t, T.night + .05, 5.75, 420, 72, '#ffffff', false);
  const xr = (t >= T.xray && t < T.brace) || (t >= T.xray2 && t < T.roll);
  if (xr) { og.fillStyle = 'rgba(200,250,255,.5)'; og.fillRect(W / 2 - 2, 150, 4, H - 300); og.save(); og.font = font(96); og.lineWidth = 18; og.textAlign = 'center'; og.textBaseline = 'middle'; og.lineJoin = 'round'; og.lineWidth = 14; og.strokeStyle = 'rgba(5,10,25,.95)';
    for (const [x, s, c] of [[W * .25, 'DOME', '#9ff3ff'], [W * .75, 'FLAT', '#ff8c7a']]) { og.strokeText(s, x, 1450); og.fillStyle = c; og.fillText(s, x, 1450); } og.restore(); texts.push('DOME', 'FLAT'); }
  textBox(['THE CURVED BOTTOM', 'HOLDS BACK THE PRESSURE.'], t, T.truth + .4, T.truck - .05, 300, 72);
  textBox(['A FLAT BOTTOM BULGES —', 'THEN BURSTS.'], t, 51.0, T.truck - .05, 520, 72, '#ff6a4d');
  textBox(['FROM RECYCLING BIN TO SHELF:', 'AS LITTLE AS 60 DAYS.'], t, 60.25, 62.65, 320, 66, '#ffffff');
  textBox(['FLIP A CAN.', 'CHECK THE DOME.'], t, 62.8, T.sq - .05, 330, 92, '#ffe14d');
  textBox(['HERE WE GO AGAIN.'], t, T.stare + .3, T.sqBulge + .8, 330, 92, '#ffe14d');
}

// ———————————————————————————— render ————————————————————————————
function render(t) {
  const S = setScene(t);
  const Cm = S.cam(t);
  if (QS.has('cam')) { const c = QS.get('cam').split(',').map(Number); Cm.pos = V(c[0], c[1], c[2]); Cm.look = V(c[3], c[4], c[5]); Cm.fov = c[6] ?? 40; Cm.aper = 0; }
  if (!NOPUSH.has(S.name)) Cm.pos = Cm.pos.clone().lerp(Cm.look, .07 * clamp((t - S.t0) / (S.t1 - S.t0)));
  const dist = Cm.pos.distanceTo(Cm.look), dr = .003 * dist, sh = (Cm.shake ?? 0) * .02, fr = Math.floor(t * 24);
  const P = Cm.pos.clone().add(V(Math.sin(t * .8) * dr + (hash(fr) - .5) * sh, Math.sin(t * 1.1 + 1) * dr * .7 + (hash(fr + 7) - .5) * sh, 0));
  camera.fov = Cm.fov; camera.position.copy(P); camera.lookAt(Cm.look); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  // the sun follows the shot; it shines in through the glass
  const f = Cm.look; sun.target.position.copy(f); sun.position.copy(f).add(M_SUN(t)); sun.target.updateMatrixWorld();
  fill.intensity = ['xray', 'xray2', 'stack'].includes(S.name) ? .9 : .25;
  post.dof.focus = Cm.focus; post.dof.aper = Cm.aper; post.dof.maxCoc = 14;
  VG.fade.value = 1;
  post.composer.render();
  og.clearRect(0, 0, W, H); drawTexts(t);
}
const M_SUN = t => morning(t) ? V(-5, 6, 9) : V(-6, 8, 10);
const EV = [
  { t: 0, type: 'room', dur: 72 },
  // the hook: groaning metal, a rising hiss, a heartbeat, BOOM, the freeze, a switch
  { t: 0, type: 'stress' }, { t: 0, type: 'creak', dur: 2.05 }, { t: 0, type: 'hiss', dur: 2.05 }, { t: 0, type: 'heart', dur: 2.05 }, { t: T.boom0, type: 'boom' }, { t: T.frz, type: 'scratch' }, { t: T.frz + .3, type: 'ring', dur: T.card - T.frz - .3 }, { t: 2.6, type: 'riser', dur: T.card - 2.6 }, { t: T.card + .05, type: 'switch' },
  // night: crickets, the fridge hum, the door, the arm, the CLANG, tabs popping up
  { t: T.night, type: 'crickets', dur: 7.9 }, { t: T.night, type: 'hum', dur: T.off - T.night }, { t: 8.45, type: 'door' }, { t: 8.7, type: 'servo', dur: 1.7 }, { t: T.place + .09, type: 'clang' },
  { t: T.wake, type: 'tabs', dur: .9 },
  // the boast
  { t: T.spin + .05, type: 'whoosh' }, { t: 13.5, type: 'ting' }, { t: 14.1, type: 'scoot' }, { t: 14.6, type: 'tipover' }, { t: 15.0, type: 'bong' }, { t: 15.35, type: 'bong' },
  { t: T.laugh, type: 'psst', dur: 1.6 }, { t: T.blush + .1, type: 'gurgle' }, { t: 18.25, type: 'ting' },
  // the power cut and the heat
  { t: T.sunrise, type: 'rise', dur: 1.0 }, { t: T.off, type: 'click' }, { t: T.off + .05, type: 'winddown' }, { t: 21.3, type: 'cicadas', dur: T.truth + 8 - 21.3 }, { t: 22.4, type: 'gauge', dur: 1.7 },
  { t: T.sweat, type: 'boil', dur: T.boom - T.sweat }, { t: T.fan, type: 'flap', dur: 1.8 },
  // the X-ray and the pressure
  { t: T.xray, type: 'scan' }, { t: T.xray, type: 'crowd', dur: 3.0 }, ...[29.25, 29.95, 30.55].map(t => ({ t, type: 'poc' })),
  ...[0, 1, 2, 3, 4].map(k => ({ t: T.brace + .1 + k * .22, type: 'cach' })), { t: 33.25, type: 'hop' }, { t: 33.55, type: 'boing' },
  { t: T.xray2, type: 'scan' }, { t: T.xray2, type: 'crowd', dur: 2.0 }, ...[34.25, 34.8, 35.35, 35.75].map(t => ({ t, type: 'poc' })), { t: 35.4, type: 'creak', dur: 1.2 },
  // the fall
  { t: T.roll, type: 'wobble', dur: 1.2 }, { t: 37.25, type: 'whoosh' }, { t: 38.0, type: 'bumper' }, { t: 38.45, type: 'keng' }, { t: 39.0, type: 'boing' }, { t: 39.55, type: 'keng' },
  { t: 40.2, type: 'bumper' }, { t: 40.75, type: 'keng' }, { t: 41.3, type: 'boing' }, { t: T.drop, type: 'clang' }, { t: T.drop + .2, type: 'wobble', dur: 1.7 },
  { t: T.ecu, type: 'creak', dur: 1.05 }, { t: T.ecu, type: 'hiss', dur: 1.05 }, { t: T.ecu, type: 'heart', dur: 1.05 }, { t: T.boom, type: 'boomBig' }, { t: T.boom + .1, type: 'fizz', dur: 2.6 }, { t: 47.7, type: 'drip' },
  // the truth, the stack
  { t: 53.55, type: 'thunk' }, { t: 54.17, type: 'snap' }, { t: 54.79, type: 'snap' }, { t: 55.41, type: 'snap' },
  // recycling
  { t: T.truck - .2, type: 'truck', dur: 1.3 }, { t: 57.16, type: 'crush' }, { t: 57.55, type: 'whoosh' }, { t: 57.95, type: 'sizzle' }, { t: T.molten, type: 'furnace', dur: 1.0 },
  { t: 59.22, type: 'stamp' }, { t: 59.7, type: 'spray', dur: .3 },
  // the new Flatty, Dent's tap, Flatty's hops
  { t: 59.0, type: 'servo', dur: 1.3 }, { t: 60.72, type: 'clink' }, { t: 61.3, type: 'tabs', dur: .15 }, { t: 62.05, type: 'hop' }, { t: 62.4, type: 'hop' }, { t: 62.85, type: 'bong' },
  { t: 63.95, type: 'bong' }, { t: 64.4, type: 'bong' }, { t: 63.6, type: 'psst', dur: 1.2 },
  // Square, the stare, the loop
  { t: 64.95, type: 'door' }, { t: 65.2, type: 'servo', dur: 1.4 }, { t: 66.62, type: 'clangSq' }, { t: T.sqPose + .05, type: 'whoosh' }, { t: 67.65, type: 'ting' }, { t: T.stare + .3, type: 'turn' },
  ...[70.25, 70.8, 71.35].map(t => ({ t, type: 'poc' })), { t: 71.4, type: 'creak', dur: .6 }, { t: 71.4, type: 'hiss', dur: .6 },
];
window.render = render; window.DUR = QS.has('dur') ? +QS.get('dur') : STORY.dur; window.TEXTS = () => texts; window.EV = EV;
window.DBG = { scene, camera, post, SHOTS, T };
render(0);
window.READY = true;
