// props.js — "The Green Rush" props: the toothpaste tube (a squeezable lathe that flattens into a crimped tail with a colour square),
// the teen's phone (a live screen texture), a shopping cart, a red mobility scooter, and the factory's cartoon "machine eye" lens.
// Units: metres.
import * as THREE from 'three';
import { rbox, cyl, box, h2 } from './set.js';
import { clamp, lerp, ss } from '/core/lib.js';

const sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const cvs = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const ctex = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

// —— the tube ——
// local frame: the nozzle at y = 0 (cap below it), the tail at y = L; the square sits on the +z face near the tail.
// o: { body, stripe, square ('#000' … or null), L, R }. tube.setSeal(s): 0 = an open round end (factory), 1 = flat crimped tail.
export function makeTube(o = {}) {
  const L = o.L ?? .19, R = o.R ?? .019, NU = 40, NV = 48;
  const c = cvs(512, 1024), g = c.getContext('2d');
  const paintTex = () => {
    g.fillStyle = o.body ?? '#f6f4ee'; g.fillRect(0, 0, 512, 1024);
    // a wavy band and a tooth icon on the front (no text, no brand)
    g.fillStyle = o.stripe ?? '#2f7fd8';
    g.beginPath(); g.moveTo(0, 260); for (let x = 0; x <= 512; x += 16) g.lineTo(x, 260 + Math.sin(x / 512 * Math.PI * 4) * 26); g.lineTo(512, 420); for (let x = 512; x >= 0; x -= 16) g.lineTo(x, 420 + Math.sin(x / 512 * Math.PI * 4 + 1) * 22); g.fill();
    g.fillStyle = o.body ?? '#f6f4ee'; g.globalAlpha = .9; for (let x = 20; x < 512; x += 60) g.fillRect(x, 330, 24, 10); g.globalAlpha = 1;
    if (o.accent) { g.fillStyle = o.accent; g.beginPath(); g.moveTo(0, 440); for (let x = 0; x <= 512; x += 16) g.lineTo(x, 440 + Math.sin(x / 512 * Math.PI * 4 + 1) * 22); g.lineTo(512, 476); for (let x = 512; x >= 0; x -= 16) g.lineTo(x, 476 + Math.sin(x / 512 * Math.PI * 4 + 1) * 22); g.fill(); }
    // a white tooth on the front (u ≈ .25)
    g.save(); g.translate(128, 560); g.rotate(Math.PI); g.fillStyle = '#ffffff'; g.strokeStyle = o.stripe ?? '#2f7fd8'; g.lineWidth = 8;
    g.beginPath(); g.moveTo(-34, -30); g.quadraticCurveTo(0, -52, 34, -30); g.quadraticCurveTo(44, 10, 22, 50); g.lineTo(10, 18); g.lineTo(-10, 18); g.lineTo(-22, 50); g.quadraticCurveTo(-44, 10, -34, -30); g.fill(); g.stroke(); g.restore();
    // the crimp band at the tail
    g.fillStyle = o.crimp ?? '#e8e4da'; g.fillRect(0, 970, 512, 54); g.fillStyle = 'rgba(0,0,0,.12)'; for (let y = 976; y < 1024; y += 8) g.fillRect(0, y, 512, 3);
    // the colour square, front face, just inside the crimp
    if (o.square) { g.fillStyle = o.square; g.fillRect(128 - 50, 806, 100, 150); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 3; g.strokeRect(128 - 50, 806, 100, 150); }
  };
  paintTex(); const tex = ctex(c);
  const geo = new THREE.BufferGeometry(), pos = new Float32Array((NU + 1) * (NV + 1) * 3), uv = new Float32Array((NU + 1) * (NV + 1) * 2), idx = [];
  for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { const k = j * (NU + 1) + i; uv[k * 2] = i / NU; uv[k * 2 + 1] = 1 - j / NV; }
  for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * (NU + 1) + i, b = a + 1, cc = a + NU + 1, d = cc + 1; idx.push(a, cc, b, b, cc, d); }
  geo.setIndex(idx); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: .5, metalness: 0, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(geo, mat); mesh.castShadow = mesh.receiveShadow = true;
  const grp = new THREE.Group(); grp.add(mesh);
  const capM = new THREE.MeshStandardMaterial({ color: o.cap ?? '#f4f2ec', roughness: .35 });
  const cap = cyl(R * .62, R * .7, .026, capM, 24); cap.position.y = -.013; grp.add(cap);
  const shoulder = cyl(R * .45, R * .98, .008, mat, 24); shoulder.position.y = .002; grp.add(shoulder);
  const T = { group: grp, mesh, tex, canvas: c, L, R, seal: -1, bulge: 0, opts: o };
  T.setSeal = (s, bulge = 0, twist = 0) => {
    if (Math.abs(s - T.seal) < 1e-4 && Math.abs(bulge - T.bulge) < 1e-4 && Math.abs(twist - (T.twist ?? 0)) < 1e-4) return; T.seal = s; T.bulge = bulge; T.twist = twist;
    for (let j = 0; j <= NV; j++) {
      const v = j / NV, y = v * L, f = sm(.5, 1, v) * s, crimp = v > .93 ? s : 0;
      const sw = 1 + bulge * Math.sin(Math.PI * clamp(v / .9));
      for (let i = 0; i <= NU; i++) {
        const a = i / NU * Math.PI * 2 + twist * f * 1.1, k = (j * (NU + 1) + i) * 3;
        const ridge = crimp ? .0006 * Math.sin(v * 900) : 0;
        pos[k] = Math.cos(a) * R * (1 + .5 * f) * sw + twist * f * f * .035; pos[k + 1] = y; pos[k + 2] = Math.sin(a) * R * Math.max(.04, 1 - .96 * f) * sw + ridge * Math.sign(Math.sin(a));
      }
    }
    geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); geo.computeBoundingSphere();
  };
  T.setSquare = col => { o.square = col; paintTex(); tex.needsUpdate = true; };
  const paste = new THREE.Mesh(new THREE.CircleGeometry(R * .96, 24), new THREE.MeshStandardMaterial({ color: '#f4fbf8', roughness: .2, side: THREE.DoubleSide }));
  paste.rotation.x = -Math.PI / 2; paste.visible = false; grp.add(paste);
  const pasteStripe = new THREE.Mesh(new THREE.RingGeometry(R * .3, R * .45, 24), new THREE.MeshStandardMaterial({ color: '#7fdcc0', roughness: .2, side: THREE.DoubleSide }));
  pasteStripe.rotation.x = -Math.PI / 2; pasteStripe.visible = false; grp.add(pasteStripe);
  T.setFill = f => { paste.visible = pasteStripe.visible = f > .01 && T.seal < .5; paste.position.y = L * (.08 + .82 * f); pasteStripe.position.y = paste.position.y + .0005; };
  T.setSeal(1);
  // world point of the square (for rings and the eye)
  T.squareWorld = () => mesh.localToWorld(new THREE.Vector3(0, L * .865, R * .25));
  return T;
}

// —— the teen's phone: a glitter case, a live screen ——
export function makePhone() {
  const grp = new THREE.Group();
  const gc = cvs(256, 512), gg = gc.getContext('2d'); gg.fillStyle = '#ff7cc4'; gg.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 900; i++) { gg.fillStyle = ['#ffffff', '#ffd84a', '#c7a0ff', '#ff4fa3'][i % 4]; gg.globalAlpha = .4 + h2(i, 2, 9) * .6; gg.fillRect(h2(i, 0, 9) * 256, h2(i, 1, 9) * 512, 3, 3); }
  gg.globalAlpha = 1;
  const caseM = new THREE.MeshStandardMaterial({ map: ctex(gc), roughness: .3, metalness: .2 });
  const body = rbox(.078, .162, .012, .008, caseM); grp.add(body);
  const sc = cvs(540, 1120), sg = sc.getContext('2d'), stex = ctex(sc);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(.07, .152), new THREE.MeshBasicMaterial({ map: stex, toneMapped: false }));
  screen.position.z = .0062; grp.add(screen);
  const P = { group: grp, screen, canvas: sc, tex: stex };
  // state: { heart (0–1 bounce), likes, cracked, cream }
  P.draw = (st = {}) => {
    const g = sg, W = 540, H = 1120;
    g.fillStyle = '#fdf6ee'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#ffe2ef'; g.fillRect(0, 0, W, 120);   // app bar: an invented app (no real logos)
    g.fillStyle = '#ff4fa3'; g.beginPath(); g.arc(70, 62, 34, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '800 40px Baloo2'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('!', 70, 64);
    if (!st.bare) { g.fillStyle = '#3a2030'; g.font = '800 40px Baloo2'; g.textAlign = 'left'; g.fillText('TOOTHPASTE CODE', 122, 64); }
    // the post: two rows
    const row = (y0, col, word, wc) => {   // a card: the colour square on top, the word big under it, the full width of the screen (legible at phone size)
      g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(22, y0, W - 44, 372, 26); g.fill();
      g.fillStyle = col; g.fillRect(W / 2 - 72, y0 + 24, 144, 144); g.strokeStyle = '#1c1418'; g.lineWidth = 7; g.strokeRect(W / 2 - 72, y0 + 24, 144, 144);
      const sx = .86; let fs = 136; g.font = `800 ${fs}px Baloo2`; while (g.measureText(word).width * sx > W - 50 && fs > 40) { fs -= 2; g.font = `800 ${fs}px Baloo2`; }   // letters narrowed a little so the font can be bigger
      g.save(); g.translate(W / 2, y0 + 272); g.scale(sx, 1); g.fillStyle = wc; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(word, 0, 0); g.restore();
    };
    row(134, '#2fb84a', 'NATURAL', '#1f8a36'); row(522, '#111114', 'CHEMICALS', '#d8231a'); g.textBaseline = 'middle';
    // the heart and the count
    const hb = st.heart ?? 0, hs = 1 + .35 * Math.sin(Math.PI * clamp(hb));
    g.save(); g.translate(120, 1000); g.scale(hs * .8, hs * .8); g.fillStyle = '#ff3d7f';
    g.beginPath(); g.moveTo(0, 30); g.bezierCurveTo(-70, -20, -40, -70, 0, -36); g.bezierCurveTo(40, -70, 70, -20, 0, 30); g.fill(); g.restore();
    if (!st.bare) { g.fillStyle = '#3a2030'; g.font = '800 54px Baloo2'; g.textAlign = 'left'; g.fillText(st.likes ?? '98K', 190, 1004);
    g.fillStyle = '#b8a8b0'; g.font = '700 40px Baloo2'; g.fillText('↗ 41K', 360, 1004); }
    if (st.cracked) {   // the glass cracks where the stamp landed
      g.strokeStyle = 'rgba(40,30,40,.85)'; g.lineWidth = 5; const cx = 300, cy = 520;
      for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28 + .3; let x = cx, y = cy; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += Math.cos(a + (h2(i, k, 4) - .5) * .8) * 90; y += Math.sin(a + (h2(i, k, 5) - .5) * .8) * 90; g.lineTo(x, y); } g.stroke(); }
    }
    if (st.cream) { g.fillStyle = '#f4fbf8'; g.strokeStyle = '#1c1418'; g.lineWidth = 6; g.beginPath(); g.ellipse(470, 1040, 110, 70, -.3, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.ellipse(40, 200, 60, 90, .2, 0, 7); g.fill(); g.stroke(); }
    stex.needsUpdate = true;
  };
  P.draw();
  return P;
}

// —— a shopping cart (the child seat at the back) ——
export function makeCart(col = '#c9ced6') {
  const grp = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: col, roughness: .3, metalness: .7 }), red = new THREE.MeshStandardMaterial({ color: '#d8342a', roughness: .5 });
  const wire = new THREE.MeshStandardMaterial({ color: col, roughness: .35, metalness: .7, transparent: true, alphaTest: .5 });
  const wc = cvs(128, 128), wg = wc.getContext('2d'); wg.strokeStyle = '#fff'; wg.lineWidth = 7; for (let x = 4; x < 128; x += 16) { wg.beginPath(); wg.moveTo(x, 0); wg.lineTo(x, 128); wg.stroke(); } for (let y = 4; y < 128; y += 32) { wg.beginPath(); wg.moveTo(0, y); wg.lineTo(128, y); wg.stroke(); }
  const wt = new THREE.CanvasTexture(wc); wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wire.alphaMap = wt; wire.map = null;
  const panel = (w, h, x, y, z, ry = 0, rx = 0) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), wire.clone()); p.material.alphaMap = wt.clone(); p.material.alphaMap.repeat.set(w / .1, h / .1); p.material.side = THREE.DoubleSide; p.position.set(x, y, z); p.rotation.set(rx, ry, 0); p.castShadow = true; grp.add(p); return p; };
  const BL = .85, BW = .52, BH = .4, Y0 = .52;
  panel(BW, BH, 0, Y0 + BH / 2, -BL / 2); panel(BW, BH, 0, Y0 + BH / 2, BL / 2);
  panel(BL, BH, BW / 2, Y0 + BH / 2, 0, Math.PI / 2); panel(BL, BH, -BW / 2, Y0 + BH / 2, 0, Math.PI / 2);
  panel(BW, BL, 0, Y0, 0, 0, Math.PI / 2);
  for (const [x, z] of [[-BW / 2, -BL / 2], [BW / 2, -BL / 2], [-BW / 2, BL / 2], [BW / 2, BL / 2]]) { const l = cyl(.012, .012, Y0, m, 8); l.position.set(x * .9, Y0 / 2, z * .85); grp.add(l); const wh = cyl(.05, .05, .03, new THREE.MeshStandardMaterial({ color: '#2a2a2e', roughness: .7 }), 16); wh.rotation.z = Math.PI / 2; wh.position.set(x * .9, .05, z * .85); grp.add(wh); }
  const rim = rbox(BW + .04, .03, BL + .04, .012, m); rim.position.y = Y0 + BH; grp.add(rim);
  const handle = cyl(.02, .02, BW + .06, red, 16); handle.rotation.z = Math.PI / 2; handle.position.set(0, Y0 + BH + .12, BL / 2 + .1); grp.add(handle);
  for (const s of [-1, 1]) { const a = cyl(.012, .012, .2, m, 8); a.position.set(s * BW / 2, Y0 + BH + .06, BL / 2 + .05); a.rotation.x = -.5; grp.add(a); }
  const seat = rbox(BW * .8, .03, .2, .01, red); seat.position.set(0, Y0 + BH - .12, BL / 2 - .12); grp.add(seat);
  grp.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  grp.userData = { seatY: Y0 + BH - .1, seatZ: BL / 2 - .12, handleZ: BL / 2 + .1, basketY: Y0 };
  return grp;
}

// —— a red mobility scooter ——
export function makeScooter() {
  const grp = new THREE.Group(), red = new THREE.MeshStandardMaterial({ color: '#d8232a', roughness: .28, metalness: .1 }), blk = new THREE.MeshStandardMaterial({ color: '#232326', roughness: .7 }), chrome = new THREE.MeshStandardMaterial({ color: '#d8dce2', roughness: .2, metalness: .9 });
  const deck = rbox(.5, .1, 1.1, .04, red); deck.position.set(0, .2, 0); grp.add(deck);
  const nose = rbox(.46, .32, .3, .08, red); nose.position.set(0, .34, -.45); grp.add(nose);
  const stem = cyl(.025, .025, .6, chrome, 12); stem.position.set(0, .7, -.5); stem.rotation.x = .35; grp.add(stem);
  const bar = cyl(.018, .018, .42, blk, 12); bar.rotation.z = Math.PI / 2; bar.position.set(0, .98, -.4); grp.add(bar);
  const basket = rbox(.32, .16, .2, .02, new THREE.MeshStandardMaterial({ color: '#c9ced6', roughness: .4, metalness: .6 })); basket.position.set(0, .86, -.62); grp.add(basket);
  const seat = rbox(.44, .12, .4, .05, blk); seat.position.set(0, .55, .2); grp.add(seat);
  const back = rbox(.42, .38, .08, .05, blk); back.position.set(0, .78, .42); grp.add(back);
  const post = cyl(.03, .03, .3, chrome, 10); post.position.set(0, .35, .2); grp.add(post);
  for (const [x, z] of [[-.24, -.42], [.24, -.42], [-.25, .4], [.25, .4]]) { const w = cyl(.09, .09, .07, blk, 20); w.rotation.z = Math.PI / 2; w.position.set(x, .09, z); grp.add(w); }
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(.14, .09), new THREE.MeshStandardMaterial({ color: '#ffd23a', side: THREE.DoubleSide })); flag.position.set(.22, 1.35, .45); grp.add(flag);
  const pole = cyl(.005, .005, .6, chrome, 6); pole.position.set(.18, 1.08, .45); grp.add(pole);
  grp.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  grp.userData = { seatY: .6, seatZ: .22 };
  return grp;
}

// —— the machine's eye: a cartoon eye drawn on the lens ——
// draw(st): { look:[x,y] −1…1, open 0–1, spiral 0–1, sweat, pupil (size), glow }
export function makeEyeTexture() {
  const c = cvs(512, 512), g = c.getContext('2d'), tex = ctex(c);
  const E = { canvas: c, tex };
  E.draw = (st = {}) => {
    const cx = 256, cy = 256, open = clamp(st.open ?? 1);
    g.fillStyle = '#10141a'; g.fillRect(0, 0, 512, 512);
    // the lens glass rim
    const grd = g.createRadialGradient(cx, cy, 120, cx, cy, 256); grd.addColorStop(0, '#2a3440'); grd.addColorStop(1, '#0a0c10'); g.fillStyle = grd; g.fillRect(0, 0, 512, 512);
    g.save(); g.beginPath(); g.ellipse(cx, cy, 200, 200 * Math.max(.04, open), 0, 0, 7); g.clip();
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, 512, 512);
    const px = cx + (st.look?.[0] ?? 0) * 80, py = cy + (st.look?.[1] ?? 0) * 70, pr = 70 * (st.pupil ?? 1);
    if (st.spiral) {
      g.strokeStyle = '#1c1418'; g.lineWidth = 16; g.beginPath();
      for (let a = 0; a < 6 * Math.PI; a += .1) { const r = a * 9; const x = cx + Math.cos(a + st.spiral * 20) * r, y = cy + Math.sin(a + st.spiral * 20) * r; a ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
    } else {
      g.fillStyle = st.iris ?? '#3fbf5a'; g.beginPath(); g.arc(px, py, pr * 1.5, 0, 7); g.fill();
      g.fillStyle = '#1c1418'; g.beginPath(); g.arc(px, py, pr, 0, 7); g.fill();
      g.fillStyle = '#ffffff'; g.beginPath(); g.arc(px + pr * .35, py - pr * .4, pr * .3, 0, 7); g.fill();
    }
    g.restore();
    // a lid line and lashes
    g.strokeStyle = '#1c1418'; g.lineWidth = 18; g.beginPath(); g.ellipse(cx, cy, 200, 200 * Math.max(.04, open), 0, 0, 7); g.stroke();
    if (open > .2) for (const a of [-2.3, -1.9, -1.57, -1.25, -.85]) { g.beginPath(); g.moveTo(cx + Math.cos(a) * 200, cy + Math.sin(a) * 200 * open); g.lineTo(cx + Math.cos(a) * 240, cy + Math.sin(a) * 240 * open); g.stroke(); }
    if (st.sweat) { g.fillStyle = '#8fd0ff'; g.strokeStyle = '#1c1418'; g.lineWidth = 8; const y = 60 + st.sweat * 120; g.beginPath(); g.moveTo(440, y - 50); g.quadraticCurveTo(475, y + 10, 440, y + 26); g.quadraticCurveTo(405, y + 10, 440, y - 50); g.fill(); g.stroke(); }
    // glass glint
    g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(170, 150, 60, 26, -.6, 0, 7); g.fill();
    tex.needsUpdate = true;
  };
  E.draw();
  return E;
}

// —— a cartoon fist in a sleeve (a camera-facing card for the close inserts): it grips whatever sits just behind it ——
export function makeFist(sleeve, o = {}) {
  const c = cvs(512, 512), g = c.getContext('2d'), tex = ctex(c);
  const ink = '#1c1418', skin = o.skin ?? '#fbf7ef', sh = '#e2d6c6';
  const draw = (open = 0) => {
    g.clearRect(0, 0, 512, 512); g.lineJoin = g.lineCap = 'round'; g.strokeStyle = ink; g.lineWidth = 14;
    // the sleeve coming in from the bottom
    if (sleeve) { g.fillStyle = sleeve; g.beginPath(); g.moveTo(170, 512); g.lineTo(190, 360); g.lineTo(330, 360); g.lineTo(350, 512); g.fill(); g.stroke(); g.fillStyle = 'rgba(0,0,0,.15)'; g.fillRect(290, 365, 50, 147); }
    else { g.fillStyle = skin; g.beginPath(); g.moveTo(180, 512); g.lineTo(200, 360); g.lineTo(320, 360); g.lineTo(340, 512); g.fill(); g.stroke(); }
    // fist: a rounded block, four finger bumps across the front, the thumb over them
    g.fillStyle = skin; g.beginPath(); g.roundRect(150, 180 - open * 30, 220, 200, 70); g.fill(); g.stroke();
    g.fillStyle = sh; g.beginPath(); g.ellipse(320, 300, 40, 70, 0, 0, 7); g.fill();
    g.lineWidth = 10; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(185 + i * 50, 250 - open * 30, 26, Math.PI * .1, Math.PI * .9); g.stroke(); }
    g.fillStyle = skin; g.lineWidth = 12; g.beginPath(); g.roundRect(170, 180 - open * 40, 150, 52, 26); g.fill(); g.stroke();
    tex.needsUpdate = true;
  };
  draw();
  const m = new THREE.Mesh(new THREE.PlaneGeometry(.16, .16), new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: .05, side: THREE.DoubleSide }));
  m.renderOrder = 5;
  return { mesh: m, draw };
}
