// Nhân vật: đầu to, dựng từ khối đơn giản, có viền đen kiểu hoạt hình.
const T = THREE;
const Z = s => -s; // s = số mét đã đi vào lò
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const ease = (dt, r) => 1 - Math.exp(-dt * r);
const back = k => { k = clamp(k, 0, 1) - 1; return 1 + 2.9 * k * k * k + 1.9 * k * k; };

const ramp = (() => {
  const t = new T.DataTexture(new Uint8Array([70, 70, 70, 255, 150, 150, 150, 255, 215, 215, 215, 255, 255, 255, 255, 255]), 4, 1);
  t.minFilter = t.magFilter = T.NearestFilter; t.needsUpdate = true; return t;
})();
const toon = (color, o = {}) => new T.MeshToonMaterial({ color, gradientMap: ramp, ...o });
const INK = new T.MeshBasicMaterial({ color: 0x0c0710, side: T.BackSide });
const matCache = {};
const M = c => matCache[c] || (matCache[c] = toon(c));

// Khối có viền
function mesh(geo, mat, x = 0, y = 0, z = 0, line = 0.018) {
  const m = new T.Mesh(geo, typeof mat === 'object' ? mat : M(mat));
  m.position.set(x, y, z); m.castShadow = true;
  if (line) {
    geo.computeBoundingSphere();
    const o = new T.Mesh(geo, INK);
    geo.computeBoundingBox();
    const b = geo.boundingBox, f = a => 1 + line * 2 / Math.max(0.05, b.max[a] - b.min[a]);
    o.scale.set(f('x'), f('y'), f('z'));
    const c = new T.Vector3(); b.getCenter(c);
    o.position.set(c.x * (1 - o.scale.x), c.y * (1 - o.scale.y), c.z * (1 - o.scale.z));
    m.add(o);
  }
  return m;
}
const ball = r => new T.SphereGeometry(r, 20, 16);
const box = (w, h, d) => new T.BoxGeometry(w, h, d);
const cap = (r, l) => new T.CapsuleGeometry(r, l, 6, 14);
const cyl = (a, b, h, n = 18) => new T.CylinderGeometry(a, b, h, n);

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); draw(g, w, h);
  const t = new T.CanvasTexture(c); t.anisotropy = 4; t.redraw = d => { g.clearRect(0, 0, w, h); d(g, w, h); t.needsUpdate = true; };
  return t;
}
const glowTex = canvasTex(128, 128, (g) => {
  const r = g.createRadialGradient(64, 64, 2, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.18, 'rgba(255,240,200,.75)'); r.addColorStop(.5, 'rgba(255,200,120,.18)'); r.addColorStop(1, 'rgba(255,180,80,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
});
function glow(size, color = 0xffd9a0, op = 1) {
  const s = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: op }));
  s.scale.setScalar(size); return s;
}
const signTex = {};
function sign(ch, color = '#fff') { // chữ bay: ! ? ♪ Z
  const k = ch + color;
  signTex[k] = signTex[k] || canvasTex(128, 128, g => {
    g.font = '800 104px "Baloo 2", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineJoin = 'round'; g.lineWidth = 18; g.strokeStyle = '#140b16'; g.strokeText(ch, 64, 70); g.fillStyle = color; g.fillText(ch, 64, 70);
  });
  const s = new T.Sprite(new T.SpriteMaterial({ map: signTex[k], transparent: true, depthWrite: false }));
  s.scale.setScalar(.4); return s;
}

const floaters = []; // chữ, tia lửa bay lên rồi tan
function floatUp(parent, spr, x, y, z, o = {}) {
  spr.position.set(x, y, z); parent.add(spr);
  floaters.push({ spr, t: 0, life: o.life || 1.2, vx: o.vx || 0, vy: o.vy ?? .5, vz: o.vz || 0, g: o.g || 0, size: spr.scale.x, pop: o.pop ?? true });
}
function updateFloaters(dt) {
  for (let i = floaters.length - 1; i >= 0; i--) {
    const f = floaters[i]; f.t += dt; const k = f.t / f.life; f.vy -= f.g * dt;
    f.spr.position.x += f.vx * dt; f.spr.position.y += f.vy * dt; f.spr.position.z += f.vz * dt;
    f.spr.scale.setScalar(f.size * (f.pop ? back(k * 4) : 1)); f.spr.material.opacity = k > .6 ? (1 - k) / .4 : 1;
    if (k >= 1) { f.spr.parent && f.spr.parent.remove(f.spr); f.spr.material.dispose(); floaters.splice(i, 1); }
  }
}

function makePerson(o) {
  const root = new T.Group(), p = { root, o, t: Math.random() * 9, sq: 0, sv: 0, mode: 'idle', blink: 2, wave: 0, look: 1, jump: 0, jv: 0 };
  const suit = p.suit = toon(o.suit), skin = p.skin = toon(o.skin || 0xf2b48a), dark = 0x2a2230;
  const hips = p.hips = new T.Group(); hips.position.y = .42; root.add(hips);
  // chân
  p.legs = [-1, 1].map(d => {
    const g = new T.Group(); g.position.set(d * .12, 0, 0); hips.add(g);
    g.add(mesh(cap(.09, .16), suit, 0, -.15, 0)); g.add(mesh(box(.17, .14, .27), dark, 0, -.35, .04)); return g;
  });
  // thân
  const body = p.body = new T.Group(); hips.add(body);
  body.add(mesh(cap(.225, .22), suit, 0, .23, 0));
  const band = c => new T.MeshToonMaterial({ color: c, gradientMap: ramp, emissive: c, emissiveIntensity: .28 });
  const refl = band(0xf7f3c8);
  const ring = new T.Mesh(new T.CylinderGeometry(.236, .236, .055, 20, 1, true), refl); ring.position.y = .2; body.add(ring);
  for (const d of [-1, 1]) { const st = new T.Mesh(box(.05, .3, .02), refl); st.position.set(d * .11, .37, .205); st.rotation.x = -.18; body.add(st); }
  // tay
  p.arms = [-1, 1].map(d => {
    const g = new T.Group(); g.position.set(d * .25, .42, 0); body.add(g);
    g.add(mesh(cap(.07, .2), suit, 0, -.14, 0)); g.add(mesh(ball(.085), skin, 0, -.32, 0));
    const h = new T.Group(); h.position.y = -.34; g.add(h); g.hand = h; g.rx = 0; g.rz = d * .15; return g;
  });
  // đầu
  const head = p.head = new T.Group(); head.position.y = .82; body.add(head);
  const skull = mesh(ball(.33), skin); skull.scale.set(1.04, .96, .98); head.add(skull);
  p.eyes = [-1, 1].map(d => {
    const e = new T.Group(); e.position.set(d * .125, .0, .3); head.add(e);
    const w = new T.Mesh(ball(.082), new T.MeshToonMaterial({ color: 0xffffff, gradientMap: ramp, emissive: 0x666666 })); w.scale.set(.85, 1.1, .5); e.add(w);
    const b = new T.Mesh(ball(.042), new T.MeshBasicMaterial({ color: 0x1a0f16 })); b.position.z = .034; e.add(b); e.pupil = b;
    const hi = new T.Mesh(ball(.011), new T.MeshBasicMaterial({ color: 0xffffff })); hi.position.set(.012, .016, .064); e.add(hi); return e;
  });
  p.brows = [-1, 1].map(d => { const b = new T.Mesh(box(.12, .028, .03), M(o.hair || 0x2b1a16)); b.position.set(d * .125, .118, .325); head.add(b); return b; });
  head.add(mesh(ball(.05), o.nose || 0xe09a72, 0, -.075, .335, .01));
  const mouth = p.mouth = new T.Mesh(new T.TorusGeometry(.065, .014, 8, 16, Math.PI), new T.MeshBasicMaterial({ color: 0x5a1c1c }));
  mouth.position.set(0, -.12, .295); mouth.rotation.z = Math.PI; head.add(mouth);
  p.mouthO = new T.Mesh(ball(.05), mouth.material); p.mouthO.position.set(0, -.16, .28); p.mouthO.scale.set(1, 1.2, .5); p.mouthO.visible = false; head.add(p.mouthO);
  for (const d of [-1, 1]) { head.add(mesh(ball(.07), skin, d * .33, -.01, 0, .012)); const c = new T.Mesh(ball(.045), new T.MeshBasicMaterial({ color: 0xff7a5c, transparent: true, opacity: .4 })); c.scale.z = .3; c.position.set(d * .2, -.07, .255); head.add(c); }
  // râu
  p.beard = new T.Group(); head.add(p.beard); p.beard.visible = !!o.beard;
  for (const d of [-1, 1]) { const m = mesh(cap(.04, .1), o.beard || 0x888888, d * .075, -.1, .32, .01); m.rotation.z = Math.PI / 2 + d * .35; p.beard.add(m); }
  // tóc
  const hairM = M(o.hair || 0x2b1a16);
  p.hair = new T.Group(); head.add(p.hair);
  const hc = mesh(new T.SphereGeometry(.345, 20, 12, 0, 7, 0, 1.25), hairM, 0, .01, -.02); p.hair.add(hc);
  for (let i = 0; i < 5; i++) { const s = mesh(new T.ConeGeometry(.07, .2, 7), hairM, (i - 2) * .1, .33 - Math.abs(i - 2) * .035, .08, .012); s.rotation.z = -(i - 2) * .35; s.rotation.x = .35; p.hair.add(s); }
  if (o.pony) { const h = mesh(cap(.075, .2), hairM, 0, -.12, -.36); h.rotation.x = .3; head.add(h); p.pony = h; }
  // mũ và đèn
  const hel = p.helmet = new T.Group(); hel.position.y = .13; head.add(hel);
  p.helMat = toon(o.hel || 0xffc21a);
  hel.add(mesh(new T.SphereGeometry(.375, 22, 12, 0, 7, 0, 1.5), p.helMat));
  const brim = mesh(cyl(.4, .4, .035, 24), p.helMat, 0, .02, .03); hel.add(brim);
  const rib = new T.Mesh(box(.07, .05, .6), p.helMat); rib.position.set(0, .365, -.02); hel.add(rib);
  hel.add(mesh(cyl(.085, .1, .09), dark, 0, .19, .36)); hel.children[hel.children.length - 1].rotation.x = Math.PI / 2;
  p.lens = new T.Mesh(cyl(.068, .068, .02), new T.MeshBasicMaterial({ color: 0xfff3c4 })); p.lens.rotation.x = Math.PI / 2; p.lens.position.set(0, .19, .415); hel.add(p.lens);
  p.halo = glow(.55, 0xffdf9e, .8); p.halo.position.set(0, .19, .5); hel.add(p.halo);
  p.lampOn = 1; p.hatOn = 1; p.hatDrop = 1;
  const sh = new T.Mesh(new T.CircleGeometry(.34, 20), new T.MeshBasicMaterial({ color: 0, transparent: true, opacity: .42, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.position.y = .02; root.add(sh);
  root.traverse(m => { m.userData.person = p; });

  p.bump = v => { p.sv += v; };
  p.hop = v => { p.jv = v; };
  p.say = (ch, c) => floatUp(root, sign(ch, c), 0, 1.95, .2, { vy: .35, life: 1.1 });
  p.face = k => { p.mouth.visible = k !== 'o'; p.mouthO.visible = k === 'o'; p.mouth.rotation.z = k === 'sad' ? 0 : Math.PI; p.mouth.position.y = k === 'sad' ? -.18 : -.12; p.mood = k; };
  p.update = (dt, cam) => {
    p.t += dt;
    // lò xo co giãn
    p.sv += (-p.sq * 190 - p.sv * 11) * dt; p.sq += p.sv * dt; p.sq = clamp(p.sq, -.35, .35);
    if (p.jv || p.jump > 0) { p.jump += p.jv * dt; p.jv -= 12 * dt; if (p.jump <= 0) { p.jump = 0; p.jv = 0; p.bump(-2.6); } }
    const br = Math.sin(p.t * 2.4) * .012;
    root.scale.set(1 - p.sq * .5, 1 + p.sq + br, 1 - p.sq * .5); hips.position.y = (p.sit ? .16 : .42) + p.jump;
    p.legs.forEach((l, i) => { l.rotation.x = lerp(l.rotation.x, p.sit ? -1.45 : p.walk ? Math.sin(p.t * 9 + i * Math.PI) * .7 : 0, ease(dt, 14)); });
    // nhìn theo người chơi
    const w = new T.Vector3(); head.getWorldPosition(w);
    let yaw = Math.atan2(cam.x - w.x, cam.z - w.z) - root.rotation.y; yaw = Math.atan2(Math.sin(yaw), Math.cos(yaw));
    const d = w.distanceTo(cam), see = p.look && !p.asleep && d < 7 && Math.abs(yaw) < 1.9;
    head.rotation.y = lerp(head.rotation.y, see ? clamp(yaw, -1, 1) : Math.sin(p.t * .5) * .3, ease(dt, 7));
    head.rotation.x = lerp(head.rotation.x, p.asleep ? .55 + Math.sin(p.t * 1.6) * .1 : (p.nod || 0), ease(dt, 6));
    head.rotation.z = lerp(head.rotation.z, p.asleep ? .22 : p.mood === 'q' ? .3 : Math.sin(p.t * 1.1) * .04, ease(dt, 6));
    p.blink -= dt; if (p.blink < -.13) p.blink = 1.5 + Math.random() * 3;
    const lid = p.asleep || p.blink < 0 ? .08 : p.mood === 'o' ? 1.25 : 1;
    p.eyes.forEach(e => { e.scale.y = lerp(e.scale.y, lid, ease(dt, 30)); });
    p.brows.forEach((b, i) => { const s = i ? 1 : -1; b.position.y = lerp(b.position.y, p.mood === 'o' ? .15 : .118, ease(dt, 12)); b.rotation.z = lerp(b.rotation.z, p.mood === 'sad' ? -s * .4 : p.mood === 'q' && i ? .5 : s * -.08, ease(dt, 10)); });
    p.arms.forEach((a, i) => {
      let rx = a.rx + Math.sin(p.t * 1.7 + i) * .05, rz = a.rz;
      if (p.walk) rx = Math.sin(p.t * 9 + i * Math.PI + Math.PI) * .7;
      if (p.wave > 0 && i === (p.lefty ? 0 : 1)) { rz = (i ? 1 : -1) * (2.55 + Math.sin(p.t * 13) * .35); rx = 0; }
      if (p.clap) { rx = -1.35; rz = (i ? 1 : -1) * (-.25 + Math.abs(Math.sin(p.t * 9)) * .45); }
      if (p.cheer) { rx = 0; rz = (i ? 1 : -1) * (2.7 + Math.sin(p.t * 12 + i) * .2); }
      const sp = ease(dt, a.fast || 13); a.rotation.x = lerp(a.rotation.x, rx, sp); a.rotation.z = lerp(a.rotation.z, rz, sp);
    });
    p.wave = Math.max(0, p.wave - dt);
    // mũ rơi vào đầu
    if (p.hatDrop < 1) { p.hatDrop = Math.min(1, p.hatDrop + dt * 2.6); hel.position.y = .13 + (1 - p.hatDrop * p.hatDrop) * 1.3; hel.rotation.y = (1 - p.hatDrop) * 7; if (p.hatDrop === 1) { p.bump(-4); p.onHat && p.onHat(); } }
    hel.visible = !!p.hatOn; p.hair.visible = !p.hatOn || p.hatDrop < .9;
    p.halo.material.opacity = p.lampOn * (.8 + Math.sin(p.t * 21) * .03); p.halo.visible = p.lampOn > .05; p.lens.material.color.setHex(p.lampOn > .5 ? 0xfff3c4 : 0x231d28);
    p.extra && p.extra(dt, cam);
  };
  return p;
}
