// Đường lò và đồ vật. Mọi thứ đặt theo s (mét vào sâu) và x (trái âm, phải dương).
const POS = { board: 2.9, rack: 4.7, binh: 5.6, nam: 8.7, ti: 10.3, tiBad: 12.9, line: 11, d1: 14, d2: 19, tudien: 22.7, mai: 24.2, bend: 28.6, tu: 32, sign: 36.6, niche: 38.2, end: 42.5 };

function makeWorld(scene) {
  const W = { t: 0, zones: [new T.Group(), new T.Group(), new T.Group()], wind: 1 };
  W.zones.forEach(z => scene.add(z));
  const [A, B, C] = W.zones, put = (g, o, s, x = 0, y = 0) => { o.position.set(x, y, Z(s)); g.add(o); return o; };
  const rnd = (() => { let a = 7; return () => (a = (a * 16807) % 2147483647) / 2147483647; })();

  // vách đá
  const prof = []; const HW = 2.6, SH = 1.5, TOP = 3.35;
  for (let i = 0; i <= 3; i++) prof.push([-HW, SH * i / 3]);
  for (let i = 1; i < 12; i++) { const a = Math.PI - Math.PI * i / 12; prof.push([Math.cos(a) * HW, SH + Math.sin(a) * (TOP - SH)]); }
  for (let i = 3; i >= 0; i--) prof.push([HW, SH * i / 3]);
  const rockM = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: T.DoubleSide });
  function rock(s0, s1, g) {
    const n = Math.round((s1 - s0) / .75), P = [], Cc = [], I = [], c = new T.Color(), m = prof.length;
    for (let i = 0; i <= n; i++) for (let j = 0; j < m; j++) {
      const s = lerp(s0, s1, i / n), [x, y] = prof[j], e = (i === 0 || i === n) ? 0 : 1, k = 1 + (rnd() * .11) * e;
      P.push(x * k, y < .05 ? 0 : (y - .4) * k + .4 + (rnd() - .5) * .08 * e, Z(s + (rnd() - .5) * .3 * e));
      const v = .55 + rnd() * .5, coal = rnd() > .78; c.setHex(coal ? 0x2b2438 : 0x7a5668).multiplyScalar(v); Cc.push(c.r, c.g, c.b);
      if (i < n && j < m - 1) { const a = i * m + j, b = a + m; I.push(a, b, a + 1, b, b + 1, a + 1); }
    }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('color', new T.Float32BufferAttribute(Cc, 3)); G.setIndex(I); G.computeVertexNormals();
    const w = new T.Mesh(G, rockM); w.receiveShadow = true; g.add(w);
    const len = s1 - s0, fg = new T.PlaneGeometry(HW * 2.3, len, 12, Math.round(len / .6)), fp = fg.attributes.position, fc = [];
    for (let i = 0; i < fp.count; i++) { fp.setZ(i, rnd() * .035); c.setHex(0x6b4d58).multiplyScalar(.6 + rnd() * .35); fc.push(c.r, c.g, c.b); }
    fg.setAttribute('color', new T.Float32BufferAttribute(fc, 3)); fg.rotateX(-Math.PI / 2); fg.computeVertexNormals();
    const f = new T.Mesh(fg, rockM); f.position.z = Z((s0 + s1) / 2); f.receiveShadow = true; g.add(f);
  }
  rock(-3, POS.d1, A); rock(POS.d1, POS.d2, B); rock(POS.d2, 46, C);

  // vì chống thép, tà vẹt, đường ray
  const ribG = new T.TubeGeometry(new T.CatmullRomCurve3(prof.map(([x, y]) => new T.Vector3(x * .965, y * .975, 0))), 40, .075, 6), ribM = toon(0x8d5a3c);
  const slG = box(1.25, .07, .2), slM = toon(0x4d342b), mm = new T.Matrix4();
  [[A, -2, 13], [B, 15, 18.4], [C, 20.3, 45]].forEach(([g, a, b]) => {
    const n = Math.floor((b - a) / 1.9) + 1, r = new T.InstancedMesh(ribG, ribM, n); r.castShadow = true;
    for (let i = 0; i < n; i++) r.setMatrixAt(i, mm.makeTranslation(0, 0, Z(a + i * 1.9))); r.frustumCulled = false; g.add(r);
    const k = Math.floor((b - a) / .62) + 1, sl = new T.InstancedMesh(slG, slM, k); sl.receiveShadow = true;
    for (let i = 0; i < k; i++) sl.setMatrixAt(i, mm.makeTranslation(1.12, .04, Z(a + i * .62))); sl.frustumCulled = false; g.add(sl);
  });
  [[A, -3, 14], [B, 14, 19], [C, 19, 46]].forEach(([g, a, b]) => [-1, 1].forEach(d => put(g, new T.Mesh(box(.06, .09, b - a), toon(0x9aa3ad)), (a + b) / 2, 1.12 + d * .42, .12)));
  // cáp điện dọc vách
  [[A, -2, 13], [C, 20.3, 45]].forEach(([g, a, b]) => { for (let q = 0; q < 2; q++) { const pts = []; for (let s = a; s <= b; s += .95) pts.push(new T.Vector3(-2.38, 2.0 - q * .16 - ((Math.round((s - a) / .95) % 2) ? .1 : 0), Z(s))); g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), pts.length * 4, .028, 5), M(q ? 0xd8492e : 0x1f1a26))); } });
  // đá vụn, xẻng
  const pebG = new T.DodecahedronGeometry(.1), pebM = toon(0x5a4452);
  [[A, -1, 13], [C, 21, 41]].forEach(([g, a, b]) => { const k = 34, p = new T.InstancedMesh(pebG, pebM, k), q = new T.Object3D(); for (let i = 0; i < k; i++) { const d = rnd() > .5 ? 1 : -1; q.position.set(d * (2.1 + rnd() * .35), .05, Z(lerp(a, b, rnd()))); q.scale.setScalar(.5 + rnd() * 1.3); q.rotation.set(rnd() * 3, rnd() * 3, 0); q.updateMatrix(); p.setMatrixAt(i, q.matrix); } p.frustumCulled = false; g.add(p); });
  // đèn treo
  W.bulbs = [];
  [[A, 1.2], [A, 7.4], [B, 16.5], [C, 21.4], [C, 27], [C, 33], [C, 41]].forEach(([g, s], i) => {
    const b = new T.Group(); put(g, b, s, -.9, 2.72); b.add(mesh(cyl(.02, .02, .35), 0x222222, 0, .17, 0, 0)); b.add(mesh(new T.ConeGeometry(.15, .13, 14, 1, true), toon(0x2f6b62, { side: T.DoubleSide }), 0, .02, 0, 0));
    b.add(new T.Mesh(ball(.06), new T.MeshBasicMaterial({ color: 0xffe2a3 }))); b.add(glow(1.1, 0xffb45e, .55)); W.bulbs.push({ g: b, s, k: i });
  });
  W.lights = [0, 1].map(() => { const l = new T.PointLight(0xffa257, 1.1, 10, 1.6); l.position.set(-.8, 2.4, 0); scene.add(l); return l; });

  // bảng số ngày
  const font = '"Baloo 2", sans-serif';
  const bd = W.board = new T.Group(); put(A, bd, POS.board, -1.75); bd.rotation.y = .62;
  bd.add(mesh(cyl(.045, .045, 1.1), 0x8a8f99, -.5, .55, -.05)); bd.add(mesh(cyl(.045, .045, 1.1), 0x8a8f99, .5, .55, -.05));
  bd.add(mesh(box(1.4, 1.36, .08), 0x14614f, 0, 1.55, 0, .025));
  const head = new T.Mesh(new T.PlaneGeometry(1.3, .34), new T.MeshBasicMaterial({ transparent: true, map: canvasTex(520, 136, g => { g.fillStyle = '#fff6da'; g.font = '800 82px ' + font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('NGÀY AN TOÀN', 260, 74, 500); }) })); head.position.set(0, 2.03, .05); bd.add(head);
  W.numTex = canvasTex(256, 256, () => { }); W.drawNum = n => W.numTex.redraw((g) => { g.fillStyle = '#fffaf0'; g.beginPath(); g.roundRect ? g.roundRect(4, 4, 248, 248, 28) : g.rect(4, 4, 248, 248); g.fill(); g.fillStyle = '#e6dcc4'; g.fillRect(4, 126, 248, 4); g.fillStyle = n === 0 ? '#d7331f' : '#14614f'; g.font = '800 230px ' + font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, 128, 144); });
  W.num = new T.Mesh(new T.PlaneGeometry(.86, .86), new T.MeshBasicMaterial({ map: W.numTex, transparent: true })); W.num.position.set(0, 1.4, .06); bd.add(W.num); W.drawNum(0);
  W.numFlip = null; W.flipNum = n => { W.numFlip = { n, t: 0, done: false }; };

  // giá bình tự cứu: bóng vẽ sẵn trên giá cho biết thiếu
  const rk = W.rack = new T.Group(); put(A, rk, POS.rack, 2.0); rk.rotation.y = -.8;
  rk.add(mesh(box(1.7, 1.0, .08), 0xa9713f, 0, 1.4, 0, .025));
  W.cans = [0, 1, 2, 3].map(i => {
    const x = -.6 + i * .4, slot = new T.Mesh(new T.PlaneGeometry(.3, .56), new T.MeshBasicMaterial({ color: 0x2b1712 })); slot.position.set(x, 1.34, .045); rk.add(slot);
    rk.add(mesh(box(.05, .05, .14), 0x333333, x, 1.72, .08, 0));
    const c = new T.Group(); c.position.set(x, 1.34, .14); c.add(mesh(cap(.11, .22), 0xd9dee6, 0, 0, 0)); c.add(mesh(cyl(.118, .118, .07), 0xff5a26, 0, .02, 0, 0)); c.add(mesh(new T.TorusGeometry(.07, .015, 6, 14), 0x333333, 0, .27, 0, 0)); rk.add(c); return c;
  });
  W.canK = 1;

  // tàu điện
  const tr = W.train = new T.Group(); put(A, tr, 8.6, 1.12);
  tr.add(mesh(box(1.15, .5, 2.3), 0xe8432c, 0, .55, 0, .025)); tr.add(mesh(box(1.2, .14, 2.45), 0x2a2230, 0, .3, 0));
  tr.add(mesh(box(1.1, .32, .9), 0xf0a91c, 0, .92, .68, .025)); tr.add(mesh(box(1.22, .08, 1.35), 0xe8432c, 0, 2.28, -.42, .025));
  [[-.54, .12], [.54, .12], [-.54, -1.0], [.54, -1.0]].forEach(([x, z]) => tr.add(mesh(cyl(.035, .035, 1.5), 0x2a2230, x, 1.52, z, 0)));
  [-1, 1].forEach(d => [-.7, .7].forEach(z => { const w = mesh(cyl(.21, .21, .1), 0x3a3340, d * .5, .24, z); w.rotation.z = Math.PI / 2; tr.add(w); }));
  const hl = new T.Mesh(cyl(.13, .13, .04), new T.MeshBasicMaterial({ color: 0xfff1be })); hl.rotation.x = Math.PI / 2; hl.position.set(0, .93, 1.15); tr.add(hl); const hg = glow(1.3, 0xffd58a, .6); hg.position.set(0, .93, 1.25); tr.add(hg);
  [-.42, .42].forEach(x => tr.add(mesh(box(.16, .12, .05), 0xfff6da, x, .56, 1.16, .012)));
  for (let i = 0; i < 6; i++) { const s = new T.Mesh(box(.12, .14, .02), M(i % 2 ? 0x231b28 : 0xffc21a)); s.position.set(-.5 + i * .2, .3, 1.24); tr.add(s); }

  // vạch 3 m
  const ln = new T.Mesh(new T.PlaneGeometry(4.7, .26), new T.MeshBasicMaterial({ map: canvasTex(512, 32, g => { for (let i = -1; i < 18; i++) { g.fillStyle = i % 2 ? '#1c1420' : '#ffc21a'; g.beginPath(); g.moveTo(i * 32, 32); g.lineTo(i * 32 + 32, 32); g.lineTo(i * 32 + 56, 0); g.lineTo(i * 32 + 24, 0); g.fill(); } }) })); ln.rotation.x = -Math.PI / 2; put(A, ln, POS.line, 0, .05);
  const m3 = new T.Mesh(new T.PlaneGeometry(1.0, .7), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, map: canvasTex(256, 180, g => { g.fillStyle = '#ffc21a'; g.font = '800 150px ' + font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('3 m', 128, 100); }) })); m3.rotation.x = -Math.PI / 2; put(A, m3, POS.line - .55, -.55, .055);

  // cửa gió
  function door(s, g, n) {
    const sp = new T.Shape(); prof.forEach(([x, y], i) => i ? sp.lineTo(x * 1.12, y * 1.1) : sp.moveTo(x * 1.12, y)); const h = new T.Path(); h.moveTo(-1.35, 0.001); h.lineTo(-1.35, 2.35); h.lineTo(1.75, 2.35); h.lineTo(1.75, 0.001); sp.holes.push(h);
    const w = new T.Mesh(new T.ExtrudeGeometry(sp, { depth: .3, bevelEnabled: false }), toon(0x8b7f86)); w.receiveShadow = true; w.castShadow = true; put(g, w, s + .15);
    const fr = new T.Group(); put(g, fr, s); fr.add(mesh(box(.16, 2.5, .42), 0xffc21a, -1.42, 1.22, 0)); fr.add(mesh(box(.16, 2.5, .42), 0xffc21a, 1.82, 1.22, 0)); fr.add(mesh(box(3.4, .18, .42), 0xffc21a, .2, 2.44, 0));
    const tag = new T.Mesh(new T.PlaneGeometry(1.15, .34), new T.MeshBasicMaterial({ map: canvasTex(320, 96, c => { c.fillStyle = '#1d4e8f'; c.fillRect(0, 0, 320, 96); c.fillStyle = '#fff'; c.font = '800 62px ' + font; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('CỬA GIÓ ' + n, 160, 53); }) })); tag.position.set(.2, 2.76, .2); fr.add(tag);
    const lamp = new T.Mesh(ball(.09), new T.MeshBasicMaterial({ color: 0xff3a22 })); lamp.position.set(1.05, 2.76, .22); fr.add(lamp); const lg = glow(.9, 0xff4422, .8); lg.position.set(1.05, 2.76, .3); fr.add(lg);
    const leaves = [-1, 1].map(d => {
      const p = new T.Group(); p.position.set(.2 + d * 1.55, 0, 0); fr.add(p); const x = -d * .77;
      p.add(mesh(box(1.52, 2.32, .1), 0x3c8f86, x, 1.18, 0, .02)); p.add(mesh(box(1.3, .12, .15), 0x2a6b65, x, .5, 0, 0)); p.add(mesh(box(1.3, .12, .15), 0x2a6b65, x, 1.35, 0, 0));
      const wd = new T.Mesh(new T.CircleGeometry(.17, 20), new T.MeshBasicMaterial({ color: 0x1a2c36 })); wd.position.set(x, 1.8, .06); p.add(wd); p.add(mesh(new T.TorusGeometry(.18, .03, 8, 20), 0xffc21a, x, 1.8, .06, 0));
      p.add(mesh(box(.06, .3, .08), 0xe8e2d0, -d * 1.36, 1.1, .09)); return p;
    });
    return { s, open: 0, want: 0, v: 0, hold: false, leaves, lamp, lg, group: fr };
  }
  W.doors = [door(POS.d1, A, 1), door(POS.d2, B, 2)];

  // tủ điện
  const td = W.box = new T.Group(); put(C, td, POS.tudien, -2.05); td.rotation.y = .85;
  td.add(mesh(box(.95, 1.35, .4), 0xb8c0cb, 0, 1.2, 0, .025)); td.add(mesh(box(.1, .5, .1), 0x333333, -.3, .27, 0, 0)); td.add(mesh(box(.1, .5, .1), 0x333333, .3, .27, 0, 0));
  const ins = new T.Mesh(new T.PlaneGeometry(.82, 1.2), new T.MeshBasicMaterial({ color: 0x120c18 })); ins.position.set(0, 1.2, .205); td.add(ins);
  [0xff4b3a, 0xffd12e, 0x39b6ff, 0x4fd66b].forEach((c, i) => { const cv = new T.CatmullRomCurve3([0, 1, 2, 3, 4].map(k => new T.Vector3(-.28 + i * .19 + Math.sin(k * 2 + i) * .07,   .75 + k * .22, .208 + (k % 2) * .008))); td.add(new T.Mesh(new T.TubeGeometry(cv, 20, .02, 6), M(c))); });
  const lid = W.lid = new T.Group(); lid.position.set(-.475, 1.2, .285); td.add(lid); lid.add(mesh(box(.95, 1.35, .06), 0xcfd6df, .475, 0, 0, .02));
  const bolt = new T.Mesh(new T.PlaneGeometry(.5, .5), new T.MeshBasicMaterial({ transparent: true, map: canvasTex(128, 128, g => { g.fillStyle = '#ffc21a'; g.strokeStyle = '#1c1420'; g.lineWidth = 9; g.lineJoin = 'round'; g.beginPath(); g.moveTo(64, 10); g.lineTo(120, 112); g.lineTo(8, 112); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#1c1420'; g.beginPath(); g.moveTo(70, 36); g.lineTo(46, 78); g.lineTo(62, 78); g.lineTo(56, 104); g.lineTo(82, 64); g.lineTo(66, 64); g.fill(); }) })); bolt.position.set(.475, .12, .035); lid.add(bolt); lid.add(mesh(box(.05, .2, .07), 0x333333, .85, -.2, .05, 0));
  W.lidK = 0;

  // ống gió mềm: k = 0 căng, 1 gấp khúc
  const DL = [20.0, 34.6], DN = 88, DR = 14, dg = new T.BufferGeometry(), dp = new Float32Array((DN + 1) * (DR + 1) * 3), uv = [], di = [];
  for (let i = 0; i <= DN; i++) for (let j = 0; j <= DR; j++) { uv.push(i / 4, j / DR); if (i < DN && j < DR) { const a = i * (DR + 1) + j, b = a + DR + 1; di.push(a, a + 1, b, b, a + 1, b + 1); } }
  dg.setAttribute('position', new T.BufferAttribute(dp, 3)); dg.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); dg.setIndex(di);
  const stripe = canvasTex(64, 16, g => { g.fillStyle = '#ffb21c'; g.fillRect(0, 0, 64, 16); g.fillStyle = '#e07f10'; g.fillRect(0, 0, 9, 16); }); stripe.wrapS = stripe.wrapT = T.RepeatWrapping;
  const duct = W.duct = new T.Mesh(dg, new T.MeshToonMaterial({ map: stripe, gradientMap: ramp, side: T.DoubleSide })); duct.castShadow = true; duct.frustumCulled = false; C.add(duct);
  const ductC = (s, k) => { const sag = Math.sin((s - 20) * Math.PI / 2.4) ** 2 * .05, d = Math.abs(s - POS.bend), v = Math.max(0, 1 - d / 1.5); return [1.25 - k * v * .35, 2.52 - sag - k * v * 1.25, .33 * (1 - k * .62 * Math.max(0, 1 - d / .55)) * (1 - k * .22 * clamp((s - POS.bend) / 2, 0, 1))]; };
  W.buildDuct = k => { let n = 0; for (let i = 0; i <= DN; i++) { const s = lerp(DL[0], DL[1], i / DN), [x, y, r] = ductC(s, k); for (let j = 0; j <= DR; j++) { const a = j / DR * Math.PI * 2; dp[n++] = x + Math.cos(a) * r; dp[n++] = y + Math.sin(a) * r; dp[n++] = Z(s); } } dg.attributes.position.needsUpdate = true; dg.computeVertexNormals(); };
  W.ductK = 0; W.ductV = 0; W.ductWant = 0; W.buildDuct(0);
  W.strips = [0, 1, 2].map(i => { const g = new T.Group(); put(C, g, DL[1], 1.05 + i * .2, 2.3); g.segs = []; let par = g; for (let k = 0; k < 4; k++) { const q = new T.Group(); q.position.y = k ? -.17 : 0; par.add(q); const m = new T.Mesh(box(.09, .18, .012), M([0xff4b3a, 0xfff6da, 0x39b6ff][i])); m.position.y = -.085; q.add(m); g.segs.push(q); par = q; } return g; });
  for (let s = 21; s < 34; s += 2.4) put(C, mesh(cyl(.012, .012, .7), 0x222222, 0, 0, 0, 0), s, 1.25, 3.0);

  // hốc thoát hiểm và biển
  const nc = new T.Group(); put(C, nc, POS.niche, -2.15); nc.rotation.y = .95;
  nc.add(mesh(box(1.25, 2.2, .3), 0x3a4a44, 0, 1.1, -.1, .025)); const inn = new T.Mesh(new T.PlaneGeometry(.95, 1.95), new T.MeshBasicMaterial({ map: canvasTex(128, 256, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#d8ffd8'); q.addColorStop(.5, '#3fc777'); q.addColorStop(1, '#0b4a30'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.strokeStyle = '#073321'; g.lineWidth = 9; g.beginPath(); g.moveTo(38, 0); g.lineTo(38, h); g.moveTo(90, 0); g.lineTo(90, h); for (let y = 20; y < h; y += 30) { g.moveTo(38, y); g.lineTo(90, y); } g.stroke(); }) })); inn.position.set(0, 1.08, .06); nc.add(inn); const ng = glow(2.6, 0x55ffa0, .35); ng.position.set(0, 1.4, .4); nc.add(ng);
  const exitTex = l => canvasTex(512, 208, g => {
    g.fillStyle = '#0d9b53'; g.fillRect(0, 0, 512, 208); g.strokeStyle = '#fff'; g.lineWidth = 10; g.strokeRect(12, 12, 488, 184);
    g.save(); if (!l) { g.translate(512, 0); g.scale(-1, 1); } g.fillStyle = '#fff'; g.beginPath(); g.moveTo(36, 104); g.lineTo(124, 40); g.lineTo(124, 80); g.lineTo(230, 80); g.lineTo(230, 128); g.lineTo(124, 128); g.lineTo(124, 168); g.fill();
    g.strokeStyle = '#fff'; g.lineWidth = 22; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.arc(352, 50, 9, 0, 7); g.stroke(); g.beginPath(); g.moveTo(360, 84); g.lineTo(376, 122); g.lineTo(352, 142); g.lineTo(334, 172); g.moveTo(376, 122); g.lineTo(404, 146); g.lineTo(436, 150); g.moveTo(362, 88); g.lineTo(326, 102); g.lineTo(306, 88); g.moveTo(362, 88); g.lineTo(400, 98); g.lineTo(416, 80); g.stroke(); g.restore();
  });
  const sg = W.sign = new T.Group(); put(C, sg, POS.sign, -.35, 2.28); sg.add(mesh(box(1.42, .62, .07), 0x0a5a33, 0, 0, 0, .02)); W.exitL = exitTex(true); W.exitR = exitTex(false);
  W.signFace = new T.Mesh(new T.PlaneGeometry(1.36, .56), new T.MeshBasicMaterial({ map: W.exitL })); W.signFace.position.z = .045; sg.add(W.signFace); [-.5, .5].forEach(x => sg.add(mesh(cyl(.012, .012, .9), 0x222222, x, .72, 0, 0)));
  W.signOK = true; W.signSpin = 0;

  // cuối đường: lồng vào ca
  const en = new T.Group(); put(C, en, 45); en.add(new T.Mesh(new T.PlaneGeometry(6, 4), new T.MeshBasicMaterial({ color: 0x0a0609 }))); en.children[0].position.y = 1.7;
  const eg = glow(5, 0xffb35a, .8); eg.position.set(-.4, 1.4, 1); eg.material.fog = false; en.add(eg);
  const vc = new T.Mesh(new T.PlaneGeometry(1.7, .46), new T.MeshBasicMaterial({ map: canvasTex(400, 108, g => { g.fillStyle = '#1c1420'; g.fillRect(0, 0, 400, 108); g.fillStyle = '#ffc21a'; g.font = '800 76px ' + font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('VÀO CA', 200, 60); }) })); vc.position.set(-.4, 2.35, .3); vc.material.fog = false; en.add(vc);

  // mèo
  const ct = W.cat = new T.Group(); const fur = 0xf08a32; ct.add(mesh(ball(.17), fur, 0, .16, 0)); const ch = new T.Group(); ch.position.set(0, .38, .08); ct.add(ch); ch.add(mesh(ball(.14), fur, 0, 0, 0)); [-1, 1].forEach(d => { ch.add(mesh(new T.ConeGeometry(.05, .1, 6), fur, d * .08, .13, 0, .01)); const e = new T.Mesh(ball(.026), new T.MeshBasicMaterial({ color: 0x9dff6b })); e.position.set(d * .05, .02, .125); ch.add(e); });
  const tl = mesh(cap(.03, .28), fur, .16, .2, -.1, .01); ct.add(tl); ct.scale.setScalar(1.25); A.add(ct); W.catHead = ch; W.catTail = tl; ct.visible = false;

  // bụi trong quầng đèn
  const dn = 150, dpn = new Float32Array(dn * 3); for (let i = 0; i < dn; i++) { dpn[i * 3] = Math.random() * 5 - 2.5; dpn[i * 3 + 1] = Math.random() * 3; dpn[i * 3 + 2] = Math.random() * 10; }
  const dG = new T.BufferGeometry(); dG.setAttribute('position', new T.BufferAttribute(dpn, 3)); W.dust = new T.Points(dG, new T.PointsMaterial({ color: 0xffdca8, size: .035, map: glowTex, transparent: true, opacity: .75, depthWrite: false, blending: T.AdditiveBlending })); W.dust.frustumCulled = false; scene.add(W.dust);

  W.update = (dt, cam, ps) => {
    W.t += dt; const t = W.t;
    // cửa gió có quán tính
    W.doors.forEach(d => {
      const was = d.open, w = d.want; d.v += ((w - d.open) * (w ? 26 : 34) - d.v * 7) * dt; d.open += d.v * dt;
      if (d.open < 0) { if (was > 0 && d.v < -.35) { W.onSlam && W.onSlam(d); } d.open = 0; d.v = Math.abs(d.v) * .12; if (d.v < .1) d.v = 0; } if (d.open > 1.06) d.open = 1.06;
      d.leaves[0].rotation.y = d.open * 1.6; d.leaves[1].rotation.y = -d.open * 1.6;
      const on = d.open > .1; d.lamp.material.color.setHex(on ? 0x4dff8a : 0xff3a22); d.lg.material.color.setHex(on ? 0x4dff8a : 0xff4422); d.lg.material.opacity = .55 + .3 * Math.sin(t * 5);
    });
    const a = W.doors[0].open > .04, b = W.doors[1].open > .04, near = ps < POS.d1 ? 0 : ps < POS.d2 ? 1 : 2;
    W.zones[0].visible = near === 0 || (near === 1 && a) || (near === 2 && a && b) || W.showAll;
    W.zones[1].visible = near === 1 || (near === 0 ? a || true : b || true); W.zones[2].visible = near === 2 || (near === 1 && b) || (near === 0 && a && b) || W.showAll;
    // đèn gần nhất
    const bs = W.bulbs.slice().sort((p, q) => Math.abs(p.s - ps - 2) - Math.abs(q.s - ps - 2));
    W.lights.forEach((l, i) => { const q = bs[i]; l.position.z = Z(q.s); l.intensity = clamp(1.5 - Math.abs(q.s - ps - 2) / 9, .15, 1.15) * (W.dim ?? 1) * (1 + Math.sin(t * 13 + q.k) * .02); });
    W.bulbs.forEach(q => { q.g.rotation.z = Math.sin(t * 1.2 + q.k) * .07 * W.wind; });
    if (W.numFlip) { const f = W.numFlip; f.t += dt; const k = f.t / .5; if (k > .5 && !f.done) { f.done = true; W.drawNum(f.n); W.onFlip && W.onFlip(f.n); } W.num.scale.y = k < .5 ? 1 - k * 2 : back((k - .5) * 1.4); if (k > 1.3) { W.num.scale.y = 1; W.numFlip = null; } }
    // bình thứ ba, nắp tủ, ống gió, biển
    const can = W.cans[2]; can.visible = W.canK > 0; can.scale.setScalar(Math.max(.01, back(W.canK))); if (W.canK > 0 && W.canK < 1) W.canK = Math.min(1, W.canK + dt * 2.5);
    W.lid.rotation.y = lerp(W.lid.rotation.y, -W.lidK * 1.9 - (W.lidK ? Math.sin(t * 2.2) * .1 : 0), ease(dt, W.lidK ? 20 : 16));
    if (Math.abs(W.ductWant - W.ductK) > .002 || Math.abs(W.ductV) > .01) { W.ductV += ((W.ductWant - W.ductK) * 90 - W.ductV * 8) * dt; W.ductK += W.ductV * dt; W.buildDuct(W.ductK); }
    const blow = W.wind * clamp(1 - W.ductK, 0, 1);
    W.strips.forEach((g, i) => { g.rotation.x = lerp(g.rotation.x, blow * 1.15, ease(dt, 5)); g.segs.forEach((q, k) => { q.rotation.x = Math.sin(t * 11 - k * 1.1 + i) * .32 * blow; }); });
    if (W.signSpin > 0) { const o = W.signSpin; W.signSpin = Math.max(0, W.signSpin - dt * 1.7); const k = 1 - W.signSpin; W.sign.scale.x = Math.abs(Math.cos(k * Math.PI * 3)); if (o > .5 && W.signSpin <= .5) { W.signOK = true; W.signFace.material.map = W.exitL; } if (!W.signSpin) W.sign.scale.x = 1; }
    W.sign.rotation.z = Math.sin(t * 1.4) * .018 * W.wind;
    if (ct.visible) { W.catTail.rotation.z = -.5 + Math.sin(t * 2.5) * .5; const p = new T.Vector3(); ct.getWorldPosition(p); ch.rotation.y = lerp(ch.rotation.y, clamp(Math.atan2(cam.x - p.x, cam.z - p.z) - ct.rotation.y, -1.2, 1.2), ease(dt, 6)); }
    const dv = 1 * W.wind + .02; for (let i = 0; i < dn; i++) { const k = i * 3; dpn[k + 2] -= dt * dv * (.3 + (i % 7) * .09); dpn[k + 1] += Math.sin(t + i) * dt * .06; if (dpn[k + 2] < 0) dpn[k + 2] += 10; }
    dG.attributes.position.needsUpdate = true; W.dust.position.z = cam.z - 9;
  };
  return W;
}
