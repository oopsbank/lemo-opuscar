// "Air Pillow" — why are chip bags full of air? (Some Crazy Thingzz · Toon on Set, 1080×1920, 24 fps, 60 s)
// Script: Kịch bản 2 (Team 2). Myth Busted #2: Gus thinks the air in chip bags is a scam and squeezes every bag flat; the party chips turn to crumbs.
// Nana races a puffy and a flat bag down the slide: the air is a pillow, and a gas that keeps chips fresh. One set: a backyard birthday party.
// Page contract: window.READY, window.render(t), window.DUR, window.TEXTS, window.EV. Debug: ?fast · ?ssaa=1.5 · ?nocap · ?dur=1 · ?thumb
import * as THREE from 'three';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { makePost } from '/core/three/post.js';
import { clamp, lerp, seg, ss, eo, eio, ei, back, hash } from '/core/lib.js';
import { makeLight } from './set.js';
import { buildYard, bowlMesh } from './yard.js';
import { makeBag, makeChip, makeCrumbs, makeHeap, makeLunchbox, flatSlab, makeWagon, makeRollingPin, makeFork } from './props.js';
import { Card } from './card.js';
import { HAIR, BACK, HAT } from './cast.js';
import { rr, spline } from './toon.js';
import { drawCaps } from './caps.js';

const W = 1080, H = 1920, QS = new URLSearchParams(location.search);
await document.fonts.load('800 92px Baloo2');
const STORY = await (await fetch('story.json')).json();

const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.getElementById('stage').appendChild(renderer.domElement);
const ov = document.getElementById('ov'), og = ov.getContext('2d');

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, W / H, .005, 400);
const SSAA = QS.has('fast') ? 1 : +(QS.get('ssaa') ?? 2);
const post = makePost(renderer, scene, camera, W, H, { ssaa: SSAA, ao: false });
post.bloom.strength = .2; post.bloom.threshold = 1.05; post.bloom.radius = .4;
const GRADE = { amt: .3, warm: .55, contrast: .22, sat: 1.12 };
// the WRONG freeze: everything goes grey except the red of the bag
const keepRed = new ShaderPass({ uniforms: { tDiffuse: { value: null }, amt: { value: 0 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
  fragmentShader: `varying vec2 vUv; uniform sampler2D tDiffuse; uniform float amt;
    void main(){ vec4 c = texture2D(tDiffuse, vUv); float l = dot(c.rgb, vec3(.2126, .7152, .0722));
      float red = smoothstep(.86, .95, (c.r - max(c.g, c.b)) / max(c.r, 1e-4)) * smoothstep(.04, .12, c.r);
      c.rgb = mix(c.rgb, vec3(l) * vec3(1.03, 1., .96), amt * (1. - red)); gl_FragColor = c; }` });
post.composer.insertPass(keepRed, 2);

const SUN = new THREE.Vector3(-.6, .5, .62).normalize();
const L = makeLight(scene, renderer, { sun: '#ffd8a8', sunI: 3.0, sky: '#bcd0ea', ground: '#7a6a48', hemiI: 1.15, envI: .55, fog: '#eadfcb' });
if (QS.has('fast')) L.sun.shadow.mapSize.set(2048, 2048);
L.skyMat.uniforms.zen.value.set('#5f9bd8'); L.skyMat.uniforms.hor.value.set('#f6dcae');
const bounce = new THREE.DirectionalLight('#ffe8cc', .4); bounce.position.set(2, 2, 3); scene.add(bounce);
const rim = new THREE.DirectionalLight('#d8e6ff', .9); rim.position.set(.8, 2.4, -3); scene.add(rim);
const Y = buildYard(scene);
const beam = new THREE.SpotLight('#fff0c8', 0, 0, .2, .7, 1.2); beam.position.set(.2, 7, 3); scene.add(beam, beam.target);   // the sunbeam that finds Nana

// —— cast ——
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const CAP = HAT.cap('#2b5aa0', '#1d3d70');
const gus = new Card(scene, { shirt: '#5b93d3', pants: '#2b3d63', shoes: '#2a2226', mustache: '#8a5a2b', hair: HAIR.side('#8a5a2b'), hat: CAP });
const nana = new Card(scene, { height: 1.55, shirt: '#7d5aa8', pants: '#5a4378', shoes: '#4a2f2a', cheeks: '#f0a0a0', glasses: true, hair: HAIR.bun('#b8b2ab'), back: BACK.bun('#b8b2ab'),
  detail: (T, lw) => { T.shape([[-15, -100], [15, -100], [21, -50], [0, -46], [-21, -50]], { fill: '#f6ecd8', lw: lw * .6, shade: () => T.fillOnly([[6, -100], [15, -100], [21, -50], [8, -48]], '#e3d5bb') }); } });
const girl = new Card(scene, { height: 1.2, headScale: 1.22, shirt: '#ffe14a', shoes: '#ff6fa8', cheeks: '#ffb0b8', hair: HAIR.puff('#5a3622'), back: BACK.puff('#5a3622'), hat: HAT.crown('#ffcc2a'), starGlasses: '#ff4fa3',
  torso: [[-15, -116], [15, -116], [19, -100], [23, -86], [35, -44], [0, -40], [-35, -44], [-23, -86], [-19, -100]],
  detail: (T, lw) => { T.shape(spline([[-13, -116], [0, -111], [13, -116], [10, -105], [0, -108], [-10, -105]], true, 4), { fill: '#ffffff', lw: lw * .5 });
    T.shape([[-36, -52], [36, -52], [37, -40], [-37, -40]], { fill: '#ffffff', lw: lw * .5 }); for (const x of [-20, -6, 8, 22]) T.dot(x, -70, Math.max(1, 2.2 * T.zoom()), '#ff9a2a'); } });
const twinSpec = flip => ({ height: 1.05, headScale: 1.3, flip, shirt: '#ffffff', pants: '#3a4a8a', shoes: '#e8432e', cheeks: '#ffb0b8', hair: HAIR.tuft('#3a2a1e'), hat: HAT.capBack('#ffcc2a', '#2bb5a8'),
  detail: (T, lw) => { for (let y = -113; y < -60; y += 9) T.fillOnly(rr(-40, y, 80, 4.5, 0), '#2b5aa0'); } });
const twinA = new Card(scene, twinSpec(false)), twinB = new Card(scene, twinSpec(true));
const dad = new Card(scene, { height: 1.9, shirt: '#3f6a4a', pants: '#3a3a44', shoes: '#2a2226', beard: '#6a4226', mustache: '#6a4226', hair: HAIR.side('#4a2f22'),
  over: (T, lw) => { T.shape([[-15, -114], [15, -114], [17, -98], [24, -92], [23, -36], [0, -34], [-23, -36], [-24, -92], [-17, -98]], { fill: '#d8342a', lw: lw * .75, shade: () => { T.fillOnly(rr(8, -116, 20, 90, 0), '#b82a22'); T.shape(rr(-10, -80, 20, 13, 2), { fill: '#c02c24', lw: lw * .45 }); } });
    T.line([[-13, -114], [-9, -124]], lw * .5); T.line([[13, -114], [9, -124]], lw * .5); T.line([[-24, -86], [-30, -84]], lw * .45); T.line([[24, -86], [30, -84]], lw * .45); } });
const auntie = new Card(scene, { height: 1.62, shirt: '#d8327a', skirt: '#ff8a1e', skirtBorder: '#ffd84a', shoes: '#c8902a', cheeks: '#f0a0a0', lips: '#c0304a', hair: HAIR.bun('#2a1a14'), back: BACK.bun('#2a1a14'),
  over: (T, lw) => { T.shape([[-21, -117], [-7, -117], [25, -78], [27, -56], [12, -56]], { fill: '#ff8a1e', lw: lw * .7, shade: () => { T.line([[-7, -117], [25, -78], [27, -56]], lw * 1.3, '#ffd84a'); T.fillOnly(rr(14, -100, 16, 50, 0), '#e8741a'); } }); } });
const dj = new Card(scene, { height: 1.76, shirt: '#a6e22e', pants: '#2a2a3a', shoes: '#f4f2ec', hair: HAIR.fringe('#2a1a14'), hat: HAT.phones('#ff4fa3'), cheeks: '#ffb0b8',
  detail: (T, lw) => { T.shape([[-22, -78], [22, -78], [20, -66], [-20, -66]], { fill: '#8cc81e', lw: lw * .5 }); T.line([[-6, -110], [-7, -92]], lw * .5); T.line([[6, -110], [7, -92]], lw * .5); } });
const cards = [gus, nana, girl, twinA, twinB, dad, auntie, dj];
const SUN_TINT = new THREE.Color(1.05, 1.0, .92), SHADE_TINT = new THREE.Color(.95, .93, .96);
const ray = new THREE.Raycaster();
function sunlit(p, dir) { ray.set(p, dir); ray.far = 20; ray.camera = camera; const hits = ray.intersectObjects(scene.children, true).filter(h => h.object.castShadow && h.object.visible && h.object.isMesh && !cards.some(c => c.group === h.object.parent)); return hits.length ? 0 : 1; }
const LV = (a, b, u) => a.clone().lerp(b, u);

// —— props ——
const NEWBAG = () => { const b = makeBag(); scene.add(b.group); return b; };
const BAG = NEWBAG();                           // Gus's bag: the hook, the scam, the loop
const MB = [0, 1, 2, 3].map(NEWBAG);            // the squash montage
const FLAT = NEWBAG(), TFLAT = NEWBAG(), NBAG = NEWBAG();   // the flat bag poured at the party · the flat one in the slide test · Nana's puffy one
const TW = [0, 1].map(NEWBAG);                  // the twins' flat bags (crumbs)
const PB = [0, 1, 2].map(NEWBAG);               // puffy bags passed round at the end
const PILE = Array.from({ length: 8 }, NEWBAG); // the pillow pile
const GIANT = makeBag({ scale: 7 }); scene.add(GIANT.group);
const IN0 = V(40, 1.3, 0), INNER = makeBag({ scale: 9 }); scene.add(INNER.group); INNER.group.position.copy(IN0);   // the inside of a bag, nine times life size
const CUT = NEWBAG(); CUT.group.position.copy(IN0);   // the cutaway inserts: a squashed bag in the lunchbox, front face removed
const BOXFLOOR = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.2), new THREE.MeshStandardMaterial({ color: '#2f7fd8', roughness: .4, metalness: .2 })); BOXFLOOR.rotation.x = -Math.PI / 2; BOXFLOOR.position.copy(IN0).add(V(0, -.012, 0)); BOXFLOOR.receiveShadow = true; scene.add(BOXFLOOR);
const BAGS = [BAG, ...MB, FLAT, TFLAT, NBAG, ...TW, ...PB, ...PILE, GIANT, INNER, CUT];
const SLABS = Array.from({ length: 12 }, () => { const m = flatSlab(); scene.add(m); return m; });
const CH = Array.from({ length: 24 }, (_, i) => { const c = makeChip(.027 * (.85 + hash(i + 3) * .3), i); scene.add(c); return c; });
const CHB = Array.from({ length: 6 }, (_, i) => { const c = makeChip(.25 * (.85 + hash(i + 7) * .3), i + 40); scene.add(c); return c; });   // chips at 9× for the inside shots
const CR = makeCrumbs(900, .0045); scene.add(CR); const CRU = CR.userData;
const HEAP = [0, 1, 2].map(() => { const h = makeHeap(.075); scene.add(h); return h; });
const BWL = ['#2bb5a8', '#2bb5a8', '#ff8ac0', '#7d5aa8'].map(c => { const b = bowlMesh(c, .1); scene.add(b); return b; });   // [1] the test's crumbs bowl: teal like the girl's, so golden crumbs show in it
const LB = makeLunchbox(); scene.add(LB);
const WG = makeWagon(); scene.add(WG);
const RP = makeRollingPin(); scene.add(RP);
const FORK = makeFork(); scene.add(FORK);
const inLight = new THREE.PointLight('#ffe2b0', 0, 7, 1.4); inLight.position.copy(IN0).add(V(0, 1.0, 0)); scene.add(inLight);
// Gus's eye at the mouth of the bag (seen from inside): a toon eye on a plane
const EYE = (() => { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
  g.fillStyle = '#fbf7ef'; g.beginPath(); g.ellipse(256, 300, 250, 240, 0, 0, 7); g.fill();
  g.fillStyle = '#e2d6c6'; g.beginPath(); g.ellipse(430, 330, 90, 200, 0, 0, 7); g.fill();
  g.lineWidth = 16; g.strokeStyle = '#1c1418'; g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(250, 300, 120, 140, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#1c1418'; g.beginPath(); g.ellipse(250, 340, 66, 74, 0, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(275, 310, 20, 0, 7); g.fill();
  g.lineCap = 'round'; g.lineWidth = 26; g.beginPath(); g.moveTo(140, 120); g.quadraticCurveTo(250, 70, 360, 110); g.stroke();
  g.fillStyle = '#1d3d70'; g.beginPath(); g.ellipse(256, 20, 300, 70, 0, 0, 7); g.fill(); g.lineWidth = 14; g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.CircleGeometry(.9, 48), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false }));
  scene.add(m); return m; })();
// candle smoke and sneeze dust: soft sprites
const puffTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
const PUFF = Array.from({ length: 10 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: '#f0d8a0', transparent: true, opacity: 0, depthWrite: false })); scene.add(s); return s; });

// —— helpers ——
function orient(obj, pos, up, face, s = 1) {   // obj's +y along `up`, its +z toward `face`
  const y = up.clone().normalize(), z0 = face.clone().normalize(), x = new THREE.Vector3().crossVectors(y, z0).normalize(), z = new THREE.Vector3().crossVectors(x, y);
  obj.position.copy(pos); obj.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); obj.scale.setScalar(s); obj.visible = true;
}
const innerT = y => { const v = .5 + y / 9 / .28, vv = clamp((v - .075) / .85); return .068 * 9 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(2 * vv - 1), 2.2)), .7); };   // the giant bag's half-thickness at height y (from IN0)
const showBag = (B, pos, up, face, st = {}, s = 1) => { B.set(st); orient(B.group, pos, up, face, s * (B === GIANT ? 7 : B === INNER ? 9 : 1)); B.group.updateMatrixWorld(true); return B; };
const bagPt = (B, x, y, z) => B.group.localToWorld(V(x, y, z));   // a point in the bag's own frame (metres, unscaled)
const camRel = (x, y, z) => camera.position.clone().add(V(x, y, z).applyQuaternion(camera.quaternion));
const camDir = (x, y, z) => V(x, y, z).applyQuaternion(camera.quaternion).normalize();
const toCam = p => camera.position.clone().sub(p).normalize();
const on12 = t => Math.floor(t * 12 + 1e-6) / 12;
const VOX = await (await fetch('voices.json')).json();
function talk(who, t) {
  t = on12(t);
  for (const k in VOX) { const e = VOX[k]; if (e.who !== who) continue; const i = Math.floor((t - e.at) * e.rate);
    if (i >= 0 && i < e.v.length) { const v = e.v[i]; return v > .12 ? { mouth: 'o', open: Math.min(1, v * 1.1) } : { mouth: 'flat' }; } }
  return null;
}
const blink = (t, seed) => ((t + seed * 1.7) % 3.1) < .1 ? 1 : 0;
const shake = (t, a) => V(Math.sin(t * 61) * a, Math.sin(t * 47 + 1) * a * .7, 0);
const facing = card => { const f = V(camera.position.x - card.pos.x, 0, camera.position.z - card.pos.z).normalize(); return { f, r: V(f.z, 0, -f.x) }; };
function handWorld(card, h, fwd = .05) {   // a point drawn at card coordinates h (cm, y up = −) → world
  const { f, r } = facing(card), sx = card.spec.flip ? -1 : 1;
  return card.pos.clone().addScaledVector(r, sx * h[0] / 100 * card.scale).add(V(0, -h[1] / 100 * card.scale, 0)).addScaledVector(f, fwd);
}
function toCard(card, P) { const { r } = facing(card), sx = card.spec.flip ? -1 : 1, d = P.clone().sub(card.pos); return [sx * d.dot(r) / card.scale * 100, -d.y / card.scale * 100]; }
function toCardScreen(card, P) { const { f } = facing(card), d = P.clone().sub(camera.position), k = card.pos.clone().sub(camera.position).dot(f) / d.dot(f); return toCard(card, camera.position.clone().addScaledVector(d, k)); }
function put(card, p, pose = {}) { card.visible = true; card.pos.copy(p); card.pose = pose; return card; }
const walk = (u, k = 1) => ({ lf: [-13 + Math.sin(u * 13) * 14 * k, -3], rf: [13 - Math.sin(u * 13) * 14 * k, -3], bob: -Math.abs(Math.sin(u * 13)) * 4 * k });

// crumbs: a falling stream from a to b between t0 and t1 (instances i0 … i0+n)
function stream(i0, n, a, b, t, t0, t1, rate = 1, s = 1, spread = .012) {
  for (let i = 0; i < n; i++) { const ph = hash(i * 1.37 + i0) / rate, k = ((t - t0) * 1.6 + ph) % 1, alive = t >= t0 + ph * .2 && t < t1;
    if (!alive) continue; const p = a.clone().lerp(b, k); p.y = lerp(a.y, b.y, k * k); p.x += (hash(i * 3.1) - .5) * spread * (1 + k); p.z += (hash(i * 5.7) - .5) * spread * (1 + k); CRU.place(i0 + i, p, s, t * 3); }
}
// a spray of crumbs from p0 along dir (a burst at t0)
function burstCrumbs(i0, n, p0, dir, t, t0, speed = 1, s = 1, g = 3) {
  const k = t - t0; if (k < 0 || k > 1.2) return;
  for (let i = 0; i < n; i++) { const a = hash(i * 2.3 + i0) * 6.28, sp = (.4 + hash(i * 4.1) * .8) * speed, d = dir.clone().add(V(Math.cos(a) * .5, Math.sin(a) * .5, (hash(i * 7.7) - .5) * .5)).normalize();
    const p = p0.clone().addScaledVector(d, sp * k); p.y -= g * k * k * .5; CRU.place(i0 + i, p, s, k * 10 + i); }
}
// whole chips sitting in a bowl (centre c, bowl radius r)
function chipsInBowl(list, c, r, k = 1, t = 0) {
  list.forEach((ch, i) => { const a = i * 2.4 + .3, rr0 = r * (.15 + .55 * ((i * .37) % 1)), land = clamp(k * list.length - i);
    if (land <= 0) { ch.visible = false; return; } ch.visible = true; ch.crack(0); ch.scale.setScalar(1);
    ch.position.set(c.x + Math.cos(a) * rr0, c.y + .02 + (i % 3) * .012 + (1 - ss(land)) * .25, c.z + Math.sin(a) * rr0 * .8); ch.rotation.set(-1.25 + hash(i) * .5, a, hash(i * 3) * .6 - .3); });
}

// —— staging ——
const G0 = V(-.3, 0, -.8);                     // Gus's spot in front of the party table (hook, scam, the pillow pile, the loop)
const hookCam = { pos: V(-.27, 1.27, 2.05), look: V(-.3, 1.2, -.8), fov: 46, focus: 2.85, aper: 2.5 };
const M4 = V(1.3, 0, .2);                       // the montage patch of lawn
const SL = { top: V(-2.6, 1.45, -2.05), bot: V(-2.6, .34, .05) }; SL.dir = SL.bot.clone().sub(SL.top).normalize(); SL.n = V(0, -SL.dir.z, SL.dir.y).negate().multiplyScalar(-1);
SL.n = new THREE.Vector3().crossVectors(V(1, 0, 0), SL.dir).normalize(); if (SL.n.y < 0) SL.n.negate();
const chuteAt = (s, x = 0) => SL.top.clone().lerp(SL.bot, s).add(V(x, 0, 0)).addScaledVector(SL.n, .016);
const PATH = [V(3.0, 0, -4.15), V(2.95, 0, -4.0), V(2.75, 0, -3.5), V(2.5, 0, -3.0), V(2.2, 0, -2.55), V(1.9, 0, -2.1), V(1.62, 0, -1.68)];
const PL = [0]; for (let i = 1; i < PATH.length; i++) PL.push(PL[i - 1] + PATH[i].distanceTo(PATH[i - 1]));
function pathAt(s) { const d = clamp(s) * PL[PL.length - 1]; let i = 1; while (i < PL.length - 1 && PL[i] < d) i++; const k = (d - PL[i - 1]) / (PL[i] - PL[i - 1]); return { p: PATH[i - 1].clone().lerp(PATH[i], clamp(k)), dir: PATH[i].clone().sub(PATH[i - 1]).normalize() }; }
const stepY = z => z < -5.05 ? .48 : z < -4.75 ? .32 : z < -4.45 ? .16 : 0;
const SNACK = Y.snackTable;                     // the porch table top
const LBP = V(3.78, 1.22, -5.72);               // the lunchbox on it
const W_END = V(1.62, 0, -1.68);                // where the wagon stops by the party table
const GIRL_T = V(.5, 0, -1.42);                 // the birthday girl at the front of the table
const BOWL_T = V(.62, .763, -1.93);             // her bowl, set down on the table edge
const NANA_P = V(1.75, 0, -1.0);
const NANA_T = V(.4, 0, -2.75);                 // Nana behind the party table (the result, the x-ray, the answer)
const TBL = { L: V(.25, .763, -1.92), R: V(.55, .763, -1.92) };   // the result bowls on the table's front edge: crumbs | whole chips
const XB = V(.4, 1.854, -2.43);                 // the bag she holds up to the sun (handWorld(nana, [0, -206], .32) seen from the front)

function wagonAt(p, dir, lift = 0) {   // the wagon on the ground at p heading along dir; the lunchbox on its deck
  WG.visible = true; WG.position.copy(p).add(V(0, lift, 0)); WG.rotation.set(0, Math.atan2(dir.x, dir.z) + Math.PI / 2, 0); WG.updateMatrixWorld(true);
  LB.visible = true; LB.position.copy(WG.localToWorld(V(.02, WG.userData.deckY, 0))); LB.rotation.y = WG.rotation.y; LB.userData.setLid(0); LB.updateMatrixWorld(true);
  return LB.localToWorld(V(0, LB.userData.Hb + .03, 0));   // the lid's top
}
function slabStack(p, rotY, n = 12, fan = 0) { SLABS.forEach((m, i) => { m.visible = i < n; m.position.copy(p).add(V(fan * (i - 6) * .004, i * .0095, fan * (hash(i) - .5) * .01)); m.rotation.set(0, rotY + fan * (hash(i * 3) - .5) * .2, 0); }); }

// —— framing: a close-up puts the head centre at fraction f from the top of frame, so the burned captions (64 %) fall on the chest ——
const headC = (c, at) => at.clone().add(V(0, (1.16 + .28 * (c.spec.headScale ?? 1)) * c.scale, 0));
function cu(card, at, d, fov, f = .33, dir = V(0, 0, 1), o = {}) {
  const Hc = headC(card, at), th = Math.tan(fov * Math.PI / 360), pos = Hc.clone().addScaledVector(dir.clone().normalize(), d).add(V(0, o.dy ?? -.04, 0));
  return { pos, look: Hc.clone().add(V(0, -(.5 - f) * 2 * d * th, 0)), fov, focus: d, aper: o.aper ?? 6, still: o.still };
}
// —— shots (story.json dur 60.0). T holds each shot's start; shot bodies run on their own local time u ——
const T = { hook: 0, inside: 1.5, scam: 3.0, fork: 5.1, jump: 6.05, roll: 7.0, box: 7.95, steps: 10.55, crack1: 11.1, path: 11.4, chips: 12.5, sand: 14.7, cry: 16.7,
  wrong: 18.8, nana: 20.8, pillow: 22.6, huh: 24.8, test: 26.6, slide: 31.0, land: 32.55, bowls: 35.15, crunch: 36.35, xray: 38.2, proof: 41.6, answer: 44.55,
  giant: 50.0, greedy: 52.8, party: 55.2, rest: 57.1, end: 60.0 };
const hookPose = (k, tc) => ({ lh: [-38, -96], rh: [38, -96], bendL: 14, bendR: -14, brows: 'shock', squint: k < .4, mouth: 'o', open: .9, look: [0, .8],
  lean: -.06 * Math.exp(-k * 5) * Math.cos(k * 16), stache: [0, -6 * Math.exp(-k * 3), .14 * Math.sin(k * 40) * Math.exp(-k * 3)], hatLift: 24 * Math.exp(-k * 3), hatRot: -.3 * Math.exp(-k * 3), ...(talk('gus', tc) ?? {}) });
function blastCrumbs(k) { const m = bagPt(BAG, 0, .13, 0), d = handWorld(gus, [0, -146], .1).sub(m).normalize(); burstCrumbs(600, 36, m, d, k, 0, 1.7, 1.2, 1.5); }   // the blast throws crumbs into his face
function heldBag(B, st) { showBag(B, camRel(.02, -.29, -.98), camDir(0, .8, -.6), camDir(0, .55, .83), st); }   // close to the lens, low in frame, its mouth tipped toward Gus's face
const W_STEP = { z0: -5.3, v: 2.65 };           // the wagon on the porch steps: z = z0 + v·u
const crackShot = (k0, k1, crumbs) => ({ loc: 'IN',
  cam: u => ({ pos: IN0.clone().add(V(.02, .46, .26)).add(shake(u, .006 * Math.exp(-u * 10))), look: IN0.clone().add(V(0, 0, -.02)), fov: 46, focus: .53, aper: 2 }),
  set(u, tc) { const hit = Math.exp(-u * 14) * Math.max(0, Math.sin(u * 60)); showBag(CUT, IN0, V(0, 0, -1), V(0, 1, 0), { puff: .08 - .05 * hit, open: 0, cut: true });
    BOXFLOOR.visible = true;
    CH.slice(15, 20).forEach((c, i) => { c.visible = true; c.scale.setScalar(1.05); c.position.copy(IN0).add(V(-.06 + (i % 3) * .06 + (i > 2 ? .03 : 0), .004, -.07 + Math.floor(i / 3) * .1 + (hash(i) - .5) * .02)); c.rotation.set(-Math.PI / 2, 0, i * 1.3); c.crack(k0 + ss(seg(u, .03, .12)) * k1); });
    if (crumbs) burstCrumbs(10, 70, IN0.clone().add(V(0, .01, -.02)), V(0, 1, 0), u, .04, .25, 1, 1.2); } });
const SHOTS = [
  // 1 · the air hits him in the face (frame 0: the rip)
  { t0: T.hook, t1: T.inside, name: 'hook',
    cam: u => ({ ...hookCam, pos: hookCam.pos.clone().add(V(0, -.02 * Math.exp(-u * 7), .1 * Math.exp(-u * 7))).add(shake(u, .012 * Math.exp(-u * 4) + .002)) }),
    set(u, tc) { put(gus, G0, hookPose(u + .04, tc)); heldBag(BAG, { puff: lerp(.85, .5, ss(u / .9)), open: 1 }); blastCrumbs(u + .04); } },
  // 2 · inside the bag: the back wall is the floor, a little island of six chips on it; Gus's giant eye at the far end (30 mm: vertical FOV 48°)
  { t0: T.inside, t1: T.scam, name: 'inside', loc: 'IN',
    cam: u => ({ pos: IN0.clone().add(V(0, -1.0 + .05 * ss(u / 1.5), .05)), look: IN0.clone().add(V(0, 1.2, -.12)), up: V(0, 0, 1), fov: 48, focus: 1.4, aper: .5 }),   // (further back leaves the bag)
    set(u, tc) { showBag(INNER, IN0, V(0, 1, 0), V(0, 0, 1), { puff: 1, open: 1.7 });
      CHB.forEach((c, i) => { c.visible = true; c.crack(0); c.scale.setScalar(.5); const x = (i % 3 - 1) * .22 + (hash(i) - .5) * .06, y = .22 + Math.floor(i / 3) * .2 + (hash(i * 3) - .5) * .05;
        c.position.copy(IN0).add(V(x, y, -innerT(y) + .04 + i * .005)); c.rotation.set(hash(i) * .4 - .2, hash(i * 5) * .4 - .2, i * 1.1); });
      EYE.visible = true; EYE.position.copy(IN0).add(V(0, 1.75, 0)); EYE.up.set(0, 0, 1); EYE.lookAt(camera.position); EYE.scale.setScalar(.55 * (1 + .02 * Math.sin(u * 3)));   // his whole face peering in, not one giant eye
      inLight.intensity = 2.5; inLight.position.copy(IN0).add(V(0, .9, 0));
      const k = u - .45; if (k > 0) { const f = Math.min(1, k / .45), y = lerp(1.0, .3, f * f); CRU.place(0, IN0.clone().add(V(.06, y, lerp(-.05, -innerT(.3) + .07, f * f))), 8, k * 6); } } },
  // 3 · "It's a scam! I'll fix it." — the party wide that sets everyone up: the twins on the bench, Dad with his tongs, the DJ in headphones, Auntie filming
  { t0: T.scam, t1: T.fork, name: 'scam',
    cam: u => { const z = eo(seg(u, .27, .36)), w = ss(seg(u, .95, 1.75));
      return { pos: LV(V(-.3, 1.42, 2.6), V(.5, 1.6, 4.9), w), look: LV(V(-.15, 1.25, -2.0), V(.6, 1.1, -2.2), w), fov: lerp(lerp(46, 40, z), 46, w), focus: lerp(3.4, 5.6, w), aper: 6 }; },
    set(u, tc) { const cr = ss(seg(u, .9, 1.6)), go = ss(seg(u, 1.1, 2.1));
      put(gus, G0.clone().add(V(.7 * go, 0, .2 * go)), { ...(go > 0 && go < 1 ? walk(u * 1.4) : {}), turn: .5 * go, lh: [-40, -64], bendL: 24, rh: [lerp(36, 30, cr), lerp(-104, -98, cr)], bendR: -16, brows: 'angry', mouth: 'teeth', look: [0, 0], ...(talk('gus', tc) ?? {}) });
      showBag(BAG, handWorld(gus, [lerp(36, 30, cr), lerp(-104, -98, cr) - 12], .14), V(.15, 1, 0), V(0, 0, 1), { puff: lerp(.5, .15, cr), open: 1, crinkle: lerp(.4, 1, cr) });
      const adm = { brows: 'up', mouth: 'grin', open: .4, armsFront: true, lh: [-16, -120], rh: [16, -120] };
      put(twinA, V(-.95, .44, -1.54), { ...adm, look: [.8, 0], bob: Math.sin(tc * 9) * 2 }); put(twinB, V(.35, .44, -1.54), { ...adm, look: [-.8, 0], bob: Math.sin(tc * 9 + 1) * 2 });
      put(dad, V(2.12, 0, -3.02), { rprop: { kind: 'tongs', open: .5 + .5 * Math.sin(tc * 5) }, rh: [34, -100], lh: [-30, -80], brows: 'up', mouth: 'smile', look: [-.6, 0] });
      put(dj, V(-.75, 0, -3.05), { rh: [24, -150], lh: [-24, -150], bendL: 20, bendR: -20, brows: 'up', mouth: 'grin', open: .3, look: [.4, 0], bob: Math.sin(tc * 12.6) * 2.5 });
      put(auntie, V(1.35, 0, -1.9), { armsFront: true, lh: [-12, -118], rh: [18, -132], rprop: { kind: 'phone', rec: true }, brows: 'up', mouth: 'smile', look: [-.6, 0] }); } },
  // 4a · the fork: PFFFT
  { t0: T.fork, t1: T.jump, name: 'fork',
    cam: u => { const z = eo(seg(u, .17, .24)); return { pos: V(1.31, .5, .92), look: V(1.3, .03, .26), fov: lerp(46, 41, z), focus: .9, aper: 4 }; },   // the bag sits above the caption band ("Out with the air!" runs to 5.95)
    set(u, tc) { const stab = ss(seg(u, .05, .17)), out = ss(seg(u, .2, .55));
      showBag(MB[0], M4.clone().add(V(0, .004 + .068 * (1 - out), 0)), V(-1, 0, .12), V(0, 1, 0), { puff: 1 - out, squash: -.15 * Math.sin(Math.PI * seg(u, .2, .4)) });
      put(gus, V(1.3, -.48, -.75), { lh: [-34, -96], brows: 'angry', mouth: out > .5 ? 'grin' : 'teeth', open: .5, look: [-.1, .9], lean: .06 * stab });
      FORK.visible = true; FORK.position.copy(M4).add(V(.02, .1 + .24 * (1 - stab) - .03 * out, .01)); FORK.rotation.set(-.25, .2, .12);
      gus.pose.rh = toCardScreen(gus, FORK.localToWorld(V(0, .14, 0))); gus.pose.armsFront = true; } },
  // 4b · the twins land on two bags
  { t0: T.jump, t1: T.roll, name: 'jump',
    cam: u => { const z = eo(seg(u, .22, .3)); return { pos: V(1.3, .5, 2.25), look: V(1.3, .44, .2), fov: lerp(46, 41, z), focus: 2.05, aper: 5 }; },
    set(u, tc) { const land = .25, out = ss(seg(u, land, land + .3));
      [MB[1], MB[2]].forEach((B, i) => showBag(B, M4.clone().add(V(i ? .18 : -.18, .004 + .068 * (1 - out), 0)), V(0, 0, -1), V(0, 1, 0), { puff: 1 - out, squash: .3 * Math.sin(Math.PI * seg(u, land, land + .25)) }));
      const y = u < land ? .5 * Math.sin(Math.PI * (.5 + .5 * u / land)) + .14 : .14 * (1 - out) + .005;
      const jp = { lh: [-38, -150], rh: [38, -150], brows: 'up', mouth: 'grin', open: .7, squint: u > land && u < land + .4, look: [0, .3], sq: u > land && u < land + .15 ? .85 : 1 };
      put(twinA, V(M4.x - .18, y, M4.z - .02), { ...jp }); put(twinB, V(M4.x + .18, y + .02, M4.z - .03), { ...jp }); } },
  // 4c · the rolling pin: flat as paper
  { t0: T.roll, t1: T.box, name: 'roll',
    cam: u => { const z = eo(seg(u, .12, .2)); return { pos: V(1.31, .5, .92), look: V(1.3, .04, .12), fov: lerp(46, 41, z), focus: .9, aper: 4 }; },
    set(u, tc) { const k = ss(seg(u, .05, .65)), px = lerp(1.06, 1.56, k);
      showBag(MB[3], M4.clone().add(V(0, .004 + .062 * (1 - k), 0)), V(1, 0, 0), V(0, 1, 0), { puff: 1 - k, crinkle: lerp(.2, .35, k) });
      RP.visible = true; RP.position.set(px, .03 + .1 * (1 - k) * (1 - k) * .6, M4.z); RP.rotation.set(0, Math.PI / 2, 0);
      const g = put(gus, V(lerp(1.15, 1.45, k), -.48, -.75), { brows: 'angry', mouth: 'teeth', look: [lerp(-.5, .5, k), .8], lean: lerp(-.08, .08, k) });
      g.pose.lh = toCardScreen(gus, RP.position.clone().add(V(0, .02, -.19))); g.pose.rh = toCardScreen(gus, RP.position.clone().add(V(0, .02, .19))); g.pose.armsFront = true; } },
  // 5 · twelve flat bags in one lunchbox, CLACK (9.30); Auntie films it, the channel banner over the door
  { t0: T.box, t1: T.steps, name: 'box',
    cam: u => ({ pos: LV(V(3.8, 1.67, -2.2), V(3.82, 1.65, -2.45), ss(u / 2.6)), look: V(3.82, 1.44, -5.9), fov: 48, focus: 3.4, aper: 5 }),   // stepped back, tilted 3.5° down: the box sits above the caption band, the banner whole above Gus
    set(u, tc) { const down = ss(seg(u, .55, 1.0)), lid = ss(seg(u, 1.3, 1.6));
      LB.visible = true; LB.position.copy(LBP); LB.rotation.y = 0; LB.userData.setLid(lerp(1.9, 0, lid)); LB.updateMatrixWorld(true);
      put(gus, V(3.85, .48, -6.2), {});
      const hold = handWorld(gus, [0, -98], .3), into = LBP.clone().add(V(0, .016, 0)), sp = hold.lerp(into, down);
      slabStack(sp, 0, 12, 1 - down);
      const pat = u > 1.95 ? Math.abs(Math.sin((u - 1.95) * 9)) : 0, lidTop = LBP.clone().add(V(0, LB.userData.Hb + .035, .02));
      gus.pose = { armsFront: true, brows: u > 1.55 ? 'up' : 'neutral', mouth: u > 1.6 ? 'grin' : 'smile', open: .4, look: [0, .5], ...(talk('gus', tc) ?? {}) };
      if (u < 1.05) { gus.pose.lh = toCard(gus, sp.clone().add(V(-.15, .03, .05))); gus.pose.rh = toCard(gus, sp.clone().add(V(.15, .03, .05))); }
      else if (u < 1.95) { gus.pose.lh = [-30, -84]; gus.pose.rh = toCard(gus, lidTop.clone().add(V(.05, .04 + .1 * (1 - lid), -.1 * (1 - lid)))); }
      else { gus.pose.lh = [-36, -64]; gus.pose.bendL = 22; gus.pose.rh = toCard(gus, lidTop.clone().add(V(.04, .02 + pat * .08, 0))); }
      const hi = Math.sin(Math.PI * seg(u, 1.72, 2.12)), yay = u > 1.8 && u < 2.35;
      put(twinA, V(4.5, .48, -5.55), { lh: [-30, -80], rh: [lerp(30, 22, hi), lerp(-80, -158, hi)], brows: 'up', mouth: yay ? 'o' : 'grin', open: .7, look: [.6, -.3] });
      put(twinB, V(4.76, .48, -5.85), { lh: [lerp(30, 22, hi), lerp(-80, -158, hi)], rh: [-30, -80], brows: 'up', mouth: yay ? 'o' : 'grin', open: .7, look: [.6, -.3] });
      put(auntie, V(3.3, .48, -6.62), { armsFront: true, lh: [-12, -118], rh: [18, -132], rprop: { kind: 'phone', rec: Math.sin(tc * 8) > 0 }, brows: 'up', mouth: 'smile', look: [.5, .2], turn: .3 }); } },
  // 6 · the bumpy wagon ride (1.9 s): down the porch steps (CLONK ×3) …
  { t0: T.steps, t1: T.crack1, name: 'steps',
    cam: u => { const z = W_STEP.z0 + u * W_STEP.v; return { pos: V(6.2, .85, z + .72).add(shake(u, .004)), look: V(3.0, .8, z + .72), fov: 46, focus: 3.2, aper: 6 }; },
    set(u, tc) { const z = W_STEP.z0 + u * W_STEP.v, wy = stepY(z), j = Math.abs(Math.sin((u + .02) * 40)) * .006;
      const top = wagonAt(V(3.0, wy + j, z), V(0, 0, 1)); WG.userData.roll(u * W_STEP.v);
      const bump = t => Math.exp(-((u - t) ** 2) * 900) * 7, b = bump(.094) + bump(.208) + bump(.321);
      put(twinA, V(3.0, top.y - .375 + b * .012, z - .07), { lh: [-34, -150 - b * 3], rh: [34, -150 - b * 3], brows: 'up', mouth: 'grin', open: .6 + b * .05, look: [-.6, 0] });
      put(twinB, V(3.0, top.y - .375 + b * .014, z + .12), { lh: [-34, -146 - b * 3], rh: [34, -146 - b * 3], brows: 'up', mouth: 'o', open: .6, look: [-.6, 0] });
      const gz = z + 1.05; put(gus, V(3.02, stepY(gz), gz), { ...walk(u * 1.6), turn: -.6, look: [-1, 0], lean: -.08, brows: 'up', mouth: 'grin', open: .3 });
      WG.userData.aim(-.55); gus.pose.rh = toCard(gus, WG.localToWorld(V(-.36 - .02 - .78 * Math.cos(.55), .14 + .78 * Math.sin(.55), 0))); gus.pose.armsBack = true; } },
  // … a cutaway inside a squashed bag in the box: the chips crack …
  { t0: T.crack1, t1: T.path, name: 'crack1', ...crackShot(0, .5, false) },
  // … across the stepping stones (BUMP!), "Almost there!"
  { t0: T.path, t1: T.chips, name: 'path',
    cam: u => trackCam(T.path + u), set(u, tc) { rideOn(T.path + u, tc); } },
  // 7 · "Chips for everyone!": the crowd at the table, Gus the magician with a flat bag (≤ 3 sharp faces: Gus, the girl, a twin)
  { t0: T.chips, t1: T.sand, name: 'chips',
    cam: u => ({ pos: LV(V(.5, .98, 2.05), V(.54, .98, 1.9), ss(u / 2.2)), look: V(1.08, 1.08, -1.35), fov: 44, focus: 3.35, aper: 8 }),   // at the kids' eye level: their faces mid-frame, above the captions
    set(u, tc) { const up = ss(seg(u, .1, .35)), rip = ss(seg(u, 1.25, 1.4)), tilt = ss(seg(u, 1.6, 2.05));
      wagonAt(W_END, V(-.55, 0, .83)); LB.userData.setLid(1.9);
      put(gus, V(1.32, 0, -1.22), { brows: 'up', mouth: 'grin', open: .5, look: [-.6, -.2], ...(talk('gus', tc) ?? {}) });
      const hp = up < 1 || rip < 1 ? [lerp(26, 22, up), lerp(-100, -158, up)] : [lerp(22, 14, tilt), lerp(-158, -118, tilt)];
      gus.pose.rh = hp; gus.pose.bendR = -14; gus.pose.lh = rip > 0 && rip < 1 ? [26, -146] : [-34, -84];
      showBag(FLAT, handWorld(gus, [hp[0] - 4, hp[1] - 12], .3), V(lerp(.1, -.9, tilt), lerp(1, .4, tilt), 0), V(0, 0, 1), { puff: 0, open: rip }, 1.15);
      put(girl, V(.62, 0, -1.15), { armsFront: true, lh: [-20, -76], rh: [24, -80], brows: 'up', mouth: 'grin', open: .5, look: [.8, -.3] });
      const bw = handWorld(girl, [30, -86], .12); BWL[0].visible = true; BWL[0].position.copy(bw.add(V(.04, -.04, 0)));
      put(twinB, V(.55, 0, -1.9), { brows: 'up', mouth: 'grin', open: .6, look: [.8, -.5], lh: [-30, -100], rh: [30, -136], bob: Math.sin(tc * 11 + 2) * 2 });
      put(dad, V(2.12, 0, -3.02), { rprop: { kind: 'tongs', open: .5 + .5 * Math.sin(tc * 5) }, rh: [34, -96], lh: [-30, -80], brows: 'neutral', mouth: 'smile', look: [-.6, 0] });
      put(dj, V(2.38, 0, -3.9), { rh: [20, -96 + Math.sin(tc * 8) * 3], lh: [-36, -150], brows: 'up', mouth: 'grin', open: .3, look: [-.4, 0], bob: Math.sin(tc * 12.6) * 2.5 });
      put(auntie, V(2.55, 0, -2.25), { armsFront: true, lh: [-12, -118], rh: [18, -132], rprop: { kind: 'phone', rec: true }, brows: 'up', mouth: 'smile', look: [-.7, 0] }); } },
  // 8 · the flat bag pours … sand, in from the top-left edge (held off screen). The bowl stays big (≥ 40 % of the frame); Dad, behind the
  //     table at the right, ducks down to look: "Is that sand?" (his face clear of the bag and above the captions; pitch −7.7°)
  { t0: T.sand, t1: T.cry, name: 'sand',
    cam: u => ({ pos: V(.66, 1.1, -1.15), look: V(.76, .97, -2.1), fov: 46, focus: 1.1, aper: 8 }),
    set(u, tc) { const fill = ss(seg(u, .2, 1.9)), duck = ss(seg(u, .2, .55));
      BWL[0].visible = true; BWL[0].position.copy(BOWL_T); HEAP[0].visible = true; HEAP[0].position.copy(BOWL_T).add(V(0, .012, 0)); HEAP[0].scale.set(.4 + .6 * fill, .05 + .3 * fill, .4 + .6 * fill);
      showBag(FLAT, BOWL_T.clone().add(V(-.12, .36, -.05)), V(.55, -.8, 0), V(0, .2, 1), { puff: 0, open: 1 });
      stream(0, 260, bagPt(FLAT, 0, .12, 0), BOWL_T.clone().add(V(0, .04 + .03 * fill, 0)), T.sand + u, T.sand + .05, T.sand + 1.95, 1, 1, .02);
      put(dad, V(1.0, lerp(0, -.44, duck), -3.2), { rprop: { kind: 'tongs', open: .3 }, rh: [34, -120], lh: [-30, -110], lean: -.1 * duck, brows: 'skeptic', mouth: 'flat', look: [-.75, .6], ...(talk('dad', tc) ?? {}) }); } },
  // 9 · the birthday girl about to cry; behind her (soft) the twins' bags pour crumbs too, a sneeze
  { t0: T.cry, t1: T.wrong, name: 'cry',
    cam: u => { const z = eo(seg(u, .03, .12)); return cu(girl, GIRL_T, lerp(1.75, 1.55, z), 42, .36); },
    set(u, tc) { const tl = talk('girl', tc), sneezeT = 18.25 - T.cry;
      put(girl, GIRL_T, { armsFront: true, lh: [-26, -84], rh: [26, -84], bendL: -10, bendR: 10, brows: 'worried', mouth: tl && tl.mouth === 'o' ? 'o' : 'wobble', open: tl?.open ?? 0, wob: tc * 40, tears: ss(seg(u, .2, 1.4)), look: [.7, -.1], hatRot: .32, hatDx: 7 });
      const bw = handWorld(girl, [0, -88], .14); BWL[0].visible = true; BWL[0].position.copy(bw); HEAP[0].visible = true; HEAP[0].position.copy(bw).add(V(0, .012, 0)); HEAP[0].scale.set(1, .35, 1);
      const sneeze = u > sneezeT ? Math.exp(-(u - sneezeT) * 6) : 0;
      put(twinA, V(.08, 0, -2.95), { lh: [-20, -96], rh: [24, -100], brows: 'worried', mouth: 'frown', look: [0, .5] });
      put(twinB, V(.92, 0, -2.95), { lh: [-22, -100], rh: [22, -96], brows: u > sneezeT - .2 && u < sneezeT ? 'up' : 'worried', mouth: u > sneezeT ? 'o' : 'frown', open: 1, squint: u > sneezeT - .2 && u < sneezeT + .15, look: [0, .5], tilt: -.25 * sneeze + (u > sneezeT - .2 && u < sneezeT ? .12 : 0) });
      showBag(TW[0], handWorld(twinA, [24, -112], .1), V(-.6, -.4, 0), V(0, 0, 1), { puff: 0, open: 1 }); showBag(TW[1], handWorld(twinB, [22, -110], .1), V(.6, -.4, 0), V(0, 0, 1), { puff: 0, open: 1 });
      stream(0, 90, bagPt(TW[0], 0, .12, 0), V(.14, .78, -2.6), u, .45, 2.1, 1, 1, .015); stream(100, 90, bagPt(TW[1], 0, .12, 0), V(.84, .78, -2.6), u, .6, 2.1, 1, 1, .015);
      if (u > sneezeT) burstCrumbs(300, 120, handWorld(twinB, [0, -150], .1), V(0, .3, 1), u, sneezeT, .9, 1.4, .6);
      PUFF.forEach((s, i) => { const k = u - sneezeT; if (k < 0 || i > 5) return; s.visible = true; const a = i * 1.1; s.position.copy(handWorld(twinB, [Math.cos(a) * 30, -150 + Math.sin(a) * 20], .15 + k * .2)); const sz = .12 + k * .5; s.scale.set(sz, sz, 1); s.material.opacity = .55 * Math.exp(-k * 1.8); }); } },
  // 10 · WRONG: a freeze, a wide at eye level: Gus small on the right with his empty bag (the only colour), the whole table glaring from the left
  { t0: T.wrong, t1: T.nana, name: 'wrong', grey: 1,
    cam: u => ({ pos: V(.2, 1.45, 3.2), look: V(.2, 1.2, -2.0), fov: 46, focus: 3.9, aper: 4, still: true }),
    set(u, tc) { tableGlare(); } },
  // 11 · Nana comes in from the right with a pillow-puffy bag under her arm; a sunbeam finds her. "Actually."
  { t0: T.nana, t1: T.pillow, name: 'nana',
    cam: u => ({ pos: V(1.2, 1.42, 2.45), look: LV(V(2.3, 1.15, -1.0), V(1.55, 1.15, -1.0), ss(u / .9)), fov: 46, focus: 3.45, aper: 6 }),
    set(u, tc) { const w = ss(u / .85);
      tableGlare({ turn: ss(seg(u, .05, .3)) });
      put(nana, V(lerp(2.95, NANA_P.x, w), 0, NANA_P.z), { ...(w < 1 ? walk(u * 1.2, 1 - w) : {}), lh: [-30, -92], rh: [30, -84], bendL: -16, brows: 'skeptic', mouth: 'flat', look: [-.8, -.25], turn: -.35, blink: blink(tc, 2), ...(talk('nana', tc) ?? {}) });
      showBag(NBAG, handWorld(nana, [-34, -100], .12), V(.25, 1, 0), V(0, 0, 1), { puff: 1 });
      const bk = ss(seg(u, .1, .5)); beam.intensity = 90 * bk; beam.target.position.copy(nana.pos).add(V(0, 1, 0)); beam.target.updateMatrixWorld(); nana.glow = 1 + .14 * bk; } },
  // 12 · "That air was a pillow.": she pats it (boing), then rests her cheek on it
  { t0: T.pillow, t1: T.huh, name: 'pillow',
    cam: u => cu(nana, NANA_P, lerp(1.85, 1.65, ss(u / 2.2)), 40, .34, V(-.38, 0, 1)),
    set(u, tc) { const lift = ss(seg(u, .9, 1.3)), k = u - .35, sq = k > 0 ? .45 * Math.exp(-k * 7) * Math.cos(k * 28) : 0;
      put(nana, NANA_P, { armsFront: true, brows: lift > .5 ? 'neutral' : 'up', mouth: 'smile', look: [0, 0], blink: lift > .6 ? 1 : blink(tc, 2), tilt: -.2 * lift, ...(talk('nana', tc) ?? {}) });
      const bc = [lerp(0, -33, lift), lerp(-92, -138, lift)];
      showBag(NBAG, handWorld(nana, bc, .14), V(lerp(0, .1, lift), 1, 0), V(0, 0, 1), { puff: 1, squash: sq });
      nana.pose.lh = [bc[0] - 12, bc[1] + 14]; nana.pose.rh = u < .45 ? [lerp(30, bc[0] + 4, ss(seg(u, .05, .32))), lerp(-100, bc[1] - 16, ss(seg(u, .05, .32)))] : [bc[0] + 14, bc[1] + 12]; } },
  // 13 · Gus, puzzled, crumbs falling from his mustache
  { t0: T.huh, t1: T.test, name: 'huh',
    cam: u => cu(gus, V(1.1, 0, -.95), 1.55, 40, .34, V(0, 0, 1), { still: true }),
    set(u, tc) { put(gus, V(1.1, 0, -.95), { lh: [-30, -80], rh: [24 + Math.sin(tc * 14) * 3, -176 + Math.cos(tc * 14) * 2], bendR: -20, brows: 'skeptic', mouth: 'flat', look: [-.3, -.2], tilt: .16 * ss(seg(u, .05, .35)), crumbs: 4, ...(talk('gus', tc) ?? {}) });
      const m = handWorld(gus, [0, -128], .06); for (let i = 0; i < 8; i++) { const ph = (tc * .9 + i / 8) % 1, p = m.clone().add(V((hash(i) - .5) * .12, -ph * ph * 1.3, .02)); CRU.place(i, p, 1.4, tc * 4 + i); } } },
  // 14 · a fair test: two fresh puffy bags at the top of the slide; Nana squeezes the air out of one on camera (PFFFT), tags them, asks the question
  { t0: T.test, t1: T.slide, name: 'test',
    cam: u => { const k = ss(seg(u, 1.25, 1.55)); return { pos: LV(V(-2.58, 1.3, .45), V(-2.6, 1.86, -.82), k), look: LV(V(-2.6, 1.95, -2.1), V(-2.6, 1.4, -2.02), k), fov: lerp(40, 42, k), focus: lerp(2.55, 1.28, k), aper: 4 }; },   // the squeeze in the wide (Nana seen pressing), then the push-in
    set(u, tc) { const sq = ss(seg(u, .6, 1.2));
      slideBags(.02, sq);
      put(nana, V(-2.6, 1.45, -2.4), { brows: u > .6 && u < 1.3 ? 'angry' : 'up', mouth: u > .6 && u < 1.3 ? 'teeth' : 'smile', look: [0, .4], lean: .04 + .06 * Math.sin(Math.PI * seg(u, .6, 1.2)), ...(talk('nana', tc) ?? {}) });
      const lp = bagPt(TFLAT, 0, .02, .07 * (1 - sq) + .01), rp = bagPt(NBAG, 0, .04, .075);
      nana.pose.lh = toCardScreen(nana, u < 1.3 ? lp.clone().add(V(-.05, 0, 0)) : lp); nana.pose.rh = toCardScreen(nana, u < 1.3 ? lp.clone().add(V(.05, 0, 0)) : rp); nana.pose.armsFront = true; } },
  // 15 · slow motion down the slide …
  { t0: T.slide, t1: T.land, name: 'slide',
    cam: u => { const s = slideS(T.slide + u), m = chuteAt(s); return { pos: m.clone().add(V(1.2, .55, .5)), look: m.clone().add(V(0, -.02, .12)), fov: 46, focus: 1.4, aper: 5 }; },
    set(u, tc) { slideBags(slideS(T.slide + u), 1); bowlsAtFoot(); kidsAtFoot(); gus.visible = false; } },   // Gus stands in the tracking camera's path at the foot
  // … and the landing: the flat one THUDs like a brick, the puffy one BOINGs like a pillow
  { t0: T.land, t1: T.bowls, name: 'land',
    cam: u => ({ pos: V(-2.6, .58, 2.25), look: V(-2.6, .16, 1.0), fov: 44, focus: 1.3, aper: 5 }),
    set(u, tc) { landBags(T.land + u); bowlsAtFoot(); kidsAtFoot(); } },
  // 16 · the result at the party table: a close-up of the pour, crumbs on the left, whole chips on the right …
  { t0: T.bowls, t1: T.crunch, name: 'bowls',
    cam: u => ({ pos: V(.4, 1.12, -1.25), look: V(.4, .8, -1.93), fov: 42, focus: .76, aper: 4, still: true }),
    set(u, tc) { pourBowls(T.bowls + u, tc); } },
  // … then a twin crunches a whole one, thumbs up; Nana behind
  { t0: T.crunch, t1: T.xray, name: 'crunch',
    cam: u => ({ pos: V(.4, 1.2, .1), look: V(.4, .9, -2.4), fov: 44, focus: 2.4, aper: 4, still: true }),
    set(u, tc) { pourBowls(T.crunch + u, tc); } },
  // 17 · not normal air: Nana raises the bag to the sun into a close shot from just above her head (her bun at the bottom, the bag
  //      above the captions, pitch −6°, a slow push in), and it goes x-ray (NITROGEN)
  { t0: T.xray, t1: T.proof, name: 'xray',
    cam: u => { const r = ss(seg(u, 0, 3.4));
      return { pos: V(.4, 1.86 - .02 * r, -1.55 - .07 * r), look: XB.clone().add(V(0, -.095, 0)), fov: 42 - 2 * r, focus: .88 - .07 * r, aper: 3 }; },
    set(u, tc) { const xr = ss(seg(u, .4, .7)) * (1 - ss(seg(u, 3.05, 3.35))), lift = 1 - ss(seg(u, 0, .3));
      put(nana, NANA_T.clone().add(V(0, -.46, 0)), { armsFront: true, lh: [-14, -237 + 28 * lift], rh: [14, -237 + 28 * lift], bendL: 16, bendR: -16, brows: 'up', mouth: 'smile', look: [0, -.8], ...(talk('nana', tc) ?? {}) });   // sunk 46 cm (her feet are never in frame): only her arms come up into the shot
      for (const o of Y.bunting) o.visible = false;   // nothing crosses the bag
      showBag(NBAG, XB.clone().add(V(0, -.25 * lift, 0)), V(0, 1, .12), V(0, -.1, 1), { puff: 1, xray: xr });
      NBAG.group.traverse(o => { if (o.isMesh) o.castShadow = xr <= 0; });
      CH.slice(0, 7).forEach((c, i) => { if (xr <= 0) { c.visible = false; return; } c.visible = true; c.crack(0); c.scale.setScalar(1);
        c.position.copy(bagPt(NBAG, (hash(i) - .5) * .11, (i / 6 - .5) * .17 + Math.sin(tc * 2 + i) * .006, (hash(i * 3) - .5) * .05)); c.rotation.set(tc * .4 + i, i * 1.3, tc * .3 + i * .7); }); } },
  // 18 · the gas is the only difference: 1 MONTH LATER, two sealed bags on Gus's porch table, AIR (normal air) and NITROGEN, both just opened.
  //      A chip out of the AIR bag: he bites, chews, a sour face and a green stale whiff. A chip out of the NITROGEN bag: CRUNCH, crumbs, a grin.
  { t0: T.proof, t1: T.answer, name: 'proof',
    cam: u => ({ pos: LV(V(3.85, 1.86, -4.2), V(3.85, 1.84, -4.35), ss(u / 2.9)), look: V(3.85, 1.66, -6.2), fov: 44, focus: 2.0, aper: 4 }),
    set(u, tc) { const snap = u > 2.45 ? 1 : 0;
      showBag(PB[0], V(3.6, 1.36, -5.72), V(0, 1, 0), V(.12, 0, 1), { puff: 1, open: 1 });    // AIR: sealed with normal air a month ago, just opened
      showBag(PB[1], V(4.1, 1.36, -5.72), V(0, 1, 0), V(-.12, 0, 1), { puff: 1, open: 1 });   // NITROGEN
      put(gus, V(3.85, .48, -6.2), {});
      const LA = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
      const inA = toCard(gus, bagPt(PB[0], 0, .1, .03)), inN = toCard(gus, bagPt(PB[1], 0, .1, .03));
      // left hand: into the AIR bag (.2–.42), the chip up to his mouth (.45–.75), a bite (.8), then away from his face to show it (1.05–1.35)
      const lh = u < .45 ? LA([-30, -96], inA, ss(seg(u, .2, .42))) : u < 1.05 ? LA(inA, [-12, -128], ss(seg(u, .45, .75))) : LA([-12, -128], [-30, -118], ss(seg(u, 1.05, 1.35)));
      // right hand: into the NITROGEN bag (1.6–1.82), the chip up to his mouth (1.85–2.2), CRUNCH at 2.45
      const rh = u < 1.85 ? LA([30, -96], inN, ss(seg(u, 1.6, 1.82))) : LA(inN, [12, -130], ss(seg(u, 1.85, 2.2)));
      const bleh = u > 1.0 && u < 1.75, chew = u > .8 && u < 1.0;
      gus.pose = { armsFront: true, lh, rh,
        lprop: u > .44 ? { kind: 'chip', stale: true, bite: u > .8, stink: ss(seg(u, .95, 1.3)), ang: -.15 } : null,
        rprop: u > 1.84 ? { kind: 'chip', snap: snap ? clamp((u - 2.45) / .25) : 0, ang: .15 } : null,
        brows: snap ? 'up' : bleh ? 'angry' : 'skeptic', mouth: snap ? 'grin' : bleh ? 'wobble' : chew ? 'flat' : 'flat', open: snap ? .7 : 0, wob: tc * 30,
        squint: (snap && u < 2.85) || bleh, tilt: bleh ? -.1 : 0, bob: chew ? Math.sin(u * 60) * 1.5 : 0, look: u < 1.55 ? [-.6, .4] : [.6, .4] };
      if (snap) burstCrumbs(400, 40, handWorld(gus, [14, -136], .2), V(.2, .5, 1), u, 2.45, .5, 1.1, 1.4); } },
  // 19 · THE ANSWER, on the proof: Nana behind the table, the two bowls in front of her (crumbs | whole chips), the puffed bag tucked
  //      under her arm beside her face (never over her mouth), her other hand open toward the bowls.
  //      Locked off, no music; one sentence said slowly, then a still 1.8 s hold
  { t0: T.answer, t1: T.giant, name: 'answer',
    cam: u => ({ pos: V(.4, 1.18, -.55), look: V(.4, 1.05, -2.4), fov: 42, focus: 2.2, aper: 4, still: true }),
    set(u, tc) { const t = T.answer + u, BS = 1.3, LA = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
      // the result bowls slid to the table's front edge and shown big: fine crumbs in teal | big whole chips in pink
      const BL = V(.25, .763, -1.8), BR = V(.55, .763, -1.8);
      for (const [k, P] of [[1, BL], [2, BR]]) { BWL[k].visible = true; BWL[k].position.copy(P); BWL[k].scale.setScalar(BS); }
      HEAP[1].visible = true; HEAP[1].position.copy(BL).add(V(0, .012 * BS, 0)); HEAP[1].scale.set(BS, .8 * BS, BS);
      for (let i = 0; i < 70; i++) { const a = i * 2.4, r = .092 * Math.sqrt(hash(i * 1.7)), h = .075 * .8 * BS * Math.sqrt(Math.max(0, 1 - (r / .0975) ** 2));   // loose crumbs on the heap: it reads as crumbs, not a dome
        CRU.place(300 + i, BL.clone().add(V(Math.cos(a) * r, .012 * BS + h + .002, Math.sin(a) * r * .9)), 1.2 + hash(i * 3.3) * .8, i * 1.3); }
      chipsInBowl(CH.slice(7, 15), BR.clone().add(V(0, .03, 0)), .07 * BS, 1); CH.slice(7, 15).forEach(c => c.scale.setScalar(1.3));
      // on "protects" she takes one whole chip out of the pink bowl and holds it up beside her face
      const reach = ss(seg(u, .05, .3)), lift = ss(seg(u, .4, .8)), inB = toCardScreen(nana, BR.clone().add(V(0, .09, 0)));
      if (u > .4) CH[14].visible = false;
      put(nana, NANA_T, { armsFront: true, lh: [-44, -104], rh: u < .4 ? LA([30, -86], inB, reach) : LA(inB, [38, -150], lift), bendL: -14, bendR: 10,
        rprop: u > .38 ? { kind: 'chip', ang: .25 } : null, brows: 'neutral', mouth: 'smile', look: [0, 0], blink: t < 48.55 ? blink(tc, 2) : 0, ...(talk('nana', tc) ?? {}) });
      showBag(NBAG, handWorld(nana, [-34, -114], .15), V(-.08, 1, 0), V(.12, 0, 1), { puff: 1 }, .9); } },
  // 20 · "Why is this one so big?": a giant bag, three chips rattling inside
  { t0: T.giant, t1: T.greedy, name: 'giant',
    cam: u => ({ pos: LV(V(.85, 1.35, 3.1), V(.95, 1.45, 4.1), ss(u / 2.45)), look: V(.95, 1.12, .0), fov: 46, focus: 3.5, aper: 5 }),
    set(u, tc) { const ent = eo(seg(u, 0, .45)), sh = Math.sin(tc * 38) * .07 * (seg(u, .45, .6) - seg(u, 1.9, 2.1));
      const gp = V(lerp(2.6, 1.45, ent), 0, .05);
      put(gus, V(gp.x - .68, 0, .2), { ...(ent < 1 ? walk(u * 1.2) : {}), lh: [-30, -90], brows: 'skeptic', mouth: 'grin', open: .3, look: [-.5, 0], ...(talk('gus', tc) ?? {}) });
      showBag(GIANT, gp.clone().add(V(0, .98, 0)), V(Math.sin(sh), Math.cos(sh), 0), V(-.25, 0, 1), { puff: .92 });
      gus.pose.rh = toCard(gus, bagPt(GIANT, -.085, .02, .03)); gus.pose.armsFront = true;
      const lol = { brows: 'up', mouth: 'grin', open: 1, squint: true, armsFront: true, lh: [-16, -70], rh: [16, -70] };
      put(twinA, V(-.3, 0, -.55), { ...lol, bob: Math.abs(Math.sin(tc * 14)) * -5, tilt: .1 }); put(twinB, V(.12, 0, -.78), { ...lol, bob: Math.abs(Math.sin(tc * 14 + 1)) * -5, tilt: -.1 }); } },
  // 21 · "Okay. That one's a little greedy." Auntie zooms in on Nana's deadpan face; the edge of the giant bag beside her
  { t0: T.greedy, t1: T.party, name: 'greedy',
    cam: u => cu(nana, V(-.08, 0, -.1), 1.7, 40, .33, V(0, 0, 1), { still: true }),
    set(u, tc) { const sh = ss(seg(u, .55, .85)) * (1 - ss(seg(u, 1.6, 1.9)));
      put(nana, V(-.08, 0, -.1), { lh: [lerp(-24, -50, sh), lerp(-86, -112, sh)], rh: [lerp(24, 50, sh), lerp(-86, -112, sh)], bendL: 10 * sh, bendR: -10 * sh, brows: sh > .5 ? 'up' : 'skeptic', mouth: 'flat', look: [.7, 0], tilt: .08 * sh, ...(talk('nana', tc) ?? {}) });
      showBag(GIANT, V(.72, .98, -.2), V(0, 1, 0), V(-.35, 0, 1), { puff: .92 });
      const zm = ss(seg(u, .1, .7));
      put(auntie, V(.25, 0, -1.8), { armsFront: true, lh: [-10, -122], rh: [lerp(16, -20, zm), lerp(-130, -138, zm)], rprop: { kind: 'phone', rec: true }, lean: -.06 * zm, brows: 'up', mouth: 'smile', look: [-.8, 0] }); } },
  // 22 · the party is back (1.9 s): candles out, whole chips all round. "They are so crunchy!"
  { t0: T.party, t1: T.rest, name: 'party', gold: 1,
    cam: u => ({ pos: LV(V(-.15, 1.22, .55), V(.05, 1.22, .5), ss(u / 1.9)), look: LV(V(-.3, 1.0, -2.6), V(-.1, 1.0, -2.6), ss(u / 1.9)), fov: 46, focus: 3.5, aper: 6 }),
    set(u, tc) { const blown = u > .1, eat = (seed) => ({ armsFront: true, lh: [-26, -84], rh: [lerp(24, 6, .5 + .5 * Math.sin(tc * 4 + seed)), lerp(-96, -128, .5 + .5 * Math.sin(tc * 4 + seed))], rprop: { kind: 'chip', bite: Math.sin(tc * 4 + seed) > .3, ang: .2 } });
      for (const f of Y.flames) f.visible = !blown;
      PUFF.forEach((s, i) => { const k = u - .1; if (k < 0 || i > 6) return; s.visible = true; s.material.color.set('#e8e4dc'); const f = Y.flames[i]; f.getWorldPosition(s.position); s.position.y += k * .25; const sz = .03 + k * .08; s.scale.set(sz, sz * 2, 1); s.material.opacity = .5 * Math.exp(-k * 1.2); });
      put(girl, V(-.35, 0, -2.95), { ...(u < .2 ? { lh: [-24, -80], rh: [24, -80] } : eat(0)), brows: 'up', mouth: u < .2 ? 'o' : 'grin', open: .5, look: [0, 0], ...(talk('girl', tc) ?? {}) });
      put(twinA, V(-.95, 0, -2.9), { ...eat(1), brows: 'up', mouth: 'grin', open: .5, look: [.4, 0] }); put(twinB, V(.32, 0, -2.92), { ...eat(2.5), brows: 'up', mouth: 'grin', open: .5, look: [-.4, 0] });
      put(gus, V(.72, 0, -1.5), { ...eat(4), brows: 'up', mouth: 'grin', open: .4, look: [-.6, 0] });
      put(nana, V(1.45, 0, -2.75), { lh: [-24, -88], rh: [24, -88], brows: 'neutral', mouth: 'smile', look: [-.6, 0] });
      put(dad, V(2.12, 0, -3.02), { rprop: { kind: 'tongs', open: .5 }, rh: [34, -100 - Math.abs(Math.sin(tc * 5)) * 30], lh: [-30, -80], brows: 'up', mouth: 'grin', open: .3, look: [-.6, 0] });
      put(dj, V(2.38, 0, -3.9), { rh: [20, -96 + Math.sin(tc * 8) * 4], lh: [-36, -150], brows: 'up', mouth: 'grin', open: .4, look: [-.4, 0], bob: Math.sin(tc * 12.6) * 3 });
      put(auntie, V(-1.5, 0, -2.6), { armsFront: true, lh: [-12, -118], rh: [18, -132], rprop: { kind: 'phone', rec: true }, brows: 'up', mouth: 'smile', look: [.7, 0] });
      PB.forEach((B, i) => showBag(B, V(-.6 + i * .55, .9, -2.15 - (i % 2) * .15), V(0, 1, 0), V(.2 * (i - 1), 0, 1), { puff: .95, open: 1 }));
      chipsInBowl(CH.slice(7, 15), V(-.62, .763, -2.05), .07, 1); } },
  // 23 · "Best pillow ever.": he lounges back on a heap of puffy bags, his head on one of them (the pillow), eyes shut; he sits up hugging
  //      that pillow, squeezes too hard: it bursts in his face, exactly like frame 0 (2.9 s)
  { t0: T.rest, t1: T.end, name: 'rest', gold: 1,
    cam: u => { const k = ss(seg(u, 1.25, 1.75)), d = V(0, -.12, .06), sh = u > 2.5 ? shake(u - 2.5, .012 * Math.exp(-(u - 2.5) * 4)) : V(0, 0, 0);
      return { pos: LV(V(.1, .95, 1.65), hookCam.pos.clone().add(d), k).add(sh), look: LV(V(-.5, .66, -.85), hookCam.look.clone().add(d), k), fov: 46, focus: lerp(2.7, 2.85, k), aper: lerp(6, 2.5, k) }; },
    set(u, tc) { const k = ss(seg(u, 1.25, 1.75)), pop = 2.5, kp = u - pop, up = ss(seg(u, 1.05, 1.35)), lie = 1 - up; pile(true);
      if (kp < 0) { const hug = ss(seg(u, 1.5, 2.45)), hb = ss(seg(u, 1.05, 1.45));
        put(gus, LV(G0.clone().add(V(.2, -.37, -.12)), G0.clone().add(V(0, -.12, .06)), up), {
          lean: -.8 * lie, tilt: .12 * lie + .06 * Math.sin(tc * 5) * up, lh: [lerp(-26, -38, up), lerp(-176, -96, up)], rh: [lerp(26, 38, up), lerp(-176, -96, up)],
          bendL: lerp(30, 14, up), bendR: lerp(-30, -14, up), lf: [lerp(-4, -13, up), lerp(-34, -3, up)], rf: [lerp(16, 13, up), lerp(-32, -3, up)],
          brows: up > .5 ? 'up' : 'neutral', mouth: up > .5 ? 'grin' : 'smile', open: up > .5 ? .3 : 0, blink: up < .5 ? 1 : 0, squint: hug > .5, look: [0, .6],
          ...(up < .5 ? talk('gus', tc) ?? {} : {}) });
        // the pillow under his head rides up into his arms as he sits up
        const pil = G0.clone().add(V(-.44, .6, -.13));
        showBag(BAG, LV(pil, camRel(.02, -.29, -.98), hb), LV(V(0, 1, -.5).normalize(), camDir(0, .8, -.6), hb).normalize(), LV(V(0, .45, .9).normalize(), camDir(0, .55, .83), hb).normalize(), { puff: 1, open: 0, squash: .1 + .35 * hug }); }
      else { put(gus, G0.clone().add(V(0, -.12, .06)), hookPose(kp, tc)); heldBag(BAG, { puff: lerp(.85, .7, ss(kp / .4)), open: 1 }); blastCrumbs(kp); } } },
];
// the table glares at Gus (shot 10, a freeze); in shot 11 they turn to Nana
function tableGlare(o = {}) {
  const frozen = o.turn === undefined, turn = o.turn ?? 0, lk = frozen ? [.85, .05] : [lerp(.8, .95, turn), lerp(.1, 0, turn)], cross = { armsFront: true, lh: [16, -96], rh: [-16, -92], bendL: -8, bendR: 8 };
  const bh = frozen ? [-28, -150] : [24, -124];
  put(gus, frozen ? V(.66, 0, -.55) : V(1.1, 0, -.95), { lh: frozen ? [-30, -146] : [-34, -84], rh: frozen ? [30, -90] : [30, -112], bendR: -16, brows: 'worried', mouth: 'grin', open: .2, look: [-.5, 0] });
  showBag(FLAT, handWorld(gus, [bh[0], bh[1]], frozen ? .4 : .14), V(.2, -.9, 0), V(0, 0, 1), { puff: 0, open: 1 }, frozen ? 1.35 : 1);
  const m = bagPt(FLAT, 0, .13, 0); for (let i = 0; i < 40; i++) { const k = hash(i * 1.9), p = m.clone().add(V((hash(i * 3) - .5) * .05, -k * .7, (hash(i * 5) - .5) * .05)); CRU.place(i, p, 1, i); }
  put(girl, frozen ? V(-.55, 0, -1.5) : V(-.05, 0, -1.42), { ...cross, brows: 'angry', mouth: 'frown', look: lk, hatRot: .32, hatDx: 7 });
  put(twinA, frozen ? V(-1.0, 0, -2.95) : V(-.62, 0, -2.95), { ...cross, brows: 'angry', mouth: 'frown', look: lk }); put(twinB, frozen ? V(-.2, 0, -2.95) : V(.3, 0, -2.95), { ...cross, brows: 'angry', mouth: 'frown', look: lk });
  put(dad, frozen ? V(-.6, 0, -3.2) : V(1.0, 0, -3.0), { ...cross, brows: 'angry', mouth: 'flat', look: lk });
  put(dj, frozen ? V(-1.3, 0, -3.35) : V(1.85, 0, -3.35), { ...cross, brows: 'skeptic', mouth: 'flat', look: lk });
  put(auntie, frozen ? V(.15, 0, -3.3) : V(-1.25, 0, -2.85), { armsFront: true, lh: [-12, -118], rh: [18, -132], rprop: { kind: 'phone', rec: true }, brows: 'angry', mouth: 'flat', look: lk });
  BWL[0].visible = true; BWL[0].position.copy(BOWL_T); HEAP[0].visible = true; HEAP[0].position.copy(BOWL_T).add(V(0, .012, 0)); HEAP[0].scale.set(1, .35, 1);
}
// the wagon on the stepping stones: a lateral track from the lawn side, low
const RIDE = [T.path - .1, T.chips - .08];
const rideS = t => ss(seg(t, RIDE[0], RIDE[1])) * .985 + seg(t, RIDE[0], RIDE[1]) * .015;
const pBump = (t, at) => Math.exp(-((t - at) ** 2) * 700);
const BUMPS = [11.85, 12.3];
function trackCam(t) { const { p, dir } = pathAt(rideS(t) * .92 + .04), side = V(dir.z, 0, -dir.x).negate(); return { pos: p.clone().addScaledVector(side, 3.0).addScaledVector(dir, .6).add(V(0, .85, 0)).add(shake(t, .003 + .01 * BUMPS.reduce((a, b) => a + pBump(t, b), 0))), look: p.clone().addScaledVector(dir, .6).add(V(0, .8, 0)), fov: 46, focus: 3.05, aper: 6 }; }
function rideOn(t, tc) {
  const { p, dir } = pathAt(rideS(t)), b = BUMPS.reduce((a, x) => a + pBump(t, x), 0), lift = b * .035;
  const top = wagonAt(p, dir, lift); WG.userData.roll(rideS(t) * PL[PL.length - 1]); WG.userData.aim(-.55);
  put(twinA, V(top.x, top.y - .375 + b * .07, top.z).addScaledVector(dir, -.08), { lh: [-34, -150 - b * 10], rh: [34, -150 - b * 10], brows: 'up', mouth: b > .3 ? 'o' : 'grin', open: .7, look: [-.7, 0] });
  put(twinB, V(top.x, top.y - .375 + b * .09, top.z).addScaledVector(dir, .12), { lh: [-34, -146 - b * 10], rh: [34, -146 - b * 10], brows: 'up', mouth: b > .3 ? 'o' : 'grin', open: .7, look: [-.7, 0] });
  const gp = p.clone().addScaledVector(dir, 1.08); gp.y = 0; const moving = t < RIDE[1], tl = talk('gus', tc);
  put(gus, gp, { ...(moving ? walk(t * 1.4) : {}), turn: tl ? .1 : -.6, look: tl ? [.6, 0] : [-1, 0], lean: -.06, brows: 'up', mouth: 'grin', open: .3, ...(tl ?? {}) });
  gus.pose.rh = toCard(gus, WG.localToWorld(V(-.38 - .78 * Math.cos(.55), .14 + .78 * Math.sin(.55), 0))); gus.pose.armsBack = true;
}
// the slide test: TFLAT starts puffy and is squeezed flat on camera (sq 0 → 1); NBAG stays puffy
const slideS = t => .02 + .93 * Math.pow(seg(t, T.slide + .05, T.land), 1.5);
function slideBags(s, sq) {
  for (const [B, x, puff] of [[TFLAT, -.14, 1 - sq], [NBAG, .14, 1]]) { const p = chuteAt(s, x).addScaledVector(SL.n, .006 + .056 * puff);
    showBag(B, p, SL.dir.clone().negate(), SL.n, { puff, squash: B === TFLAT ? .25 * Math.sin(Math.PI * sq) : 0 }); }
}
function landBags(t) {
  const kf = seg(t, T.land, T.land + .3), kp = seg(t, T.land + .05, T.land + .6);
  const fly = (a, b, k, hgt) => { const p = a.clone().lerp(b, k); p.y += Math.sin(Math.PI * k) * hgt; return p; };
  const runF = chuteAt(.98, -.14).addScaledVector(SL.n, .006), runP = chuteAt(.98, .14).addScaledVector(SL.n, .062);
  const LF = V(-2.76, .067, 1.02), LP = V(-2.44, .124, 1.06);
  if (kf < 1) showBag(TFLAT, fly(runF, LF, ei(kf) * .6 + kf * .4, .05), SL.dir.clone().negate().lerp(V(0, 0, -1), kf), SL.n.clone().lerp(V(0, 1, 0), kf), { puff: 0 });
  else { const k = t - T.land - .3; showBag(TFLAT, LF, V(0, 0, -1), V(0, 1, 0), { puff: 0, squash: .2 * Math.exp(-k * 20) }); }
  if (kp < 1) showBag(NBAG, fly(runP, LP, kp, .08), SL.dir.clone().negate().lerp(V(0, 0, -1), kp), SL.n.clone().lerp(V(0, 1, 0), kp), { puff: 1, squash: -.15 * Math.sin(Math.PI * kp) });
  else { const k = t - T.land - .6, h = Math.abs(Math.sin(k * 7.5)) * .2 * Math.exp(-k * 3.2), sq = (Math.abs(Math.sin(k * 7.5)) < .3 ? .45 : -.12) * Math.exp(-k * 3);
    showBag(NBAG, LP.clone().add(V(0, h, 0)), V(0, 0, -1), V(0, 1, 0), { puff: 1, squash: sq }); }
  if (t > T.land + .3) burstCrumbs(0, 50, LF.clone().add(V(0, .01, 0)), V(0, 1, 0), t, T.land + .3, .5, 1, 3);
}
function bowlsAtFoot() { for (const [k, P] of [[1, V(-3.12, 0, .72)], [2, V(-2.08, 0, .72)]]) { BWL[k].visible = true; BWL[k].position.copy(P); } }
function kidsAtFoot() {
  const held = { brows: 'up', mouth: 'o', open: .4, armsFront: true, lh: [-16, -120], rh: [16, -120] };
  put(twinA, V(-3.25, 0, .5), { ...held, look: [.6, -.3] }); put(twinB, V(-1.95, 0, .5), { ...held, look: [-.6, -.3] });
  put(gus, V(-1.55, 0, .2), { ...held, look: [-.8, -.3], lh: [-12, -128], rh: [12, -128] }); put(girl, V(-3.6, 0, .3), { ...held, look: [.8, -.3] });
}
// the result bowls on the party table: crumbs (left), whole chips (right); k = how full
function resultBowls(kL, kR = kL) {
  for (const [k, P] of [[1, TBL.L], [2, TBL.R]]) { BWL[k].visible = true; BWL[k].position.copy(P); }
  HEAP[1].visible = true; HEAP[1].position.copy(TBL.L).add(V(0, .012, 0)); HEAP[1].scale.set(.5 + .5 * ss(kL), .06 + .74 * ss(kL), .5 + .5 * ss(kL));   // full: a mound just over the rim, so the crumbs read from the table's front
  chipsInBowl(CH.slice(7, 15), TBL.R.clone(), .07, kR);
}
// the result (shots 16a–b): the twins pour the two test bags into the bowls; then one crunches a whole chip, thumbs up
function pourBowls(t, tc) {
  const pourL = seg(t, T.bowls + .05, T.bowls + .75), pourR = seg(t, T.bowls + .15, T.bowls + .85);
  resultBowls(pourL, pourR);
  const tiltL = Math.sin(Math.PI * clamp(pourL * 1.1)), tiltR = Math.sin(Math.PI * clamp(pourR * 1.1));
  if (pourL < 1) showBag(TFLAT, TBL.L.clone().add(V(-.1, .2, -.02)), V(lerp(-.2, .8, tiltL), lerp(1, -.3, tiltL), 0), V(0, 0, 1), { puff: 0, open: 1 });
  if (pourR < 1) showBag(NBAG, TBL.R.clone().add(V(.11, .22, -.02)), V(lerp(.2, -.8, tiltR), lerp(1, -.2, tiltR), 0), V(0, 0, 1), { puff: lerp(1, .7, tiltR), open: 1 });
  if (pourL > 0 && pourL < 1) stream(0, 120, bagPt(TFLAT, 0, .12, 0), TBL.L.clone().add(V(0, .04, 0)), t, T.bowls + .1, T.bowls + .75, 1, 1, .015);
  const ooh = t > 35.85 && t < 36.6;
  put(twinA, V(.0, 0, -2.72), { armsFront: true, lh: [-20, -96], rh: [30, -112], brows: 'up', mouth: ooh ? 'o' : 'smile', open: .9, look: [.5, .5] });
  put(twinB, V(.82, 0, -2.72), { armsFront: true, lh: [-30, -112], rh: [20, -96], brows: 'up', mouth: ooh ? 'o' : 'smile', open: .9, look: [-.5, .5] });
  const c0 = T.crunch;
  if (t > c0 + .35) { const bite = t > c0 + 1.1, k = ss(seg(t, c0 + .35, c0 + .8)); CH[14].visible = false;
    twinB.pose.lh = [lerp(-30, -6, k), lerp(-112, -128, k)]; twinB.pose.lprop = { kind: 'chip', bite, ang: .2 }; twinB.pose.mouth = bite && t < c0 + 1.4 ? 'o' : 'grin'; twinB.pose.squint = bite && t < c0 + 1.5;
    if (t > c0 + 1.45) { twinB.pose.rh = [30, -150]; twinB.pose.rprop = { kind: 'thumb' }; }
    twinA.pose.lh = [-10, -110 - 8 * Math.abs(Math.sin(t * 12))]; twinA.pose.rh = [10, -110 - 8 * Math.abs(Math.sin(t * 12))]; }
  put(nana, NANA_T, { lh: [-24, -88], rh: [24, -88], brows: 'up', mouth: 'smile', look: [0, .4], ...(talk('nana', tc) ?? {}) });
  if (t < c0) twinA.visible = twinB.visible = nana.visible = false;   // the close-up of the bowls: the bags pour in from off screen
}
function pile(lounge = false) {   // eight puffy bags heaped into a lounger (lounge: the back three stacked up at the left, under the pillow)
  PILE.forEach((B, i) => { const a = i * 1.7, row = i < 5 ? 0 : 1, x = row ? (i - 6) * .2 : (i - 2) * .17, z = row ? -.12 : (i % 2) * .08;
    if (lounge && row) { const S = [[-.48, .18, -.2, -.2], [-.46, .38, -.22, .25], [-.15, .14, -.3, .1]][i - 5];
      showBag(B, G0.clone().add(V(S[0], S[1], S[2])), V(S[3], .45, -1), V(0, 1, .35), { puff: 1 }); return; }
    showBag(B, G0.clone().add(V(x, row ? .2 : .07, z - .05)), V(Math.sin(a) * .5, row ? .4 : .15, -1), V(Math.cos(a) * .3, 1, .25), { puff: 1 }); });
}
const shotAt = t => SHOTS.find(s => t >= s.t0 && t < s.t1) ?? SHOTS[SHOTS.length - 1];
function reset(t, S) {
  for (const c of cards) { c.visible = false; c.pose = {}; c.glow = 1; }
  for (const B of BAGS) { B.group.visible = false; B.set({ puff: 1 }); }
  SLABS.forEach(m => m.visible = false); CH.forEach(c => c.visible = false); CHB.forEach(c => c.visible = false);
  CRU.hideAll(); HEAP.forEach(h => h.visible = false); BWL.forEach(b => { b.visible = false; b.scale.setScalar(1); });
  LB.visible = WG.visible = RP.visible = EYE.visible = BOXFLOOR.visible = FORK.visible = false; inLight.intensity = 0; inLight.position.copy(IN0).add(V(0, 1.0, 0));
  PUFF.forEach(s => { s.visible = false; s.material.opacity = 0; s.material.color.set('#f0d8a0'); });
  for (const f of Y.flames) f.visible = true;
  for (const o of Y.bunting) o.visible = true;
  beam.intensity = 0;
  keepRed.uniforms.amt.value = S.grey ?? 0;
  const gold = S.gold ?? 0; L.sun.color.set(gold ? '#ffc890' : '#ffd8a8'); L.sun.intensity = gold ? 3.2 : 3.0;
  post.vig.uniforms.amt.value = GRADE.amt; post.vig.uniforms.warm.value = GRADE.warm + .25 * gold; post.vig.uniforms.contrast.value = GRADE.contrast; post.vig.uniforms.sat.value = GRADE.sat + .05 * gold;
  Y.banner.visible = S.name === 'box';
  Y.updateSmoke(t); Y.updateDrops(t); Y.swing.rotation.z = Math.sin(t * 1.3) * .05;
  Y.balloons.rotation.z = Math.sin(t * 1.1) * .04; Y.balloons.rotation.x = Math.sin(t * .9 + 1) * .03;
}

// —— overlays ——
function proj(P) { const p = P.clone().project(camera); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; }
function headline(t, until = 1.5) {   // HALF (white) AIR?! (yellow), one line
  if (t > until) return;
  const s = t < .09 ? lerp(1.12, 1, ei(clamp(t / .09))) : 1 + .02 * Math.exp(-(t - .18) * 8) * Math.cos((t - .18) * 30), out = clamp((until - t) / .12);
  og.save(); og.translate(W / 2, H * .205); og.scale(s, s); og.globalAlpha = out; og.rotate(-.03);
  og.font = '800 132px Baloo2'; og.textBaseline = 'middle'; og.lineJoin = 'round';
  const a = 'HALF ', b = 'AIR?!', wa = og.measureText(a).width, wb = og.measureText(b).width, x0 = -(wa + wb) / 2;
  for (const [txt, x, col] of [[a, x0, '#ffffff'], [b, x0 + wa, '#ffd84a']]) { og.textAlign = 'left'; og.lineWidth = 34; og.strokeStyle = '#000';
    og.save(); og.translate(0, 11); og.fillStyle = '#000'; og.strokeText(txt, x, 0); og.fillText(txt, x, 0); og.restore(); og.strokeText(txt, x, 0); og.fillStyle = col; og.fillText(txt, x, 0); }
  og.restore(); texts.push({ id: 'headline', text: 'HALF AIR?!' });
}
function pow(txt, x, y, t, t0, dur, col = '#ffd84a', rot = -.12, size = 120) {
  const k = t - t0; if (k < 0 || k > dur) return;
  const sc = k < .1 ? lerp(1.5, 1, ei(k / .1)) : 1 + .03 * Math.sin(k * 30);
  og.save(); og.translate(x, y); og.rotate(rot); og.scale(sc, sc); og.globalAlpha = Math.min(1, (dur - k) / .06);
  og.font = `800 ${size}px Baloo2`; og.textAlign = 'center'; og.textBaseline = 'middle'; og.lineJoin = 'round'; og.lineWidth = size * .22; og.strokeStyle = '#1c1418'; og.strokeText(txt, 0, 0); og.fillStyle = col; og.fillText(txt, 0, 0);
  og.restore(); texts.push({ id: 'pow', text: txt });
}
function label(txt, x, y, col = '#ffffff', size = 76, a = 1) {
  if (a <= 0) return; og.save(); og.globalAlpha = a; og.font = `800 ${size}px Baloo2`; og.textAlign = 'center'; og.textBaseline = 'middle'; og.lineJoin = 'round'; og.lineWidth = size * .24; og.strokeStyle = '#1c1418'; og.strokeText(txt, x, y); og.fillStyle = col; og.fillText(txt, x, y); og.restore();
  texts.push({ id: 'label', text: txt });
}
function tag(P, txt, col, a, dx = 0, dy = -170) {   // a paper tag on a string tied to the bag: white words, black outline, ≥ 70 px
  if (a <= 0) return; const p = proj(P), x = clamp(p[0] + dx, 170, W - 170), y = p[1] + dy;
  og.save(); og.globalAlpha = a; og.strokeStyle = '#1c1418'; og.lineWidth = 6; og.beginPath(); og.moveTo(p[0], p[1]); og.quadraticCurveTo((p[0] + x) / 2 + 20, (p[1] + y) / 2, x, y + 48); og.stroke();
  og.font = '800 76px Baloo2'; const w = og.measureText(txt).width + 60; og.fillStyle = col; og.lineWidth = 8; og.lineJoin = 'round'; og.beginPath(); og.roundRect(x - w / 2, y - 48, w, 96, 18); og.fill(); og.stroke();
  og.textAlign = 'center'; og.textBaseline = 'middle'; og.lineWidth = 16; og.strokeStyle = '#1c1418'; og.strokeText(txt, x, y - 2); og.fillStyle = '#ffffff'; og.fillText(txt, x, y - 2); og.restore(); texts.push({ id: 'tag', text: txt });
}
function stamp(t, t0, y = H * .4, word = 'WRONG', x = W / 2, sc = 1) {
  const k = t - t0; if (k < 0) return;
  const s = k < .12 ? lerp(1.9, .95, ei(k / .12)) : .95 + .05 * Math.exp(-(k - .12) * 9) * Math.cos((k - .12) * 30);
  og.save(); og.translate(x, y); og.rotate(-.18); og.scale(s * .92 * sc, s * .92 * sc); og.globalAlpha = clamp(k / .06);
  const w = 860, h = 250; og.lineJoin = 'round';
  og.fillStyle = 'rgba(255,255,255,.3)'; og.strokeStyle = '#e8231a'; og.lineWidth = 22;
  og.beginPath(); og.roundRect(-w / 2, -h / 2, w, h, 30); og.fill(); og.stroke();
  og.lineWidth = 34; og.lineCap = 'round'; const X = -w / 2 + 115; og.beginPath(); og.moveTo(X - 62, -62); og.lineTo(X + 62, 62); og.moveTo(X + 62, -62); og.lineTo(X - 62, 62); og.stroke();
  og.font = '800 190px Baloo2'; og.textAlign = 'center'; og.textBaseline = 'middle'; og.fillStyle = '#e8231a'; og.fillText(word, 110, 16);
  og.restore(); texts.push({ id: 'stamp', text: word });
}
function airBlast(from, to, k, a = 1) {   // white wind streaks from the bag's mouth to the face, fading
  if (k < 0 || k > .9) return; const A = proj(from), B = proj(to), f = 1 - k / .9;
  og.save(); og.lineCap = 'round'; og.strokeStyle = '#ffffff';
  for (let i = 0; i < 9; i++) { const o = (i - 4) * 26, ph = (k * 3.2 + hash(i) * .6) % 1, x0 = lerp(A[0], B[0], ph * .5) + o * (1 - ph * .3), y0 = lerp(A[1], B[1], ph * .5), x1 = lerp(A[0], B[0], .25 + ph * .75) + o * 1.6, y1 = lerp(A[1], B[1], .25 + ph * .75);
    og.globalAlpha = a * f * (.45 + .4 * hash(i * 3)); og.lineWidth = 10 + 10 * hash(i * 7); og.beginPath(); og.moveTo(x0, y0); og.quadraticCurveTo((x0 + x1) / 2 + o * .4, (y0 + y1) / 2, x1, y1); og.stroke(); }
  og.restore();
}
function puffLines(P, k, r0 = 60) {   // air puffing out of a squashed bag
  if (k < 0 || k > .45) return; const c = proj(P), f = 1 - k / .45;
  og.save(); og.strokeStyle = '#ffffff'; og.lineCap = 'round';
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + .3, r = r0 + k * 520; og.globalAlpha = f * .8; og.lineWidth = 12 * f + 3; og.beginPath(); og.moveTo(c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r * .55); og.lineTo(c[0] + Math.cos(a) * (r + 90), c[1] + Math.sin(a) * (r + 90) * .55); og.stroke(); }
  og.restore();
}
function sweatDrop(card, t, t0, side = 1) {
  const k = t - t0; if (k < 0) return; const head = proj(card.pos.clone().add(V(side * .27 * card.scale, 1.52 * card.scale, .02))), y = head[1] + Math.min(1, k / .6) * 50;
  og.save(); og.fillStyle = '#8fd0ff'; og.strokeStyle = '#1c1418'; og.lineWidth = 6; og.beginPath(); og.moveTo(head[0], y - 46); og.quadraticCurveTo(head[0] + 28, y + 6, head[0], y + 18); og.quadraticCurveTo(head[0] - 28, y + 6, head[0], y - 46); og.fill(); og.stroke(); og.restore();
}
function speedLines(t, a = 1, dir = 1) {
  og.save(); og.strokeStyle = 'rgba(255,255,255,.7)'; og.lineCap = 'round';
  for (let i = 0; i < 12; i++) { const y = H * (.15 + .6 * hash(i * 3.1)), x = ((hash(i) * W + t * 2200 * dir) % (W + 400)) - 200, l = 120 + hash(i * 7) * 200; og.lineWidth = 4 + hash(i * 5) * 5; og.globalAlpha = a * (.3 + .4 * hash(i * 9)); og.beginPath(); og.moveTo(x, y); og.lineTo(x - l * dir, y); og.stroke(); }
  og.restore();
}

let texts = [];
function render(t) {
  const S = shotAt(t), u = t - S.t0, tc = on12(t);
  reset(t, S);
  const C = S.cam(u);
  if (!C.still) { const dist = C.pos.distanceTo(C.look), dr = .004 * dist; C.pos = C.pos.clone().add(V(Math.sin(t * .7) * dr, Math.sin(t * .93 + 1) * dr * .7, 0)); C.look = C.look.clone().add(V(Math.sin(t * .61 + 2) * dr * .5, Math.sin(t * .8) * dr * .4, 0)); }
  camera.fov = C.fov; camera.position.copy(C.pos); camera.up.copy(C.up ?? V(0, 1, 0)); camera.lookAt(C.look); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  S.set(u, tc);
  CRU.done();
  const IN = S.loc === 'IN';
  L.setSun(SUN, IN ? IN0 : V(.3, 1, -2), IN ? 3 : 7.5);
  if (!L.baked) { L.bakeEnv(); L.baked = true; }
  for (const c of cards) {
    if (c.visible) c.light = sunlit(c.pos.clone().add(V(0, 1.3 * c.scale, 0)), L.dir) * c.glow;   // glow > 1: a sunbeam on that card
    c.update(camera, H, L.dir, { sunTint: SUN_TINT, shadeTint: SHADE_TINT, lw: 7, limb: 15 });
  }
  post.dof.focus = C.focus; post.dof.aper = C.aper * .45; post.dof.maxCoc = 18;
  if (t < 2) post.dof.aper = Math.min(post.dof.aper, 2.5);
  post.composer.render();
  og.clearRect(0, 0, W, H);
  texts = [];
  const N = S.name;
  if (N === 'hook') { headline(t); airBlast(bagPt(BAG, 0, .13, 0), handWorld(gus, [0, -146], .1), u + .04); }
  if (N === 'fork') { puffLines(bagPt(MB[0], 0, 0, .04), t - 5.3); pow('PFFFT!', W * .3, H * .23, t, 5.3, .6, '#ffffff', -.1, 116); }
  if (N === 'jump') { puffLines(bagPt(MB[1], 0, 0, .04), t - 6.3); pow('PFFFT!', W * .68, H * .23, t, 6.3, .6, '#ffffff', .1, 120); }
  if (N === 'roll') { puffLines(bagPt(MB[3], 0, 0, .04), t - 7.3, 40); pow('PFFFT!', W * .36, H * .22, t, 7.3, .6, '#ffffff', -.08, 132); }
  if (N === 'steps') { const at = [10.644, 10.758, 10.871].filter(a => a <= t).pop(); if (at !== undefined) pow('BUMP!', W * .62, H * .12, t, at, 11.08 - at, '#ffd84a', .12, 104); }   // above the twin, right of Gus
  if (N === 'crack1') pow('CRACK!', W * .5, H * .3, t, 11.14, .25, '#ffd84a', -.1, 130);
  if (N === 'path') pow('BUMP!', W * .3, H * .14, t, 11.85, .45, '#ffd84a', -.1, 110);   // in the sky at the left, clear of Gus's face
  if (N === 'wrong') { stamp(t, 18.95, H * .66, 'WRONG', W * .5, .8); sweatDrop(gus, t, 19.1, 1); }
  if (N === 'test') { puffLines(bagPt(TFLAT, 0, 0, .03), t - 27.3, 50); pow('PFFFT!', W * .25, H * .62, t, 27.3, .7, '#ffffff', -.1, 116); }   // beside the squeezed bag, clear of Nana's face in the wide
  if (N === 'test' || N === 'slide') { const a = clamp((t - 28.25) / .12); tag(bagPt(TFLAT, -.06, .1, 0), 'NO AIR', '#e8432e', a, -60); tag(bagPt(NBAG, .06, .1, 0), 'AIR', '#2f7fd8', a, 60); }
  if (N === 'land') { tag(bagPt(TFLAT, -.06, .1, 0), 'NO AIR', '#e8432e', 1, -90, -230); tag(bagPt(NBAG, .06, .1, 0), 'AIR', '#2f7fd8', 1, 90, -260);
    pow('THUD!', W * .3, H * .3, t, 32.85, .5, '#ffffff', -.12, 120); pow('BOING!', W * .7, H * .3, t, 33.35, .7, '#ffd84a', .12, 124); }
  if (N === 'xray') { const a = clamp((t - 38.8) / .15) * (1 - clamp((t - 41.4) / .15)); if (a > 0) { const g = proj(bagPt(NBAG, .05, 0, 0)); og.save(); og.globalAlpha = a; og.strokeStyle = '#1c1418'; og.lineWidth = 6; og.beginPath(); og.moveTo(g[0], g[1]); og.lineTo(Math.min(W - 250, g[0] + 200), g[1] - 330); og.stroke(); og.restore(); label('NITROGEN', Math.min(W - 250, g[0] + 200), g[1] - 380, '#ffffff', 84, a); } }
  if (N === 'proof') { label('1 MONTH LATER', W / 2, H * .17, '#ffffff', 96, clamp((t - T.proof) / .12));
    const a = clamp((t - T.proof - .15) / .12), PA = bagPt(PB[0], 0, .13, 0), PN = bagPt(PB[1], 0, .13, 0), pa = proj(PA), pn = proj(PN);   // the gas is the only difference
    tag(PA, 'AIR', '#e8432e', a, W * .27 - pa[0], H * .745 - pa[1]); tag(PN, 'NITROGEN', '#2f7fd8', a, W * .68 - pn[0], H * .745 - pn[1]); }
  if (N === 'rest') { const k = t - (T.rest + 2.5); if (k >= 0) { airBlast(bagPt(BAG, 0, .13, 0), handWorld(gus, [0, -146], .1), k); pow('PFFFT!', W * .5, H * .25, t, T.rest + 2.5, .5, '#ffffff', -.08, 140); } }
  if (QS.has('thumb')) headline(.5);
  if (!QS.has('nocap')) { const caps = STORY.caps.filter(c => c.t0 >= 3.0); drawCaps(og, caps, t, W, H); }
}
// sound events (the score carries the music cues; mix.py synthesises these). At most two under any line.
const EV = [
  { t: 0, type: 'rip' }, { t: .02, type: 'pffft', p: 1 },
  { t: 2.4, type: 'plink' },
  { t: 3.02, type: 'bwomp' },
  { t: 5.24, type: 'stab' }, { t: 5.3, type: 'pffft', p: 1.1, hit: 1 }, { t: 6.3, type: 'pffft', p: 1.25, hit: 1 }, { t: 7.05, type: 'roll' }, { t: 7.3, type: 'pffft', p: 1.45, hit: 1 },
  { t: 8.0, type: 'rustle' }, { t: 9.55, type: 'clack', hit: 1 },
  { t: 10.55, type: 'wheels', d: .55 }, { t: 11.4, type: 'wheels', d: 1.1 }, { t: 10.644, type: 'clonk' }, { t: 10.758, type: 'clonk' }, { t: 10.871, type: 'clonk' },
  { t: 11.14, type: 'crack', p: 1, hit: 1 }, { t: 11.45, type: 'sprinkler', d: 1.0 }, { t: 11.85, type: 'bump' }, { t: 12.3, type: 'crack', p: 1.3, hit: 1 },
  { t: 13.8, type: 'rip' },
  { t: 14.75, type: 'sand', d: 1.85 },
  { t: 16.7, type: 'scratch' },
  { t: 18.95, type: 'buzzer', hit: 1 }, { t: 18.95, type: 'stamp' },
  { t: 22.95, type: 'boing', p: .8 },
  { t: 27.3, type: 'pffft', p: 1.0, hit: 1 },
  { t: 29.6, type: 'drumroll', d: 3.25 },
  { t: 31.02, type: 'slide' },
  { t: 32.85, type: 'thud', hit: 1 }, { t: 33.15, type: 'boing', p: 1, hit: 1 }, { t: 33.6, type: 'boing', p: 1.15 },
  { t: 37.45, type: 'crunch', hit: 1 },
  { t: 38.6, type: 'shimmer' },
  { t: 41.85, type: 'rustle' }, { t: 42.4, type: 'chew' }, { t: 43.25, type: 'rustle' }, { t: 44.05, type: 'snap', hit: 1 },
  { t: 44.55, type: 'birds', d: 5.45 },
  { t: 50.9, type: 'rattle' }, { t: 51.4, type: 'rattle' }, { t: 51.9, type: 'rattle' },
  { t: 54.98, type: 'rimshot', hit: 1 },
  { t: 55.3, type: 'blow' }, { t: 55.9, type: 'crunch' }, { t: 56.4, type: 'crunch' },
  { t: 57.1, type: 'birds', d: 2.9 },
  { t: 59.6, type: 'pop', hit: 1 }, { t: 59.6, type: 'rip' }, { t: 59.62, type: 'pffft', p: 1 },   // the same burst as frame 0
];
window.render = render; window.DUR = QS.has('dur') ? +QS.get('dur') : STORY.dur; window.TEXTS = () => texts; window.EV = EV;
window.DBG = { scene, camera, post, Y, cards, L, SHOTS,
  M: { THREE, V, LV, clamp, lerp, seg, ss, eo, eio, ei, back, hash, handWorld, toCard, orient, showBag, bagPt, camRel, camDir, talk, G0, hookCam, IN0,
    gus, nana, girl, twinA, twinB, dad, auntie, dj, BAG, MB, FLAT, TFLAT, NBAG, TW, PB, PILE, GIANT, INNER, SLABS, CH, CHB, CR, HEAP, BWL, LB, WG, RP, EYE, PUFF, keepRed } };   // live patching in a debug page
render(0);
window.READY = true;
