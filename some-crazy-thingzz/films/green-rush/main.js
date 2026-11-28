// "The Green Rush" — what does the square on toothpaste mean? (Some Crazy Thingzz · Toon on Set, 1080×1920, 24 fps)
// Script: Kịch bản 2 (Team 2). Myth Busted: a rumour says black square = chemicals; a supermarket aisle goes mad for the last green tube;
// Nana takes Gus to the factory: the square only tells the machine's eye where to close and cut the tube.
// Page contract: window.READY, window.render(t), window.DUR, window.TEXTS, window.EV. Debug: ?fast · ?ssaa=1.5 · ?nocap · ?dur=1
import * as THREE from 'three';
import { makePost } from '/core/three/post.js';
import { clamp, lerp, seg, ss, eo, eio, ei, back, hash } from '/core/lib.js';
import { makeLight } from './set.js';
import { buildMarket } from './market.js';
import { buildFactory, OX } from './factory.js';
import { makeTube, makePhone, makeCart, makeScooter, makeFist } from './props.js';
import { Card } from './card.js';
import { HAIR, BACK, HAT } from './cast.js';
import { arc } from './toon.js';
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
const camera = new THREE.PerspectiveCamera(40, W / H, .005, 200);
const SSAA = QS.has('fast') ? 1 : +(QS.get('ssaa') ?? 2);
const post = makePost(renderer, scene, camera, W, H, { ssaa: SSAA, ao: false });
post.bloom.strength = .2; post.bloom.threshold = 1.05; post.bloom.radius = .4;
post.vig.uniforms.amt.value = .32; post.vig.uniforms.warm.value = .5; post.vig.uniforms.contrast.value = .25; post.vig.uniforms.sat.value = 1.15;

const L = makeLight(scene, renderer, { sun: '#ffe2b8', sunI: 3.0, sky: '#f4e6d0', ground: '#a08060', hemiI: 1.25, envI: .5, fog: '#f0e2cc' });
L.dome.visible = false;
const bounce = new THREE.DirectionalLight('#ffe8cc', .45); bounce.position.set(2, 2, 3); scene.add(bounce);
const rim = new THREE.DirectionalLight('#cfe0ff', 1.0); rim.position.set(.6, 2.2, -3); scene.add(rim);
const MK = buildMarket(scene), FX = buildFactory(scene);
const envScene = new THREE.Scene();
envScene.add(new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide,
  vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
  fragmentShader: `varying vec3 vD; void main(){ vec3 d = normalize(vD); vec3 c = mix(vec3(.5, .4, .32), vec3(.98, .92, .82), smoothstep(-.3, .35, d.y));
    c += vec3(2., 1.9, 1.7) * smoothstep(.8, .95, dot(d, normalize(vec3(-1., .5, .6)))); gl_FragColor = vec4(c, 1.); }` })));
L.bakeEnv = () => { scene.environment = new THREE.PMREMGenerator(renderer).fromScene(envScene, .02).texture; scene.environmentIntensity = .55; };

// —— cast ——
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const FW = (x, y, z) => V(OX + x, y, z);
const CAPHAT = HAT.cap('#2b5aa0', '#1d3d70'), HARD = HAT.hard('#ffd23a');
const gus = new Card(scene, { shirt: '#5b93d3', pants: '#2b3d63', shoes: '#2a2226', mustache: '#8a5a2b', hair: HAIR.side('#8a5a2b'), hat: CAPHAT });
const nana = new Card(scene, { height: 1.55, shirt: '#7d5aa8', pants: '#5a4378', shoes: '#4a2f2a', cheeks: '#f0a0a0', glasses: true, hair: HAIR.bun('#b8b2ab'), back: BACK.bun('#b8b2ab'),
  detail: (T, lw) => { T.shape([[-15, -100], [15, -100], [21, -50], [0, -46], [-21, -50]], { fill: '#f6ecd8', lw: lw * .6, shade: () => T.fillOnly([[6, -100], [15, -100], [21, -50], [8, -48]], '#e3d5bb') }); } });
const teen = new Card(scene, { height: 1.6, shirt: '#a6e22e', pants: '#3a4a8a', shoes: '#f4f2ec', hair: HAIR.fringe('#4a2f22'), back: BACK.highpony('#4a2f22'), braces: true, cheeks: '#ffb0b8',
  detail: (T, lw) => { T.shape([[-14, -116], [14, -116], [10, -100], [-10, -100]], { fill: '#8cc81e', lw: lw * .6 }); T.line([[-6, -100], [-7, -84]], lw * .5); T.line([[6, -100], [7, -84]], lw * .5);
    T.shape([[-22, -78], [22, -78], [20, -66], [-20, -66]], { fill: '#8cc81e', lw: lw * .5 });   // hoodie pocket
    T.line([[-24, -112], [-20, -122], [20, -122], [24, -112]], lw * 1.3, '#2a2a2e'); for (const s of [-1, 1]) T.shape([[s * 26 - 6, -116], [s * 26 + 6, -116], [s * 26 + 6, -104], [s * 26 - 6, -104]], { fill: '#ff4fa3', lw: lw * .6 }); } });
const gym = new Card(scene, { height: 1.9, shirt: '#e0322a', pants: '#2a2a32', shoes: '#f4f2ec', hair: HAIR.side('#2a2226'), hat: HAT.band('#e0322a', '#ffffff'), bulk: 1.6, limbK: 1.9, headScale: .74,
  torso: [[-30, -118], [30, -118], [32, -100], [20, -70], [16, -60], [0, -58], [-16, -60], [-20, -70], [-32, -100]],
  detail: (T, lw) => { T.shape([[-10, -118], [10, -118], [6, -104], [-6, -104]], { fill: '#fbf7ef', lw: lw * .5 }); T.line(arc(-9, -98, 9, 5, .1 * Math.PI, .9 * Math.PI, 10), lw * .5); T.line(arc(9, -98, 9, 5, .1 * Math.PI, .9 * Math.PI, 10), lw * .5); for (const y of [-84, -76]) { T.line([[-5, y], [-1, y]], lw * .4); T.line([[1, y], [5, y]], lw * .4); } T.line([[-22, -118], [-18, -96]], lw * .45); T.line([[22, -118], [18, -96]], lw * .45); } });
const mom = new Card(scene, { height: 1.66, shirt: '#e0a82e', pants: '#3a4a6a', shoes: '#5a3a2a', hair: HAIR.hijab('#2bb5a8'), back: BACK.hijab('#2bb5a8'), cheeks: '#f6b0a0',
  detail: (T, lw) => { T.line([[0, -114], [0, -62]], lw * .55); for (const y of [-100, -86, -72]) T.dot(-4, y, Math.max(.8, 1.2 * T.zoom()), '#1c1418'); } });
const kid = new Card(scene, { height: .74, shirt: '#ff8a2a', pants: '#ff8a2a', hair: HAIR.curl('#8a5a2b'), headScale: 1.5, cheeks: '#ffb0b8', noLegs: true });
const gramps = new Card(scene, { height: 1.68, shirt: '#6f8a4a', pants: '#5a4a3a', hat: HAT.fedora('#8a5a3a'), hair: HAIR.grey('#d8d4cc'), browCol: '#c8c4bc', browW: 1.9, noLegs: true,
  detail: (T, lw) => { T.shape([[-12, -118], [0, -112], [12, -118], [12, -106], [0, -112], [-12, -106]], { fill: '#d8342a', lw: lw * .55 }); } });
const worker = new Card(scene, { height: 1.64, shirt: '#3d8fe0', pants: '#2a3a5a', shoes: '#2a2226', hair: HAIR.fringe('#5a3a22'), back: BACK.braid('#5a3a22'), hat: HAT.muffs('#e8432e'),
  detail: (T, lw) => { T.shape([[-22, -114], [-6, -114], [-4, -62], [-24, -62]], { fill: '#c8f03a', lw: lw * .55, shade: () => T.fillOnly(rr2(-26, -88, 26, 6), '#e8eef0') }); T.shape([[6, -114], [22, -114], [24, -62], [4, -62]], { fill: '#c8f03a', lw: lw * .55, shade: () => T.fillOnly(rr2(2, -88, 26, 6), '#e8eef0') }); } });
function rr2(x, y, w, h) { return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]; }
const cards = [gus, nana, teen, gym, mom, kid, gramps, worker];
const SUN_TINT = new THREE.Color(1.05, 1.02, .95), SHADE_TINT = new THREE.Color(.96, .93, .92);
const ray = new THREE.Raycaster();
function sunlit(p, dir) { ray.set(p, dir); ray.far = 20; ray.camera = camera; const hits = ray.intersectObjects(scene.children, true).filter(h => h.object.castShadow && h.object.visible && !cards.some(c => c.group === h.object.parent)); return hits.length ? 0 : 1; }
const LV = (a, b, u) => a.clone().lerp(b, u);

// —— props ——
const HERO = makeTube({ body: '#ffffff', stripe: '#1f5fd8', accent: '#e8312a', square: '#0fc436', cap: '#1f5fd8' }); scene.add(HERO.group);   // the last green one
const GTUBE = makeTube({ body: '#ffffff', stripe: '#1f5fd8', accent: '#e8312a', square: '#0c0c0e', cap: '#1f5fd8' }); scene.add(GTUBE.group);                   // Gus's (black square)
const NTUBE = makeTube({ body: '#ffffff', stripe: '#7d5aa8', accent: '#2fb8a8', square: '#0c0c0e', cap: '#7d5aa8' }); scene.add(NTUBE.group);  // Nana's (black square)
const YTUBE = makeTube({ body: '#ffffff', stripe: '#d8342a', accent: '#1f5fd8', square: '#0c0c0e', cap: '#d8342a' }); scene.add(YTUBE.group);                   // the gym guy's (black)
const MTUBE = makeTube({ body: '#ffffff', stripe: '#2fb8a8', accent: '#ffd84a', square: '#d8231a', cap: '#2fb8a8' }); scene.add(MTUBE.group);                   // mom's (red)
const RTUBE = makeTube({ body: '#f6f4ee', stripe: '#3d8fe0', square: '#1f4fd8' }); scene.add(RTUBE.group);                   // grandpa's (blue)
const KTUBE = makeTube({ body: '#fff6e0', stripe: '#ff8a2a', square: '#111114', cap: '#ff8a2a' }); scene.add(KTUBE.group);  // the toddler's
const TUBES = [HERO, GTUBE, NTUBE, YTUBE, MTUBE, RTUBE, KTUBE];
const phone = makePhone(); scene.add(phone.group);
const cart = makeCart(); scene.add(cart); const cart2 = makeCart('#b8c0ca'); scene.add(cart2);
const scooter = makeScooter(); scene.add(scooter);
const FISTS = { gus: makeFist('#5b93d3'), mom: makeFist('#e0a82e'), gym: makeFist(null), gramps: makeFist('#6f8a4a'), nana: makeFist('#7d5aa8'), kid: makeFist('#ff8a2a') };
for (const f of Object.values(FISTS)) scene.add(f.mesh);
const shaker = new THREE.Group(); { const m = new THREE.MeshStandardMaterial({ color: '#7dff3a', roughness: .2, emissive: '#3a8a10', emissiveIntensity: .6 }); const c = new THREE.Mesh(new THREE.CylinderGeometry(.045, .038, .2, 24), m); c.castShadow = true; shaker.add(c); const l = new THREE.Mesh(new THREE.CylinderGeometry(.047, .047, .05, 24), new THREE.MeshStandardMaterial({ color: '#1c1418', roughness: .5 })); l.position.y = .12; shaker.add(l); } scene.add(shaker);
// cream: white blobs (the splat) and drips on the shelf
const creamM = new THREE.MeshStandardMaterial({ color: '#f4fbf8', roughness: .15, metalness: 0 }), mintM = new THREE.MeshStandardMaterial({ color: '#7fdcc0', roughness: .15 });
const CREAM = []; for (let i = 0; i < 26; i++) { const g = new THREE.SphereGeometry(.02 + hash(i) * .03, 12, 8); const m = new THREE.Mesh(g, i % 3 === 1 ? mintM : creamM); m.castShadow = true; scene.add(m); CREAM.push(m); }
// the loose cardboard confetti for the rip montage
const cardM = new THREE.MeshStandardMaterial({ color: '#d9b07a', roughness: .8, side: THREE.DoubleSide });
const CONF = []; for (let i = 0; i < 18; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.03 + hash(i * 3) * .04, .02 + hash(i * 5) * .03), i % 3 ? cardM : new THREE.MeshStandardMaterial({ color: ['#3d8fe0', '#d8342a', '#ffffff'][i % 3], side: THREE.DoubleSide })); scene.add(m); CONF.push(m); }

// two halves of a toothpaste box, ripped off the tube in the inserts
const boxCv = (bg, ac) => { const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, 256, 64); g.fillStyle = ac; g.fillRect(0, 40, 256, 24); g.fillStyle = '#fff'; g.beginPath(); g.arc(40, 22, 12, 0, 7); g.fill(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
const BOXMAT = [new THREE.MeshStandardMaterial({ map: boxCv('#e8f0f8', '#d8342a'), roughness: .6 }), new THREE.MeshStandardMaterial({ map: boxCv('#ffffff', '#d8342a'), roughness: .6 })];
const BOXH = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.BoxGeometry(.052, .11, .046), BOXMAT[0]); m.castShadow = true; scene.add(m); return m; });
// orient a tube: its axis (nozzle → tail) along `axis`, the square's face toward `face`
function orient(T, pos, axis, face, s = 1) {
  const y = axis.clone().normalize(), z0 = face.clone().normalize(), x = new THREE.Vector3().crossVectors(y, z0).normalize(), z = new THREE.Vector3().crossVectors(x, y);
  T.group.position.copy(pos); T.group.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); T.group.scale.setScalar(s); T.group.visible = true;
}
const toCam = p => camera.position.clone().sub(p).normalize();

// —— acting helpers ——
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
function handWorld(card, h, fwd = .05) {
  const right = V(camera.position.x - card.pos.x, 0, camera.position.z - card.pos.z).normalize(); const r = V(right.z, 0, -right.x);
  return card.pos.clone().addScaledVector(r, h[0] / 100 * card.scale).add(V(0, -h[1] / 100 * card.scale, 0)).addScaledVector(right, fwd);
}

// —— staging (market) ——
const GUS0 = V(-.08, 0, .2), TEEN0 = V(.28, 0, -.6), NANA_FAR = V(-.38, 0, -4.6);
const CART0 = V(.22, 0, -2.3), MOM0 = V(.22, 0, -1.72), GYM0 = V(-.06, 0, -1.4), SCOOT0 = V(-.25, 0, -3.4);
const TUBE_SPOT = V(.8, 1.393, -3.0);
const SUN_M = V(-.45, .75, .48).normalize(), SUN_F = V(-.4, .8, .45).normalize();
function seat(card, y) { card.pos.y = y; }

function placeCart(c, p, ry = 0) { c.position.copy(p); c.rotation.y = ry; c.visible = true; }
function kidInCart(c) { const u = c.userData; kid.visible = true; kid.pos.copy(c.localToWorld(V(0, u.seatY - .12, u.seatZ - .05))); }
function grampsOnScooter() { const u = scooter.userData; gramps.visible = true; gramps.pos.copy(scooter.localToWorld(V(0, u.seatY - .62 * gramps.scale + .05, u.seatZ))); }

// —— the factory belt: tube jobs ——
const XS = .26;   // where a tube stops in the eye station (right of the lens)
// job: { t0, body, stripe, sq (colour or null), dwell, chaos, fast, tIn, tFill, tMove, beep, clamp, cut (absolute times), slot }
function jobState(j, t) {
  const NX = FX.NX, fast = j.fast ?? 1, tIn = j.tIn ?? .6 / fast, tFill = j.tFill ?? .5 / fast, tMove = j.tMove ?? .5 / fast, D = j.dwell ?? 1.6;
  const a = j.t0, T1 = a + tIn, T2 = T1 + tFill, T3 = T2 + tMove, T4 = T3 + D, T5 = T4 + .5 / fast, T6 = T5 + .35;
  const beep = j.beep ?? T3 + D * .42, clampT = j.clamp ?? T3 + D * .55, cutT = j.cut ?? T3 + D * .8;
  let x, y = FX.BY + .026, spin = Math.PI * .9, seal = 0, stage = 'in', k = 0, z = 0;
  if (t < a) return null;
  if (t < T1) x = lerp(-2.4, NX, ss((t - a) / tIn));
  else if (t < T2) { x = NX; stage = 'fill'; k = (t - T1) / tFill; }
  else if (t < T3) x = lerp(NX, XS, ss((t - T2) / tMove));
  if (j.fillSpin != null && t < T3) spin = t < T2 ? j.fillSpin : lerp(j.fillSpin, Math.PI * .9, ss((t - T2) / tMove));   // the print shows while it is filled
  else if (t < T4) { x = XS; stage = 'station'; k = (t - T3) / D;
    spin = j.chaos ? (Math.min(t, clampT) - T3) * 30 : lerp(Math.PI * .9, 0, ss((t - T3) / Math.max(.1, beep - .1 - T3)));
    seal = j.chaos ? 0 : ss(seg(t, clampT, clampT + .2)); }
  else if (t < T5) { x = lerp(XS, FX.TX, ss((t - T4) / (T5 - T4))); seal = 1; spin = 0; stage = 'out'; }
  else if (t < T6) { const u = (t - T5) / (T6 - T5); x = lerp(FX.TX, FX.TX + .3 + (j.slot ?? 0) * .07, u); y = lerp(FX.BY + .026, .66, u) + Math.sin(Math.PI * u) * .15; seal = 1; spin = 0; stage = 'hop'; z = .1; }
  else { x = FX.TX + .3 + (j.slot ?? 0) * .07; y = .66; seal = 1; spin = 0; stage = 'tray'; z = .1 + ((j.slot ?? 0) % 2) * .06; }
  if (j.chaos && stage !== 'in' && stage !== 'fill' && t > T3) { spin = stage === 'station' ? (Math.min(t, clampT) - T3) * 30 : 0; }   // spins while the eye searches, stops when clamped
  if (j.front && !j.chaos) spin = 0;
  return { x, y, z, spin, seal, stage, k, T1, T2, T3, T4, D, beep, clamp: clampT, cut: cutT };
}
function runBelt(t, jobs) {
  FX.hideTubes(); let cur = null;
  jobs.forEach((j, i) => {
    const s = jobState(j, t); if (!s) return;
    const T = FX.getTube(i);
    if (T.opts.body !== j.body || T.opts.square !== j.sq || T.opts.stripe !== j.stripe) { T.opts.body = j.body; T.opts.stripe = j.stripe; T.setSquare(j.sq); }
    const crooked = j.chaos && t >= s.clamp;
    T.setSeal(crooked ? 1 : s.seal, 0, crooked ? 1 : 0);
    T.setFill(s.stage === 'in' ? 0 : s.stage === 'fill' ? ss(s.k) : 1);
    T.group.position.set(s.x, s.y, s.z); T.group.rotation.set(0, s.spin, crooked ? .25 : 0); T.group.scale.setScalar(1);
    if (s.stage === 'station') cur = { ...s, T, j };
    if (s.stage === 'fill') cur = cur ?? { ...s, T, j };
  });
  return cur;
}
function stationRig(t, cur) {   // jaws, blade, nozzle, eye and LED follow the job in the station
  let jy = FX.BY + .45, gap = .1, bx = XS + .26, look = [-.2, .1], open = 1, spiral = 0, led = '#2a4a2a', sweat = 0, nozzleY = FX.BY + .5;
  FX.rope.visible = false;
  if (cur && cur.stage === 'fill') { const d = Math.sin(Math.PI * clamp(cur.k * 1.15)); nozzleY = FX.BY + .5 - .2 * d; const tip = nozzleY - .07, lvl = FX.BY + .026 + .19 * (.08 + .82 * ss(cur.k)); if (cur.k > .1 && cur.k < .85 && tip > lvl) { FX.rope.visible = true; FX.rope.position.set(FX.NX, (tip + lvl) / 2, 0); FX.rope.scale.set(1, tip - lvl, 1); } }
  if (cur && cur.stage === 'station') {
    if (cur.j.chaos) {
      look = [Math.sin(t * 19) * .9, Math.cos(t * 23) * .8]; spiral = t > cur.T3 + .35 ? t : 0; sweat = clamp((t - cur.T3) * 1.5);
      const c = seg(t, cur.clamp - .08, cur.clamp) * (1 - seg(t, cur.clamp + .45, cur.clamp + .65)); jy = lerp(FX.BY + .45, FX.BY + .12, ei(c)); gap = lerp(.1, .03, c);   // no square: the jaws clamp the MIDDLE (wrong place), then lift
    } else {
      const k0 = ss((t - cur.T3) / Math.max(.1, cur.beep - cur.T3)); look = [lerp(-.2, .9, k0), lerp(.1, .5, k0)];
      if (t > cur.beep) led = '#3dff6a';
      const c = seg(t, cur.clamp - .12, cur.clamp) * (1 - seg(t, cur.clamp + .3, cur.clamp + .45)); jy = lerp(FX.BY + .45, FX.BY + .205, ei(c)); gap = lerp(.1, .028, ei(c));
      bx = lerp(XS + .26, XS - .26, ss(seg(t, cur.cut - .05, cur.cut + .12)));
    }
  }
  FX.jaws[0].position.set(XS - gap, jy, 0); FX.jaws[1].position.set(XS + gap, jy, 0);
  FX.blade.position.set(bx, FX.BY + .225, 0); FX.nozzle.position.set(FX.NX, nozzleY, 0);
  FX.ledM.color.set(led);
  FX.strip.visible = false;
  if (cur && cur.stage === 'station' && !cur.j.chaos && t > cur.cut) { const k = t - cur.cut; FX.strip.visible = k < .8; FX.strip.position.set(XS + .02 + k * .05, FX.BY + .026 + .19 + .004 - 2.4 * k * k, .01 + k * .06); FX.strip.rotation.set(k * 6, 0, k * 4); }
  return { look, open, spiral, sweat };
}

// —— shots (final clock: story.json dur 39.9) ——
const camRel = (x, y, z) => camera.position.clone().add(new THREE.Vector3(x, y, z).applyQuaternion(camera.quaternion));
const camDir = (x, y, z) => new THREE.Vector3(x, y, z).applyQuaternion(camera.quaternion).normalize();
const hookCam = { pos: V(.02, 1.4, 3.3), look: V(-.04, 1.3, .2), fov: 40, focus: 2.2, aper: 1.2 };
// the hero tube held side-on in front of Gus: cap at the far end, tail toward the lens, its square facing us
function heldTube(T, s = 1.2) { const a = camDir(.6, -.15, .78), f = camDir(0, 0, 1), tail = camRel(.05, -.085, -.5); orient(T, tail.clone().addScaledVector(a, -T.L * s), a, f, s); }
const HERO_JOB = { t0: 22.15, tIn: .5, tFill: 1.2, tMove: .4, fillSpin: .5, dwell: 3.6, beep: 24.95, clamp: 26.0, cut: 26.53, body: '#ffffff', stripe: '#1f5fd8', sq: '#0c0c0e', slot: 0 };
const ALARM = u => Math.max(Math.sin(Math.PI * seg(u, .72, .9)), Math.sin(Math.PI * seg(u, .95, 1.13)));   // the chaos alarm: two short pulses
const CHAOS_JOB = { t0: 28.65, tIn: .3, tFill: .3, tMove: .3, dwell: 2.6, clamp: 30.1, chaos: true, body: '#f6f4ee', stripe: '#2f7fd8', sq: null };
const TRAY = [['#f6f4ee', '#2f7fd8', '#111114'], ['#cfe8ff', '#1f4fd8', '#173a8a'], ['#d8342a', '#ffffff', '#2fb84a'], ['#ffd84a', '#d8342a', '#d8231a'], ['#f6f4ee', '#7d5aa8', '#7d5aa8']];
const QUEUE = [TRAY[3], TRAY[4], ['#ffffff', '#1f5fd8', '#14b83a'], ['#ffffff', '#1f5fd8', '#0c0c0e'], TRAY[1], TRAY[2]], QT0 = 32.1, QSTEP = .5, QGAP = .14;   // the 4th (beeps at ~33.95, last in the shot) looks like Gus's: black on white
// the queue: tube i sits at XS + (n - i) * QGAP, where n steps up by one every QSTEP; the station tube beeps, is clamped and cut, then moves on
function queueBelt(t) {
  FX.hideTubes(); const p = (t - QT0) / QSTEP, n = Math.floor(p) + ss(clamp((p - Math.floor(p)) / .35)), f = p - Math.floor(p);
  let look = [-.2, .1], led = '#2a4a2a';
  QUEUE.forEach((c, i) => { const T = FX.getTube(i); if (T.opts.body !== c[0] || T.opts.square !== c[2] || T.opts.stripe !== c[1]) { T.opts.body = c[0]; T.opts.stripe = c[1]; T.setSquare(c[2]); }
    const x = XS + (n - i - 1) * QGAP, past = n - i - 1;   // past > 0: already through the station
    const here = Math.abs(past) < .01 && f > .35, sealK = past > .01 ? 1 : here ? ss(seg(f, .62, .78)) : 0;
    T.setSeal(sealK); T.setFill(1); T.group.position.set(x, FX.BY + .026, 0); T.group.rotation.set(0, 0, 0); T.group.scale.setScalar(1); T.group.visible = x > -.45 && x < .75;
    if (here) { look = [.9, .5]; if (f > .4) led = '#3dff6a'; } });
  const c = f > .55 && f < .9 ? Math.sin(Math.PI * seg(f, .55, .9)) : 0; FX.jaws[0].position.set(XS - lerp(.1, .028, c), lerp(FX.BY + .45, FX.BY + .205, c), 0); FX.jaws[1].position.set(XS + lerp(.1, .028, c), lerp(FX.BY + .45, FX.BY + .205, c), 0);
  FX.blade.position.set(lerp(XS + .26, XS - .26, ss(seg(f, .8, .92))), FX.BY + .225, 0); FX.ledM.color.set(led); return { look };
}
const SHOTS = [
  { t0: 0, t1: 1.6, name: 'hook', loc: 'M',
    cam: u => ({ ...hookCam, pos: hookCam.pos.clone().add(V(0, -.03 * Math.exp(-u * 6), .14 * Math.exp(-u * 6))).add(shake(u, .01 * Math.exp(-u * 2.5) + .002)) }),
    set(u, tc) { gus.visible = true; gus.pos.copy(GUS0);
      gus.pose = { lh: [-44, -92], rh: [40, -96], bendL: 12, bendR: -14, brows: 'shock', mouth: 'o', open: .9, look: [.4, .7], turn: .1, lean: -.07 * Math.exp(-u * 5) * Math.cos(u * 18), sq: 1 + .08 * Math.exp(-u * 5) * Math.cos(u * 30), stache: [0, -2 - 3 * Math.exp(-u * 4), 0], ...(talk('gus', tc) ?? {}) };
      heldTube(GTUBE); GTUBE.group.position.add(shake(tc * 2, .006 * Math.exp(-u * 2) + .002)); } },
  { t0: 1.6, t1: 3.7, name: 'post', loc: 'M',
    cam: u => { const w = 1 - eo(u / .2); return { pos: LV(V(.34, 1.38, 1.9), V(.36, 1.37, 1.7), ss(u / 2.1)).add(V(w * -.8, 0, 0)), look: V(.22 + w * -.9, 1.28, -.6), fov: 40, focus: .47, aper: 2.2 }; },   // focus on the phone (the post must read)
    set(u, tc) { teen.visible = true; teen.pos.copy(TEEN0);
      teen.pose = { lh: [-30, -88], rh: [lerp(28, 36, ss(u / .3)), -110], bendL: 10, bendR: -16, brows: 'up', mouth: 'grin', open: .4, look: [-.3, .2], turn: -.1, bob: Math.sin(u * 14) * 1.5, ...(talk('teen', tc) ?? {}) };
      const ph = camRel(-.047, -.036, -.45); phone.group.position.copy(ph).add(V(Math.sin(u * 14) * .004, 0, 0)); phone.group.lookAt(camera.position.clone().add(V(-.15, 0, 0))); phone.group.rotateZ(.08); phone.group.visible = true;   // closer than before: the post's words read at phone size
      phone.draw({ heart: (u > .5 && u < .9) ? (u - .5) / .4 : (u > 1.2 && u < 1.6) ? (u - 1.2) / .4 : 0, likes: u > 1.2 ? '99K' : '98K' });
      gym.visible = true; gym.pos.copy(V(-.15, 0, -2.5)); gym.pose = { lh: [-40, -80], rh: [40, -80], brows: 'neutral', mouth: 'flat', look: [.4, 0] };
      mom.visible = true; mom.pos.copy(V(.1, 0, -3.2)); mom.pose = { lh: [-24, -80], rh: [24, -80], brows: 'neutral', mouth: 'smile', look: [-.3, 0] }; } },
  { t0: 3.7, t1: 5.35, name: 'alarm', loc: 'M',   // chest-height camera (pitch under 8°), the crowd soft behind
    cam: u => ({ pos: LV(V(.38, 1.62, 3.4), V(.4, 1.62, 3.7), ss(u / 1.6)), look: V(-.12, 1.82, -.5), fov: 48, focus: 3.25, aper: 12 }),
    set(u, tc) { placeCart(cart2, V(-.38, 0, .25), 0); gus.visible = true; gus.pos.copy(V(-.38, .52, .2));
      gus.pose = { armsFront: true, lh: [-24, -128], rh: [24, -128], bendL: 26, bendR: -26, brows: 'shock', mouth: 'o', open: 1, look: [.3, -.2], lean: -.05, ...(talk('gus', tc) ?? {}) };
      const turn = ss(seg(u, .5, .75)), hop = Math.sin(Math.PI * seg(u, .5, .75)) * 6;
      placeCart(cart, V(.3, 0, -2.3), 0); kidInCart(cart); kid.pose = { lh: [-24, -104], rh: [24, -104], brows: 'up', mouth: 'o', open: .6, look: [0, -.3 * turn], bob: -hop };
      mom.visible = true; mom.pos.copy(V(.3, 0, -1.72)); mom.pose = { lh: [-20, -78], rh: [20, -78], brows: turn > .5 ? 'shock' : 'neutral', mouth: turn > .5 ? 'o' : 'smile', open: .5, look: [-.5, -.3], turn: lerp(.8, -.2, turn), bob: -hop };
      gym.visible = true; gym.pos.copy(V(.0, 0, -2.6)); gym.pose = { lh: [-40, -80], rh: [36, -112], brows: turn > .5 ? 'shock' : 'neutral', mouth: turn > .5 ? 'o' : 'flat', look: [-.4, -.3], turn: lerp(-.8, -.1, turn), bob: -hop };
      scooter.visible = true; scooter.position.copy(V(.35, 0, -3.6)); scooter.rotation.y = Math.PI; grampsOnScooter(); gramps.pose = { lh: [-24, -86], rh: [24, -86], brows: turn > .5 ? 'shock' : 'neutral', mouth: 'o', open: .3 * turn, look: [-.4, -.3], turn: lerp(.8, -.1, turn), bob: -hop }; } },
  { t0: 5.35, t1: 5.95, name: 'rip', loc: 'M',   // mom rips her box: a RED square
    cam: u => ({ pos: LV(V(.36, 1.28, 1.15), V(.36, 1.28, 1.0), eo(u / .15)), look: V(.38, 1.18, -1.25), fov: 40, focus: 2.2, aper: 7 }),
    set(u, tc) { mom.visible = true; mom.pos.copy(V(.2, 0, -1.25));
      mom.pose = { lh: [-30, -112], rh: [36, -100], bendR: -16, brows: 'angry', mouth: 'teeth', look: [.7, .3], turn: .15 };   // mouth shut: Gus's caption is still up
      const hp = handWorld(mom, [36, -100], .2), show = ss(seg(u, .22, .36)), lensM = camRel(.0, -.12, -.45);   // the insert ends on her tube: the red square to camera
      orient(MTUBE, hp.clone().add(V(0, -.06, 0)).lerp(lensM, show), V(.08, 1, .05).lerp(camDir(0, 1, 0), show), V(0, 0, 1).lerp(camDir(0, 0, 1), show), lerp(1.7, 1.1, show));
      const bc = handWorld(mom, [0, -100], .32);   // the box, torn in front of her chest: halves fly apart and fall
      BOXH.forEach((b, n) => { const kk = eo(seg(u, 0, .3)), sd = n ? 1 : -1; b.visible = true; b.material = BOXMAT[1]; b.scale.setScalar(1.5); b.position.copy(bc).add(V(sd * (.035 + .26 * kk), .03 + .16 * kk - 1.1 * u * u, .04 * kk)); b.rotation.set(kk * 1.2, 0, -sd * kk * 1.9); });
      CONF.forEach((m, n) => { const a = n / CONF.length * 6.28, r = .05 + u * (.3 + hash(n) * .3); m.visible = u < .55; m.position.copy(bc).add(V(Math.cos(a) * r, .1 + Math.sin(a) * r * .8 - u * u * .4, .05)); m.rotation.set(u * 9 + n, u * 7, n); }); } },
  { t0: 5.95, t1: 8.25, name: 'gym', loc: 'M',
    cam: u => { const z = eo(seg(u, .55, .7)), n = ss(seg(u, .45, .62)); return { pos: LV(V(-.02, 1.5, 1.2), V(-.04, 1.52, .75), z), look: V(-.06, 1.36, -1.4), fov: 42, focus: lerp(2.4, .62, n), aper: lerp(8, 3, n) }; },   // focus moves to the tube at the lens
    set(u, tc) { gym.visible = true; gym.pos.copy(GYM0);
      const thr = ss(seg(u, 1.9, 2.1)), hold = [26, -100];   // the tube at chest height, square beside his face (stays in frame after the push-in)
      gym.pose = { lh: [-46, -100], bendL: 14, rh: thr < .5 ? hold : [lerp(40, 70, thr), lerp(-140, -175, thr)], bendR: -18, brows: u > .5 ? 'shock' : 'up', mouth: u > .5 ? 'o' : 'flat', open: 1, look: u < .5 ? [.4, .3] : [.3, .2], sq: u > .6 ? 1.05 : 1, ...(talk('gym', tc) ?? {}) };
      shaker.visible = true; shaker.position.copy(handWorld(gym, [-46, -100], .08)).add(V(0, .06, 0));
      const hp = handWorld(gym, hold, .22);
      const near = ss(seg(u, .45, .62)), lens = camRel(.085, -.115, -.5), at = hp.clone().add(V(0, -.07, 0)).lerp(lens, near);   // on "Black" the tube comes to the lens
      if (thr < .05) orient(YTUBE, at, V(-.15, 1, .1).lerp(camDir(0, 1, 0), near), V(0, 0, 1).lerp(camDir(0, 0, 1), near), lerp(1.8, 1.38, near));
      else { const k = u - 1.95; YTUBE.group.visible = true; YTUBE.group.scale.setScalar(1.38); YTUBE.group.position.copy(lens).add(V(.6 * k, 2.2 * k - 6 * k * k, .3 * k)); YTUBE.group.position.y = Math.max(.03, YTUBE.group.position.y); YTUBE.group.rotation.set(k * 14, k * 9, 0); }
      BOXH.forEach((b, n) => { const kk = eo(seg(u, 0, .3)), sd = n ? 1 : -1; b.visible = u < .6; b.material = BOXMAT[0]; b.scale.setScalar(1.5); b.position.copy(hp).add(V(sd * (.04 + .3 * kk), .1 + .16 * kk - 1.1 * u * u, .05 * kk)); b.rotation.set(kk * 1.2, 0, -sd * kk * 1.9); });   // halves fly apart left/right
      teen.visible = true; teen.pos.copy(V(.3, 0, -2.4)); teen.pose = { lh: [-30, -88], rh: [30, -110], brows: 'up', mouth: 'grin', open: .3, look: [-.6, 0] }; } },
  { t0: 8.25, t1: 10.75, name: 'last', loc: 'M',   // the push-in ends with the tube ≥ 50% of the frame height, clear and saturated (no haze)
    cam: u => u < 1.2 ? { pos: LV(V(.4, 1.36, 1.5), V(.4, 1.36, 1.3), ss(u / 1.2)), look: V(.3, 1.28, -.6), fov: 40, focus: 2.0, aper: 8 }
      : { pos: LV(V(-.05, 1.46, -1.9), V(.4, 1.48, -2.71), ss((u - 1.2) / 1.1)), look: LV(V(.55, 1.36, -3.0), TUBE_SPOT.clone().add(V(0, .1, 0)), ss((u - 1.2) / .8)), fov: 40, focus: lerp(1.3, .5, ss((u - 1.2) / 1.1)), aper: 3 },
    set(u, tc) { MK.setBay(false);
      if (u >= 1.2) { MK.motes.visible = false; post.vig.uniforms.contrast.value = .42; post.vig.uniforms.sat.value = 1.3; MK.spot.intensity *= .3; MK.spotM.color.setScalar(1.0); }
      orient(HERO, TUBE_SPOT.clone().add(V(0, .026, 0)), V(0, 1, 0), V(-1, 0, .3));
      if (u < 1.2) { teen.visible = true; teen.pos.copy(TEEN0); const up = ss(u / .25);
        teen.pose = { lh: [-30, -88], rh: [lerp(30, 46, up), lerp(-110, -146, up)], bendR: -16, brows: 'up', mouth: 'grin', open: .4, look: [-.2, -.3], turn: -.1, ...(talk('teen', tc) ?? {}) };
        phone.group.visible = true; phone.group.position.copy(handWorld(teen, [lerp(30, 46, up), lerp(-110, -146, up)], .15)).add(V(0, .07, 0)); phone.group.lookAt(camera.position); phone.group.scale.setScalar(1.6); phone.draw({ heart: 0, likes: '99K' }); } } },
  { t0: 10.75, t1: 11.85, name: 'race', loc: 'M',
    cam: u => { const z = lerp(-.4, -1.9, u / 1.1); return { pos: V(-2.4, 1.05, z).add(shake(u, .01)), look: V(.7, .95, z), fov: 64, focus: 2.5, aper: 7, noLeft: true }; },
    set(u, tc) { MK.setBay(false); orient(HERO, TUBE_SPOT.clone().add(V(0, .026, 0)), V(0, 1, 0), V(-1, 0, .3));
      const zc = lerp(-.4, -1.9, u / 1.1), run = s => Math.sin(u * s);
      scooter.visible = true; scooter.position.copy(V(.1, 0, zc - .62)); scooter.rotation.y = Math.PI; grampsOnScooter(); gramps.pose = { lh: [-30, -92], rh: [30, -92], brows: 'angry', mouth: 'teeth', look: [-1, 0], turn: -.6, hatLift: 8 + run(20) * 3 };
      placeCart(cart, V(.12, 0, zc + .2), 0); kidInCart(cart); kid.pose = { lh: [-24, -150], rh: [24, -150], brows: 'up', mouth: 'grin', open: .6, look: [-.6, 0] };
      mom.visible = true; mom.pos.copy(V(.12, 0, zc + .78)); mom.pose = { lh: [-14, -96], rh: [14, -96], brows: 'angry', mouth: 'teeth', look: [-1, 0], turn: -.6, lean: -.12, bob: Math.abs(run(26)) * -5, lf: [-13 + run(13) * 14, -3], rf: [13 - run(13) * 14, -3] };
      gym.visible = true; gym.pos.copy(V(.45, 0, zc + .62)); gym.pose = { lh: [-50 + run(13) * 20, -80], rh: [50 - run(13) * 20, -80], brows: 'angry', mouth: 'teeth', look: [-1, 0], turn: -.6, lean: -.15, bob: Math.abs(run(26)) * -6, lf: [-13 + run(13) * 14, -3], rf: [13 - run(13) * 14, -3] };
      gus.visible = true; gus.pos.copy(V(-.2, -.35, zc - .18)); gus.pose = { lh: [-50, -150], rh: [50, -150], brows: 'shock', mouth: 'o', open: .8, look: [-1, 0], turn: -.6, lean: -.25 }; } },
  { t0: 11.85, t1: 13.35, name: 'tug', loc: 'M',
    cam: u => u < .35 ? { pos: V(.12, 1.56, -2.72), look: V(.78, 1.5, -3.0), fov: 36, focus: .72, aper: 8 } : { pos: V(-2.35, 1.35, -3.0).add(V(0, 0, Math.sin(u * 9) * .03)), look: V(.3, 1.15, -3.0), fov: 50, focus: 2.7, aper: 8, noLeft: true },
    set(u, tc) { MK.setBay(false);
      const pull = u < .35 ? 0 : .3 + .25 * Math.abs(Math.sin((u - .35) * 7));
      if (u < .35) {   // three fists slam onto the tube
        orient(HERO, TUBE_SPOT.clone().add(V(0, .026, 0)), V(0, 1, 0), V(-1, 0, 0));
        const k = eo(seg(u, 0, .12)); [['gus', -.09], ['mom', 0], ['gym', .09]].forEach(([w, dz], i) => { const f = FISTS[w]; f.mesh.visible = true; f.mesh.position.copy(TUBE_SPOT.clone().add(V(-.06, .1 + (1 - k) * .4 + i * .03, dz))); f.mesh.lookAt(camera.position); f.mesh.scale.setScalar(w === 'gym' ? 1.2 : .9); f.mesh.rotateZ(Math.PI); });
      } else {
        HERO.group.visible = true; const c = V(.25, 1.06, -3.0), K = 2.2; orient(HERO, c.clone(), V(0, 0, -1), V(-1, .2, 0)); HERO.group.scale.set(K * (1 - pull * .3), K * (1 + pull * 1.4), K * (1 - pull * .3));
        HERO.group.position.z = c.z + .095 * K * (1 + pull * 1.4); HERO.setSeal(1, ss(seg(u, .9, 1.5)) * .35);
        const yy = -116;
        mom.visible = true; mom.pos.copy(V(.42, 0, -2.45 - pull * .05)); mom.pose = { lh: [-50, yy + 10], rh: [-30, yy + 8], bendL: -10, bendR: -10, brows: 'angry', mouth: 'teeth', look: [1, 0], turn: .6, lean: .1, ...(talk('mom', tc) ?? {}) };
        gym.visible = true; gym.pos.copy(V(.42, 0, -3.6 + pull * .05)); gym.pose = { lh: [40, yy + 30], rh: [60, yy + 26], bendL: 10, bendR: 10, brows: 'angry', mouth: 'teeth', look: [-1, 0], turn: -.6, lean: -.1 };
        gus.visible = true; gus.pos.copy(V(.55, 0, -3.05)); gus.pose = { lh: [-20, -110], rh: [20, -110], brows: 'angry', mouth: 'teeth', look: [0, -.2] };
      } } },
  { t0: 13.35, t1: 14.15, name: 'splat', loc: 'M',
    cam: u => ({ pos: V(-2.2, 1.3, -3.0).add(shake(u, .02 * Math.exp(-u * 6))), look: V(.3, 1.18, -3.0), fov: 50, focus: 2.5, aper: 8, noLeft: true }),
    set(u, tc) { MK.setBay(false); HERO.group.visible = false;
      const k = clamp(u / .25);
      CREAM.forEach((m, i) => { const a = hash(i * 7) * 6.28, r = .1 + hash(i * 3) * .5; m.visible = true;
        m.position.set(lerp(.25, .25 + Math.cos(a) * .3, eo(k)), lerp(1.06, 1.06 + Math.sin(a) * r * .8, eo(k)) - (i % 3 === 0 ? u * .03 : 0), lerp(-3.0, -3.0 + (hash(i * 11) - .5) * 1.2, eo(k))); m.scale.setScalar(k > .2 ? 1 : .5); });
      const yy = -116;
      mom.visible = true; mom.pos.copy(V(.42, 0, -2.5)); mom.pose = { lh: [-40, yy + 30], rh: [-20, yy + 30], brows: 'shock', mouth: 'o', open: .3, look: [0, 0], turn: .3, cream: k, blink: (u > .45 && u < .55) ? 1 : 0 };
      gym.visible = true; gym.pos.copy(V(.42, 0, -3.55)); gym.pose = { lh: [40, yy + 40], rh: [60, yy + 40], brows: 'shock', mouth: 'o', open: .3, look: [0, 0], turn: -.3, cream: k, blink: (u > .55 && u < .65) ? 1 : 0 };
      gus.visible = true; gus.pos.copy(V(.55, 0, -3.05)); gus.pose = { lh: [-30, -100], rh: [30, -100], brows: 'shock', mouth: 'o', open: .3, look: [0, 0], cream: k, blink: (u > .65 && u < .75) ? 1 : 0 }; } },
  { t0: 14.15, t1: 15.25, name: 'wrong', loc: 'M',
    cam: u => ({ pos: V(.3, 1.3, -1.2), look: V(.3, 1.3, -2.2), fov: 40, focus: .3, aper: 6 }),
    set(u, tc) { phone.group.visible = true; phone.group.position.copy(camera.position.clone().add(V(0, -.005, -.205))); phone.group.lookAt(camera.position); phone.group.rotateZ(-.04);
      phone.draw({ heart: 0, likes: '99K', cracked: u > .12, cream: true, bare: true }); } },
  { t0: 15.25, t1: 16.65, name: 'actually', loc: 'M',
    cam: u => ({ pos: LV(V(.25, 1.38, 2.5), V(.15, 1.38, 2.3), ss(u / 1.2)), look: LV(V(.3, 1.15, -1.6), V(.15, 1.15, -1.6), ss(u / 1.2)), fov: 46, focus: 3.4, aper: 10 }),
    set(u, tc) { MK.setBay(false);
      const walk = eo(seg(u, 0, .6));
      nana.visible = true; nana.pos.copy(V(lerp(1.0, .3, walk), 0, -1.0)); nana.pose = { lh: [-24, -92], rh: [34, -108], bendR: -14, brows: 'skeptic', mouth: 'flat', look: [-.8, 0], turn: -.3, bob: walk < 1 ? Math.abs(Math.sin(u * 14)) * -3 : 0, ...(talk('nana', tc) ?? {}) };
      orient(NTUBE, handWorld(nana, [34, -108], .08), V(.2, 1, .1), V(0, 0, 1), .9);
      const cr = { cream: 1, brows: 'up', mouth: 'flat' };
      gus.visible = true; gus.pos.copy(V(-.4, 0, -2.0)); gus.pose = { ...cr, lh: [-30, -80], rh: [30, -80], look: [.7, 0] };
      mom.visible = true; mom.pos.copy(V(-.05, 0, -2.4)); mom.pose = { ...cr, lh: [-30, -80], rh: [30, -80], look: [.7, 0] };
      gym.visible = true; gym.pos.copy(V(-.15, 0, -3.25)); gym.pose = { ...cr, lh: [-40, -80], rh: [40, -80], look: [.7, 0] };
      CREAM.forEach((m, i) => { m.visible = i < 14; m.position.set(-.6 + hash(i * 3) * 1.2, .02, -1.8 - hash(i * 5) * 1.6); m.scale.set(1.6, .3, 1.6); }); } },
  { t0: 16.65, t1: 18.7, name: 'notyou', loc: 'M',
    cam: u => { const w = ei(seg(u, 1.8, 2.05)); return { pos: LV(V(.28, 1.3, 1.25), V(.28, 1.3, 1.08), ss(u / 1.75)), look: V(.28 + w * 2.6, 1.22, -1.0), fov: 40, focus: 2.15, aper: 7 }; },   // whip-out into the cut (whoosh 18.55)
    set(u, tc) { nana.visible = true; nana.pos.copy(V(.3, 0, -1.0));
      nana.pose = { lh: [-24, -92], rh: [30, -100], brows: 'neutral', mouth: 'smile', look: [0, 0], turn: 0, blink: blink(tc, 1), ...(talk('nana', tc) ?? {}) };
      const tap = u > .9 && u < 1.2 ? .006 * Math.sin((u - .9) * 40) : 0;
      orient(NTUBE, camRel(-.12, -.15, -.65 + tap), V(1, .18, .3), V(-.15, 0, 1));
      FISTS.nana.mesh.visible = true; FISTS.nana.mesh.position.copy(NTUBE.group.position.clone().addScaledVector(NTUBE.group.up.clone().applyQuaternion(NTUBE.group.quaternion), .05).add(V(0, -.005, .02))); FISTS.nana.mesh.lookAt(camera.position); FISTS.nana.mesh.scale.setScalar(.38); } },
  // —— factory ——
  // the machine is the subject (eye, belt, tubes, sharp, most of the frame); Nana stands behind the belt like an operator and points at the eye (Gus is out of this frame)
  { t0: 18.7, t1: 20.55, name: 'factory', loc: 'F',
    cam: u => { const k = ss(u / .55); return { pos: LV(FW(.48, 1.45, 1.35), FW(.44, 1.45, 1.2), ss(u / 1.85)), look: LV(FW(-.4, 2.7, -2.57), FW(-.25, 1.02, -.35), k), fov: 52, focus: lerp(4.2, 1.75, k), aper: 5 }; },   // opens on the sign, tilts down to the machine
    set(u, tc) { FX.beltTex.offset.x = -(tc * .5 % 1);
      nana.visible = true; nana.pos.copy(FW(-.86, 0, -.95));
      nana.pose = { lh: [-24, -96], rh: [lerp(30, 70, ss(u / .4)), lerp(-96, -132, ss(u / .4))], bendR: -6, brows: 'up', mouth: 'smile', look: [.8, -.1], turn: .3, ...(talk('nana', tc) ?? {}) };
      runBelt(tc, [17.9, 18.5, 19.1, 19.7].map((t0, i) => ({ t0, body: '#ffffff', stripe: ['#1f5fd8', '#d8342a', '#2fb84a', '#7d5aa8'][i], sq: '#0c0c0e', dwell: .8, fast: 1.4 }))); } },
  { t0: 20.55, t1: 22.6, name: 'eye', loc: 'F',
    cam: u => ({ pos: LV(FW(.0, FX.BY + .45, .95), FW(.0, FX.BY + .45, .82), ss(u / 1.75)), look: FW(-.02, FX.BY + .31, -.19), fov: 36, focus: 1.05, aper: 7 }),   // the eye above the caption line
    set(u, tc) { FX.hideTubes(); const open = ss(seg(u, .1, .35)), wink = u > 1.3 && u < 1.5 ? 0 : 1;
      FX.eye.draw({ open: open * wink, look: [Math.sin(u * 3) * .5 * seg(u, .4, .8), .1], pupil: 1 }); FX.ledM.color.set('#3dff6a'); } },
  { t0: 22.6, t1: 23.9, name: 'fill', loc: 'F',   // high angle into the open end: the nozzle drops in, the paste rises
    cam: u => ({ pos: FW(FX.NX + .22, FX.BY + .44, .4).add(V(0, -.02 * ss(u / 1.3), -.03 * ss(u / 1.3))), look: FW(FX.NX, FX.BY + .15, 0), fov: 38, focus: .5, aper: 5 }),
    set(u, tc) { FX.beltTex.offset.x = 0; const cur = runBelt(tc, [HERO_JOB]); stationRig(tc, cur); } },
  { t0: 23.9, t1: 27.8, name: 'cycle', loc: 'F',   // find → BEEP (snap-zoom: the square ≥ 10% of the frame) → close → cut
    cam: u => { const t = 23.9 + u, z = eo(seg(t, 24.93, 25.08)), r = ss(seg(t, 26.62, 26.95));   // after the cut it stays on the finished tail
      const sq = FW(XS, FX.BY + .026 + .19 * .89, .02);
      const mPos = FW(.2, 1.17, .95), mLook = FW(.12, 1.08, -.08);
      return { pos: LV(mPos, sq.clone().add(V(.03, .04 + .02 * r, .42 + .06 * r)), z), look: LV(mLook, sq.clone().add(V(0, .015 + .012 * r, 0)), z), fov: 38, focus: lerp(1.0, .43 + .06 * r, z), aper: 5 }; },
    set(u, tc) { FX.beltTex.offset.x = -(tc * .5 % 1);
      const cur = runBelt(tc, [HERO_JOB]); const st = stationRig(tc, cur); FX.eye.draw({ open: 1, look: st.look });
      gus.visible = true; gus.pos.copy(FW(.95, 0, -1.05)); gus.pose = { lh: [-30, -84], rh: [30, -84], brows: 'shock', mouth: 'o', open: .7, look: [-.6, .3], turn: -.2, cream: .4 }; } },
  { t0: 27.8, t1: 29.0, name: 'nosquare', loc: 'F',
    cam: u => ({ pos: LV(FW(-.15, 1.42, 3.7), FW(-.15, 1.42, 3.55), ss(u / 1.15)), look: FW(-.08, 1.3, 1.25), fov: 40, focus: 2.4, aper: 6 }),
    set(u, tc) { gus.visible = true; gus.pos.copy(FW(-.15, 0, 1.25));
      gus.pose = { lh: [-30, -80], rh: [lerp(30, 26, ss(u / .4)), lerp(-80, -170, ss(u / .4))], bendR: -6, brows: 'skeptic', mouth: 'flat', look: [.3, 0], tilt: -.08, cream: .4, ...(talk('gus', tc) ?? {}) }; } },
  // no square: the eye spins, two alarm pulses, the jaws clamp the MIDDLE, SPLURT; then (u ≥ 1.6) a clean, normally lit look:
  // the bad tube (crooked, pinched mid-tube, paste oozing) BESIDE a good one (straight flat tail, the square at its edge)
  { t0: 29.0, t1: 32.1, name: 'chaos', loc: 'F',
    cam: u => u < .7 ? { pos: FW(.0, FX.BY + .45, .82).add(shake(u, .006)), look: FW(-.02, FX.BY + .44, -.19), fov: 36, focus: 1.0, aper: 7 }
      : u < 1.6 ? { pos: FW(.32, 1.17, .92).add(shake(u, .01 + .01 * u)), look: FW(.14, 1.08, -.08), fov: 38, focus: .95, aper: 7 }
      : { pos: FW(XS + .065, FX.BY + .17, .55 - .03 * ss((u - 1.6) / 1.5)), look: FW(XS + .065, FX.BY + .11, 0), fov: 38, focus: .55, aper: 3 },
    set(u, tc) { FX.beltTex.offset.x = -(Math.min(tc, 30.6) * .5 % 1);
      const cur = runBelt(tc, [CHAOS_JOB]); const st = stationRig(tc, cur); FX.eye.draw({ open: 1, look: st.look, spiral: u > .3 ? u : 0, sweat: clamp((u - .1) * 1.5) });
      const al = ALARM(u); FX.alarmM.color.setRGB(.35 + .65 * al, .05, .05); FX.alarmLight.intensity = al * 2.5;
      if (u >= 1.6) { const G = FX.getTube(1);   // the good one, finished like the hero tube
        if (G.opts.body !== '#ffffff' || G.opts.square !== '#0c0c0e' || G.opts.stripe !== '#1f5fd8') { G.opts.body = '#ffffff'; G.opts.stripe = '#1f5fd8'; G.setSquare('#0c0c0e'); }
        G.setSeal(1, 0, 0); G.setFill(1); G.group.position.set(XS + .13, FX.BY + .026, 0); G.group.rotation.set(0, 0, 0); G.group.scale.setScalar(1); }
      if (u > 1.1) CREAM.forEach((m, i) => { if (i >= 9) return; m.visible = true; m.scale.setScalar(.7);   // the mess: paste on the crooked crimp, blobs that land on the belt (to the left) and stay
        if (i < 2) { const T = cur?.T ?? FX.pool[0]; if (!T || !T.group.visible) { m.visible = false; return; } T.group.updateMatrixWorld(true); m.position.copy(T.mesh.localToWorld(V(i ? -.012 : .014, T.L * (.97 + i * .03), .015))); m.scale.setScalar(1.05); return; }
        const vx = -.05 - hash(i) * .35, vy = .5 + hash(i * 2) * .9, vz = .05 + hash(i * 5) * .2, g = 4.5, y0 = FX.BY + .22, yl = FX.BY + .03;
        const kl = (vy + Math.sqrt(vy * vy + 2 * g * (y0 - yl))) / g, k = Math.min(u - 1.15, kl);
        if (k < 0) { m.visible = false; return; }
        m.position.copy(FW(XS + vx * k, y0 + vy * k - g / 2 * k * k, vz * k)); if (k >= kl) m.scale.set(.9, .35, .9); }); } },
  { t0: 32.1, t1: 34.45, name: 'belt', loc: 'F',   // any colour works: a queue of coloured tubes steps through; every square gets its beep
    cam: u => ({ pos: FW(.16, 1.12, .82), look: FW(.12, 1.02, -.05), fov: 40, focus: .85, aper: 5 }),
    set(u, tc) { FX.beltTex.offset.x = -(tc * .8 % 1); const st = queueBelt(tc); FX.eye.draw({ open: 1, look: st.look }); } },   // (no Gus here: behind the belt only his torso showed)
  // —— back in the aisle: the answer ——
  { t0: 34.45, t1: 40.75, name: 'answer', loc: 'M',
    cam: u => ({ pos: V(.3, 1.3, 1.15), look: V(.3, 1.22, -1.0), fov: 40, focus: 2.15, aper: 22, still: true }),
    set(u, tc) { MK.setBay(false);
      nana.visible = true; nana.pos.copy(V(.3, 0, -1.0)); nana.pose = { lh: [-24, -92], rh: [30, -100], brows: 'neutral', mouth: 'smile', look: [0, 0], blink: blink(tc, 1), ...(talk('nana', tc) ?? {}) };
      orient(NTUBE, camRel(-.105, -.17, -.5), V(.8, .5, .25), V(-.15, 0, 1), 1.05); NTUBE.setSeal(1);   // closer and tilted up: the flat tail and the square read (below her mouth)
      FISTS.nana.mesh.visible = true; FISTS.nana.mesh.position.copy(NTUBE.group.position.clone().addScaledVector(NTUBE.group.up.clone().applyQuaternion(NTUBE.group.quaternion), .05).add(V(0, -.005, .02))); FISTS.nana.mesh.lookAt(camera.position); FISTS.nana.mesh.scale.setScalar(.38);
      const cr = { cream: 1, brows: 'up', mouth: 'flat', look: [.3, -.1] };
      gym.visible = true; gym.pos.copy(V(-.22, 0, -3.6)); gym.pose = { ...cr, lh: [-40, -80], rh: [40, -80] };
      mom.visible = true; mom.pos.copy(V(.25, 0, -3.3)); mom.pose = { ...cr, lh: [-30, -80], rh: [30, -80] };
      gus.visible = true; gus.pos.copy(V(-.2, 0, -2.8)); gus.pose = { ...cr, lh: [-30, -80], rh: [30, -80], look: [.5, -.1] }; } },
  { t0: 40.75, t1: 42.9, name: 'hug', loc: 'M',   // Gus, creamy, hugs his black-square tube
    cam: u => ({ pos: LV(V(-.06, 1.2, 2.3), V(-.06, 1.2, 2.1), ss(u / 1.9)), look: V(-.07, 1.1, .2), fov: 40, focus: 2.0, aper: 7 }),
    set(u, tc) { MK.setBay(false); gus.visible = true; gus.pos.copy(GUS0);
      gus.pose = { armsFront: true, lh: [-24, -104], rh: [24, -104], bendL: -16, bendR: 16, brows: 'worried', mouth: 'smile', look: [0, -.2], tilt: .12 * Math.sin(u * 4), cream: .7, ...(talk('gus', tc) ?? {}) };
      orient(GTUBE, handWorld(gus, [-16, -106], .14), V(1, .12, .1), V(0, 0, 1), 1.5);
      teen.visible = true; teen.pos.copy(V(.45, 0, -1.4)); teen.pose = { lh: [-30, -88], rh: [20, -118], brows: 'worried', mouth: 'flat', look: [.2, .8] };
      phone.group.visible = true; phone.group.position.copy(handWorld(teen, [20, -118], .1)); phone.group.lookAt(camera.position); phone.group.rotateX(-.7); phone.draw({ heart: 0, likes: '0' }); } },
  { t0: 42.9, t1: 44.3, name: 'wink', loc: 'M',
    cam: u => ({ pos: V(.3, 1.32, 1.3), look: V(.3, 1.24, -1.0), fov: 40, focus: 2.3, aper: 7 }),
    set(u, tc) { nana.visible = true; nana.pos.copy(V(.3, 0, -1.0)); const w = u > .5 && u < .9;
      nana.pose = { lh: [-24, -92], rh: [lerp(30, 36, ss(u / .3)), lerp(-100, -150, ss(u / .3))], bendR: -14, brows: 'up', mouth: 'grin', open: .3, look: [0, 0], blink: w ? 1 : 0, ...(talk('nana', tc) ?? {}) }; } },
  { t0: 44.3, t1: 45.7, name: 'loop', loc: 'M',
    cam: u => ({ ...hookCam, pos: hookCam.pos.clone().add(shake(u, .002)) }),
    set(u, tc) { gus.visible = true; gus.pos.copy(GUS0);
      const sq = ss(seg(u, .7, 1.05));
      gus.pose = { lh: [-44, -92], rh: [40, -96], bendL: 12, bendR: -14, brows: sq > .5 ? 'shock' : 'up', mouth: sq > .5 ? 'o' : 'grin', open: .4, look: [.4, .7], turn: .1, cream: .3 };
      heldTube(GTUBE); GTUBE.setSeal(1, sq * .3);
      if (u > 1.0) { const k = u - 1.0, cap = GTUBE.group.position.clone(); CREAM.forEach((m, i) => { m.visible = i < 14; const a = hash(i * 3) * 6.28; m.position.copy(cap).addScaledVector(camDir(0, 0, 1), k * 1.1 * (.5 + hash(i) * .6)).add(camDir(Math.cos(a), Math.sin(a), 0).multiplyScalar(.02 + k * .08)); m.scale.setScalar(.5 + k * 3); }); } } },
];
const shotAt = t => SHOTS.find(s => t >= s.t0 && t < s.t1) ?? SHOTS[SHOTS.length - 1];
function reset(t, S) {
  for (const c of cards) c.visible = false;
  for (const T of TUBES) { T.group.visible = false; T.group.scale.setScalar(1); }
  HERO.setSeal(1, 0); GTUBE.setSeal(1, 0, 0); NTUBE.setSeal(1);
  for (const f of Object.values(FISTS)) f.mesh.visible = false;
  phone.group.visible = false; shaker.visible = false; cart.visible = cart2.visible = scooter.visible = false;
  CREAM.forEach(m => { m.visible = false; m.scale.setScalar(1); }); CONF.forEach(m => m.visible = false); BOXH.forEach(b => { b.visible = false; b.scale.setScalar(1); });
  MK.setBay(t < 9.45); MK.lastSign.visible = false; inkLastSign(); MK.cartons[0].position.set(-.2, .14, 3.6);
  const m = S.loc === 'M'; MK.setVisible(m); FX.setVisible(!m); FX.hideTubes();
  stationRig(t, null); FX.alarmM.color.set('#5a1010'); FX.alarmLight.intensity = 0; FX.btn.position.y = 1.03; FX.beltTex.offset.x = 0;
  MK.cartons[0].rotation.set(0, 0, 0); MK.lastSign.rotation.set(0, -Math.PI / 2, 0); phone.group.scale.setScalar(1);
  if (S.loc === 'F') { gus.spec.hat = HARD; nana.spec.hat = HARD; } else { gus.spec.hat = CAPHAT; nana.spec.hat = null; }
  // the shelf lamp over the last tube: flickers on at 8.0, on until the splat
  const lampOn = t >= 9.8 && t < 13.35 ? 1 : t >= 9.45 && t < 9.8 ? (Math.sin(t * 90) > .2 ? 1 : 0) : 0;
  MK.spotM.color.setScalar(lampOn ? 1.25 : .8); MK.spot.intensity = lampOn * .22;
  MK.updateMotes(t); FX.updateSteam(t); post.vig.uniforms.contrast.value = .25; post.vig.uniforms.sat.value = 1.15;
  if (S.loc === 'F') FX.eye.draw({ open: 1, look: [.6, .3] });
}

// —— overlays ——
function proj(P) { const p = P.clone().project(camera); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; }
function ring(P, t, t0, R0 = 70, col = '#ff3b30') {
  const k = clamp((t - t0) / .3); if (k <= 0) return; const c = proj(P);
  og.save(); og.strokeStyle = col; og.lineWidth = 14; og.lineCap = 'round'; og.shadowColor = 'rgba(0,0,0,.35)'; og.shadowBlur = 8;
  og.beginPath(); const a0 = -2.2; for (let a = 0; a <= Math.PI * 2.15 * ss(k); a += .05) { const w = 1 + .05 * Math.sin(a * 3); const x = c[0] + Math.cos(a0 + a) * R0 * w, y = c[1] + Math.sin(a0 + a) * R0 * .8 * w; a === 0 ? og.moveTo(x, y) : og.lineTo(x, y); }
  og.stroke(); og.restore();
}
function headline(t, lines, until = 1.5) {
  if (t > until) return;
  const s = t < .09 ? lerp(1.08, 1, ei(clamp(t / .09))) : 1 + .02 * Math.exp(-(t - .18) * 8) * Math.cos((t - .18) * 30), out = clamp((until - t) / .12);
  og.save(); og.translate(W / 2 - 30, H * .21); og.scale(s, s); og.globalAlpha = out; og.rotate(-.03);
  og.font = '800 108px Baloo2'; og.textAlign = 'center'; og.textBaseline = 'middle'; og.lineJoin = 'round';
  const fit = Math.min(1, 800 / Math.max(...lines.map(([x]) => og.measureText(x).width))); og.scale(fit, fit);
  for (const [txt, y, col] of lines) { og.lineWidth = 30; og.strokeStyle = '#000'; og.save(); og.translate(0, 10); og.fillStyle = '#000'; og.strokeText(txt, 0, y); og.fillText(txt, 0, y); og.restore(); og.strokeText(txt, 0, y); og.fillStyle = col; og.fillText(txt, 0, y); }
  og.restore();
}
function burst(cx, cy, t, t0, col = '#ffffff') {
  const k = t - t0; if (k < 0 || k > .35) return;
  og.save();
  if (k < .085) { og.fillStyle = `rgba(255,255,255,${k < .042 ? .85 : .4})`; og.fillRect(0, 0, W, H); }
  og.strokeStyle = col; og.lineCap = 'round'; og.lineWidth = 14 * (1 - k / .35); og.globalAlpha = 1 - k / .35;
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + .2, r0 = 90 + k * 500, r1 = r0 + 120; og.beginPath(); og.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); og.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); og.stroke(); }
  og.restore();
}
function pow(txt, x, y, t, t0, dur, col = '#ffd84a', rot = -.12, size = 120) {
  const k = t - t0; if (k < 0 || k > dur) return;
  const sc = k < .1 ? lerp(1.5, 1, ei(k / .1)) : 1 + .03 * Math.sin(k * 30);
  og.save(); og.translate(x, y); og.rotate(rot); og.scale(sc, sc); og.globalAlpha = Math.min(1, (dur - k) / .15);
  og.font = `800 ${size}px Baloo2`; og.textAlign = 'center'; og.textBaseline = 'middle'; og.lineJoin = 'round'; og.lineWidth = size * .22; og.strokeStyle = '#1c1418'; og.strokeText(txt, 0, 0); og.fillStyle = col; og.fillText(txt, 0, 0);
  og.restore(); texts.push({ id: 'pow', text: txt });
}
function label(txt, x, y, col = '#ffffff', size = 76, a = 1) {
  if (a <= 0) return; og.save(); og.globalAlpha = a; og.font = `800 ${size}px Baloo2`; og.textAlign = 'center'; og.textBaseline = 'middle'; og.lineJoin = 'round'; og.lineWidth = size * .24; og.strokeStyle = '#1c1418'; og.strokeText(txt, x, y); og.fillStyle = col; og.fillText(txt, x, y); og.restore();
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
  og.restore();
}
function sweat(card, t, t0, side = 1) {
  const k = t - t0; if (k < 0) return;
  const head = proj(card.pos.clone().add(V(side * .27 * card.scale, 1.52 * card.scale, .02))), y = head[1] + Math.min(1, k / .6) * 60;
  og.save(); og.fillStyle = '#8fd0ff'; og.strokeStyle = '#1c1418'; og.lineWidth = 6; og.beginPath(); og.moveTo(head[0], y - 46); og.quadraticCurveTo(head[0] + 28, y + 6, head[0], y + 18); og.quadraticCurveTo(head[0] - 28, y + 6, head[0], y - 46); og.fill(); og.stroke(); og.restore();
}
function speedLines(t, a = 1, dir = 1) {
  og.save(); og.strokeStyle = 'rgba(255,255,255,.75)'; og.lineCap = 'round';
  for (let i = 0; i < 16; i++) { const y = H * (.12 + .7 * hash(i * 3.1)), x = ((hash(i) * W + t * 2600 * dir) % (W + 400)) - 200, l = 140 + hash(i * 7) * 220; og.lineWidth = 4 + hash(i * 5) * 6; og.globalAlpha = a * (.4 + .5 * hash(i * 9)); og.beginPath(); og.moveTo(x, y); og.lineTo(x - l * dir, y); og.stroke(); }
  og.restore();
}
function whiteout(a) { if (a <= 0) return; og.save(); og.fillStyle = `rgba(250,255,252,${clamp(a)})`; og.fillRect(0, 0, W, H); og.restore(); }
function redWash(a) { if (a <= 0) return; og.save(); og.fillStyle = `rgba(255,40,30,${a * .18})`; og.fillRect(0, 0, W, H); og.restore(); }
function inkLastSign() {   // the LAST ONE! tag's text, drawn at render time (drawn at build time it came out blank)
  if (MK.lastSignInked) return; const m = MK.lastSign.children.find(o => o.isMesh && o.material.map); if (!m) return;
  const c = m.material.map.image, g = c.getContext('2d'); g.fillStyle = '#ffd84a'; g.fillRect(0, 0, 256, 128); g.strokeStyle = '#d8231a'; g.lineWidth = 10; g.strokeRect(6, 6, 244, 116);
  g.fillStyle = '#d8231a'; g.font = '800 64px Baloo2'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('LAST ONE!', 128, 70); m.material.map.needsUpdate = true; MK.lastSignInked = true;
}
function crossMark(x, y, r, a) {   // a hand-drawn red X (bad), the partner of the green check
  if (a <= 0) return; og.save(); og.globalAlpha = a; og.lineCap = 'round'; og.strokeStyle = '#1c1418'; og.lineWidth = 30;
  const X = () => { og.beginPath(); og.moveTo(x - r, y - r); og.lineTo(x + r, y + r); og.moveTo(x + r, y - r); og.lineTo(x - r, y + r); og.stroke(); };
  X(); og.strokeStyle = '#ff3b30'; og.lineWidth = 18; X(); og.restore();
}
function vignetteSpot(a) { if (a <= 0) return; const g = og.createRadialGradient(W * .5, H * .42, 200, W * .5, H * .42, 1100); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(10,6,12,${.55 * a})`); og.save(); og.fillStyle = g; og.fillRect(0, 0, W, H); og.restore(); }

let texts = [];
function render(t) {
  const S = shotAt(t), u = t - S.t0, tc = on12(t);
  reset(t, S);
  const C = S.cam(u);
  if (!C.still) { const dist = C.pos.distanceTo(C.look), dr = .005 * dist; C.pos = C.pos.clone().add(V(Math.sin(t * .7) * dr, Math.sin(t * .93 + 1) * dr * .7, 0)); C.look = C.look.clone().add(V(Math.sin(t * .61 + 2) * dr * .5, Math.sin(t * .8) * dr * .4, 0)); }
  camera.fov = C.fov; camera.position.copy(C.pos); camera.lookAt(C.look); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  MK.setLeft(!C.noLeft);
  S.set(u, tc);
  if (S.loc === 'M') L.setSun(SUN_M, V(0, 1, -1.5), 6); else L.setSun(SUN_F, FW(0, 1, 0), 5);
  if (!L.baked) { L.bakeEnv(); L.baked = true; }
  for (const c of cards) {
    if (c.visible) c.light = sunlit(c.pos.clone().add(V(0, 1.3 * c.scale, 0)), L.dir);
    c.update(camera, H, L.dir, { sunTint: SUN_TINT, shadeTint: SHADE_TINT, lw: 7, limb: 15 });
  }
  post.dof.focus = C.focus; post.dof.aper = C.aper * .45; post.dof.maxCoc = 18;
  if (t < 2) post.dof.aper = Math.min(post.dof.aper, 3);
  post.composer.render();
  og.clearRect(0, 0, W, H);
  texts = [];
  const N = S.name;
  if (N === 'hook') { headline(t, [['BLACK SQUARE', -62, '#ffffff'], ['= CHEMICALS?', 62, '#ffd84a']]); ring(GTUBE.squareWorld(), t, .05, 92); }
  if (N === 'alarm') pow('!!!', W * .78, H * .2, t, 3.85, 1.4, '#ff6a50', .12, 120);
  if (N === 'rip') { pow('RIIIP!', W * .3, H * .22, t, 5.37, .5, '#ffffff', -.1, 104); ring(MTUBE.squareWorld(), t, 5.6, 110, '#ffd84a'); }
  if (N === 'gym') { pow('RIIIP!', W * .32, H * .2, t, 5.97, .45, '#ffd84a', .1, 104); if (u < 1.9) ring(YTUBE.squareWorld(), t, 6.2, u > .55 ? 130 : 56, '#ff3b30'); pow('BOING!', W * .7, H * .3, t, 8.1, .15, '#ffd84a', .1, 96); sweat(gym, t, 6.9, -1); }
  if (N === 'last' && u >= 1.2) { vignetteSpot(ss(seg(t, 9.65, 10.05))); const p = proj(TUBE_SPOT.clone().add(V(0, .12, 0))); if (t > 9.85) { og.save(); og.globalAlpha = .6 + .4 * Math.sin(t * 12); og.fillStyle = '#ffffff'; og.beginPath(); for (let a = 0; a < 8; a++) { const r = a % 2 ? 14 : 46; og.lineTo(p[0] + 70 + Math.cos(a / 8 * 6.28) * r, p[1] - 110 + Math.sin(a / 8 * 6.28) * r); } og.fill(); og.restore(); }
    ring(HERO.squareWorld(), t, 10.0, 130, '#ffd84a'); label('LAST ONE!', W * .5, H * .175, '#ffd84a', 124, clamp((t - 9.9) / .15)); }
  if (N === 'race') { speedLines(t, 1, 1); pow('ZOOOM!', W * .6, H * .245, t, 10.8, 1.0, '#ffd84a', -.08, 120); }
  if (N === 'tug') { const p = proj(TUBE_SPOT); if (u < .35) burst(p[0], p[1], t, 11.9, '#ffffff'); else pow('STRETCH!', W * .5, H * .22, t, 12.3, 1.0, '#7be07b', -.06, 100); if (u > .6) sweat(gus, t, 12.5, -1); }
  if (N === 'splat') { burst(W * .45, H * .42, t, 13.35, '#ffffff'); whiteout(1 - clamp((t - 13.35) / .08)); pow('SPLAT!', W * .5, H * .25, t, 13.4, .75, '#ffffff', -.1, 170); }
  if (N === 'wrong') { stamp(t, 14.25, H * .42); }
  if (N === 'notyou') ring(NTUBE.squareWorld(), t, 17.05, 58, '#ffd84a');
  if (N === 'factory') ring(FW(-.02, FX.BY + .36, -.19), t, 19.35, 110, '#ffd84a');   // "this machine": ring its eye (no KA-CHUNK! word: C6)   // "this machine": ring its eye
  if (N === 'fill') { pow('SQUISH!', W * .7, H * .28, t, 22.95, .6, '#ffffff', .1, 100);
    const T = FX.pool[0]; if (T && T.group.visible) { const p = proj(T.mesh.localToWorld(V(0, T.L, 0))); label('OPEN END', Math.min(W - 280, p[0] + 300), p[1] + 40, '#ffffff', 104, clamp((t - 22.75) / .15)); } }
  if (N === 'cycle') { const s = jobState(HERO_JOB, tc), T = FX.pool[0];
    if (T && T.group.visible && s && s.stage === 'station' && t < 25.95) ring(T.squareWorld(), t, 24.9, t > 25.0 ? 150 : 46, '#ffd84a');
    pow('BEEP!', W * .3, H * .22, t, 24.95, .45, '#7be07b', -.1, 110);
    pow('SNIP!', W * .72, H * .27, t, 26.53, .5, '#ffffff', .1, 104);
    if (t > 26.8 && T && T.group.visible) ring(T.squareWorld(), t, 26.8, 120, '#ffd84a'); }   // the finished tail: the square right at the cut edge
  if (N === 'chaos') { redWash(ALARM(u)); const T0 = FX.pool[0];
    if (u > .7 && u < 1.15 && T0 && T0.group.visible) { const p = T0.mesh.localToWorld(V(0, T0.L * .89, T0.R)); ring(p, t, 29.7, 44); label('NO SQUARE', proj(p)[0], proj(p)[1] - 110, '#ff6a50', 60, clamp((u - .72) / .12)); }
    pow('SPLURT!', W * .55, H * .26, t, 30.15, .5, '#ffffff', -.12, 120); if (u > 1.3) { const T1 = FX.pool[0]; if (T1 && T1.group.visible) ring(T1.mesh.localToWorld(V(0, T1.L * (u >= 1.6 ? .5 : .93), 0)), t, u >= 1.6 ? 30.65 : 30.35, u >= 1.6 ? 105 : 60, '#ff3b30'); }   // clean look: the ring on the crooked pinch
    if (u >= 1.6) { const G = FX.pool[1]; if (G && G.group.visible) { const q = proj(G.mesh.localToWorld(V(0, G.L, 0))); pow('✓', q[0], q[1] - 150, t, 30.65, 1.45, '#7be07b', 0, 130); }
      const B = FX.pool[0]; if (B && B.group.visible) { const q = proj(B.mesh.localToWorld(V(0, B.L, 0))); crossMark(q[0] - 60, q[1] - 170, 46, clamp((t - 30.65) / .12)); } } }
  if (N === 'belt') { const p = (tc - QT0) / QSTEP, f = p - Math.floor(p), i = Math.floor(p), T = FX.pool[i]; if (T && f > .38 && i < QUEUE.length) { ring(T.squareWorld(), t, QT0 + i * QSTEP + .38 * QSTEP, 40, '#ffd84a'); pow('BEEP!', W * .8, H * .17, t, QT0 + i * QSTEP + .4 * QSTEP, .25, '#7be07b', -.08, 90); } }
  if (N === 'answer') ring(NTUBE.squareWorld(), t, 34.75, 95, '#ffd84a');
  if (N === 'hug') ring(GTUBE.squareWorld(), t, 41.35, 48, '#ffd84a');
  if (N === 'wink') pow('✓', W * .76, H * .3, t, 43.45, .6, '#7be07b', 0, 130);
  if (N === 'loop') { if (t > 45.6) whiteout(1); }
  if (QS.has('thumb')) { headline(.5, [['BLACK SQUARE', -62, '#ffffff'], ['= CHEMICALS?', 62, '#ffd84a']]); stamp(1, 0, H * .645, 'MYTH?', W * .33, .64); }   // ~2/3 down (clear of the grid's view-count), left of the ringed square   // below the tube: the face and the ringed square stay clear
  if (!QS.has('nocap')) { const caps = STORY.caps.filter(c => c.t0 >= 3.3); drawCaps(og, caps, t, W, H); }
}
// sound events (the score carries the music cues; mix.py synthesises these). At most two under any line.
const EV = [
  { t: 0, type: 'clang' }, { t: .02, type: 'eep' },
  { t: 1.55, type: 'whoosh' }, { t: 2.1, type: 'pop' },
  { t: 3.7, type: 'scratch' },
  { t: 5.36, type: 'rip' }, { t: 5.96, type: 'rip' },
  { t: 7.85, type: 'whoosh' }, { t: 8.1, type: 'boing' },
  { t: 9.45, type: 'flicker' },
  { t: 10.75, type: 'race' }, { t: 10.85, type: 'slide' },
  { t: 11.9, type: 'thud3' }, { t: 13.05, type: 'stretch' },
  { t: 13.35, type: 'splat' }, { t: 13.8, type: 'drip' },
  { t: 14.25, type: 'buzzer' }, { t: 14.25, type: 'stamp' }, { t: 14.35, type: 'crack' },
  { t: 15.25, type: 'squeak' },
  { t: 17.05, type: 'ding' }, { t: 18.55, type: 'whoosh' },
  { t: 19.02, type: 'kachunk' }, { t: 19.1, type: 'machine' },
  { t: 20.65, type: 'servo' }, { t: 21.9, type: 'blip' },
  { t: 22.95, type: 'squish' },
  { t: 23.9, type: 'hero' },
  { t: 29.05, type: 'beepq' }, { t: 29.35, type: 'beepq' }, { t: 29.55, type: 'spin' }, { t: 30.1, type: 'krunch' }, { t: 30.15, type: 'splurt' }, { t: 29.72, type: 'alarm', d: .18 }, { t: 29.95, type: 'alarm', d: .18 },   // two short pulses, with the red wash
  { t: QT0 + .2, type: 'qbeep' }, { t: QT0 + 2 * QSTEP + .2, type: 'qbeep' },
  { t: 34.45, type: 'fridge', d: 6.3 },
  { t: 43.45, type: 'ting' },
  { t: 45.0, type: 'squelch' }, { t: 45.35, type: 'splat' },
];
window.render = render; window.DUR = QS.has('dur') ? +QS.get('dur') : STORY.dur; window.TEXTS = () => texts; window.EV = EV;
window.DBG = { scene, camera, post, MK, FX, cards, L, SHOTS, jobState,
  M: { THREE, V, FW, LV, clamp, lerp, seg, ss, eo, eio, ei, back, hash, handWorld, orient, camRel, camDir, heldTube, talk, GUS0, TEEN0, GYM0, TUBE_SPOT,
    gus, nana, teen, gym, mom, kid, gramps, worker, HERO, GTUBE, NTUBE, YTUBE, MTUBE, RTUBE, KTUBE, phone, cart, cart2, scooter, FISTS, shaker, CREAM, CONF, BOXH, BOXMAT } };   // live patching in a debug page
render(0);
window.READY = true;
