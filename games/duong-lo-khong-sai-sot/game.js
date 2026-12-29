(() => {
  const $ = id => document.getElementById(id), GOAL = 8, touch = matchMedia('(pointer:coarse)').matches, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let sv = { found: {}, tut: 0, wins: 0, mute: false };
  try { Object.assign(sv, JSON.parse(localStorage.getItem('dl8') || '{}')); } catch (e) { }
  const save = () => { try { localStorage.setItem('dl8', JSON.stringify(sv)); } catch (e) { } };
  const buzz = v => { try { navigator.vibrate && navigator.vibrate(v); } catch (e) { } };

  // ---------- dựng cảnh ----------
  let R;
  try { R = new T.WebGLRenderer({ canvas: $('cv'), antialias: true, powerPreference: 'high-performance' }); }
  catch (e) { $('ui').innerHTML = '<div class="load"><b>Máy này chưa mở được hình 3D. Bạn thử trình duyệt khác nhé.</b></div>'; return; }
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene(); scene.background = new T.Color(0x0d070d); scene.fog = new T.FogExp2(0x0d070d, .062);
  const cam = new T.PerspectiveCamera(75, 1, .08, 60); cam.rotation.order = 'YXZ'; scene.add(cam);
  const hemi = new T.HemisphereLight(0x9a86b8, 0x5a3426, .34); scene.add(hemi);
  const lamp = new T.SpotLight(0xffe0ae, 1.9, 24, .46, .55, 1.0); lamp.castShadow = true; lamp.shadow.mapSize.set(touch ? 512 : 1024, touch ? 512 : 1024); lamp.shadow.camera.near = .4; lamp.shadow.camera.far = 16; lamp.shadow.bias = -.004; lamp.shadow.radius = 3;
  scene.add(lamp, lamp.target);
  let W, P, dpr = Math.min(devicePixelRatio || 1, touch ? 1.6 : 1.75), vw = 1, vh = 1;
  function size() {
    vw = innerWidth; vh = innerHeight; R.setPixelRatio(dpr); R.setSize(vw, vh, false); const a = vw / vh; cam.aspect = a; cam.userData.fov = a < .8 ? 80 : a < 1.2 ? 72 : 60; cam.fov = cam.userData.fov; cam.updateProjectionMatrix();
    const f = $('fx'); f.width = vw; f.height = vh;
  }
  addEventListener('resize', size); size();

  // ---------- nhân vật ----------
  function people() {
    const A = W.zones[0], C = W.zones[2];
    P = {
      binh: makePerson({ suit: 0x18b7b0, hair: 0x2b1a16, hel: 0xffc21a }),
      nam: makePerson({ suit: 0x4f9d3a, hair: 0x9a948e, beard: 0xd9d4cc, hel: 0xffffff, skin: 0xe0a07a }),
      ti: makePerson({ suit: 0xf2622a, hair: 0x120c10, hel: 0x2f8fe0 }),
      mai: makePerson({ suit: 0xf0b323, hair: 0x4a2416, hel: 0xffffff, pony: true, skin: 0xffc79f }),
      tu: makePerson({ suit: 0x3d6fd1, hair: 0x5b5350, beard: 0x5b5350, hel: 0xe8432c, skin: 0xd18f68 }),
      hai: makePerson({ suit: 0x7d3fa8, hair: 0xe8e4de, beard: 0xf2efe9, hel: 0xffffff, skin: 0xe8aa84 })
    };
    [P.binh, P.nam, P.ti].forEach(p => A.add(p.root)); [P.mai, P.tu].forEach(p => C.add(p.root)); scene.add(P.hai.root);
    // đồ riêng
    const b = P.binh; b.lighter = new T.Group(); b.lighter.add(mesh(box(.1, .17, .06), new T.MeshBasicMaterial({ color: 0xf01f3f }), 0, 0, 0, .012)); b.lighter.add(mesh(box(.1, .05, .06), 0xe6ebf2, 0, .11, 0, .012)); b.lighter.add(mesh(cyl(.02, .02, .07), 0x555555, .02, .15, 0, 0)); b.lighter.position.set(.12, .44, .25); b.lighter.scale.setScalar(1.5); b.body.add(b.lighter); b.glint = glow(.35, 0xffffff, .9); b.glint.position.set(.15, .56, .33); b.body.add(b.glint);
    const pk = mesh(box(.12, .02, .12), 0x1b9c8f, .12, .32, .225, .01); pk.scale.y = 5; b.body.add(pk);
    b.pack = new T.Group(); b.pack.add(mesh(box(.13, .18, .06), 0xffffff, 0, 0, 0, .012)); b.pack.add(mesh(box(.132, .08, .062), 0xe8432c, 0, .06, 0, 0)); b.pack.scale.setScalar(1.3); b.arms[1].hand.add(b.pack); b.cig = new T.Mesh(cyl(.016, .016, .17), new T.MeshBasicMaterial({ color: 0xffffff })); b.cig.rotation.set(1.3, 0, .35); b.cig.position.set(.05, -.13, .4); b.head.add(b.cig);
    b.sweat = [0, 1].map(i => { const s = mesh(ball(.035), new T.MeshBasicMaterial({ color: 0x8fdcff }), i ? .36 : -.36, .15, .15, 0); s.scale.y = 1.6; b.head.add(s); return s; });
    const m = P.mai; m.clip = new T.Group(); m.clip.add(mesh(box(.26, .34, .025), 0x9b5a2c, 0, 0, 0, .012)); const pg = new T.Mesh(box(.21, .27, .03), new T.MeshToonMaterial({ color: 0xffffff, gradientMap: ramp })); m.clip.add(pg); m.clip.position.set(0, .22, .33); m.clip.rotation.x = -.6; m.body.add(m.clip);
    m.phone = new T.Group(); m.phone.add(mesh(box(.15, .27, .025), 0x15101c, 0, 0, 0, .014)); const sc = new T.Mesh(box(.125, .23, .03), new T.MeshBasicMaterial({ color: 0x8fe0ff })); m.phone.add(sc); m.phone.add(glow(1.0, 0x59b8ff, .75)); m.phone.position.set(0, .34, .36); m.phone.rotation.x = -.5; m.body.add(m.phone);
    const t = P.ti; t.scarf = new T.Group(); t.body.add(t.scarf); t.scarf.position.set(.1, .56, .02); t.scarf.add(mesh(new T.TorusGeometry(.2, .065, 8, 18), 0xff3f8e, -.1, 0, 0, .014)); t.scarf.children[0].rotation.x = Math.PI / 2; t.scarf.segs = []; let par = t.scarf; for (let i = 0; i < 6; i++) { const g = new T.Group(); g.position.set(i ? .19 : .1, 0, 0); par.add(g); g.add(mesh(box(.21, .17, .03), i % 2 ? 0xffffff : 0xff3f8e, .1, 0, 0, .012)); t.scarf.segs.push(g); par = g; }
    const u = P.tu; u.hammer = new T.Group(); u.hammer.add(mesh(cyl(.02, .02, .44), 0xa8692f, 0, -.02, .16, .008)); u.hammer.children[0].rotation.x = Math.PI / 2; u.hammer.add(mesh(box(.12, .12, .24), 0x8c95a3, 0, -.02, .38, .014)); u.hammer.children[1].rotation.y = Math.PI / 2; u.arms[1].hand.add(u.hammer); u.fallen = u.hammer.clone(); u.fallen.position.set(-.6, .1, .3); u.fallen.rotation.y = 1; u.root.add(u.fallen);
    // nhịp quen của từng người
    b.extra = (dt) => { b.glint.visible = b.lighter.visible; b.glint.material.opacity = .4 + .6 * Math.max(0, Math.sin(b.t * 4)); b.sweat.forEach((s, i) => { s.visible = b.smoke; s.position.y = .2 - ((b.t * .6 + i * .5) % 1) * .3; }); if (!b.smoke && st.live) { b.itch = (b.itch ?? 3) - dt; if (b.itch < 0) { b.arms[0].rx = -2.7; b.arms[0].rz = .25; if (b.itch < -1.1) { b.itch = 4 + Math.random() * 3; b.arms[0].rx = 0; b.arms[0].rz = -.15; } } } if (b.smoke) { b.arms[1].rx = -1.5; b.arms[1].rz = .1; b.face(b.fixing ? 'smile' : 'o'); } };
    P.nam.arms[1].rx = -1.1; P.nam.extra = dt => { const n = P.nam; n.note = (n.note ?? 1) - dt; if (n.note < 0 && st.live) { const tune = [784, 880, 988, 784, 659, 784], i = n.ni = ((n.ni ?? -1) + 1) % tune.length; n.note = i === tune.length - 1 ? 2.2 : .3; Snd.whistle({ s: POS.nam, x: 1.1, wall: blocked(POS.nam) }, tune[i], .26); n.mood = 'o'; if (i % 2 === 0) floatUp(n.root, sign('♪', '#ffd45e'), .25 - Math.random() * .5, 1.7, .55, { vx: Math.random() * .6 - .3, vy: .5, life: 1.3 }); n.bump(.8); } if (n.note > .35) n.mood = ''; };
    t.extra = dt => { t.scarf.segs.forEach((g, i) => { g.rotation.y = Math.sin(t.t * 7 - i * .8) * .4 - .12; g.rotation.z = Math.sin(t.t * 5 - i * .6) * .22 - .08; }); };
    m.extra = dt => { m.nod = m.phone.visible ? .35 : Math.sin(m.t * .8) > .5 ? .35 : 0; m.arms[0].rx = -1.15; m.arms[0].rz = .35; m.arms[1].rx = m.phone.visible ? -1.35 : -1.1 + Math.sin(m.t * 6) * (m.nod ? .12 : 0); m.arms[1].rz = -.35; m.skin.emissive.setHex(m.phone.visible ? 0x14486e : 0); if (m.pony) m.pony.rotation.z = Math.sin(m.t * 2) * .2; };
    u.extra = dt => {
      const s = u.asleep; u.hammer.visible = !s; u.fallen.visible = !!s; if (s) { u.arms[1].rx = -.7; u.arms[0].rx = -.7; u.z = (u.z ?? 0) - dt; if (u.z < 0) { u.z = 1.5; floatUp(u.root, sign('Z', '#bfe3ff'), .3, 1.25, .2, { vx: .22, vy: .42, life: 1.9 }); if (st.live) Snd.snore({ s: POS.tu, x: 1.5, wall: blocked(POS.tu) }); } return; }
      u.hc = ((u.hc ?? 0) + dt / 1.25); const k = u.hc % 1; u.arms[1].fast = 30; u.arms[1].rx = k < .62 ? lerp(-1.1, -2.9, ease(k, 5)) : k < .72 ? -1.0 : -1.1; u.arms[1].rz = 0; u.arms[0].rx = -.9;
      if (k >= .7 && !u.hit) { u.hit = 1; if (st.live) { Snd.hammer({ s: POS.tu, x: 1.8, wall: blocked(POS.tu) }); const d = Math.abs(pl.s - POS.tu); if (d < 7) shake(.02 * (1 - d / 7)); } u.bump(-1.2); for (let i = 0; i < 6; i++) floatUp(u.root, glow(.13, 0xffc44d), 0, 1.02, .78, { vx: Math.random() * 2.4 - 1.2, vy: 1 + Math.random() * 1.6, vz: Math.random() - .8, g: 7, life: .45, pop: false }); } if (k < .3) u.hit = 0;
    };
    P.hai.root.visible = false;
  }
  const HOME = { binh: [POS.binh, -1.75, .45], nam: [POS.nam + .35, 1.12, -.25, .42], ti: [POS.ti, -1.72, .35], mai: [POS.mai, -1.7, .6], tu: [POS.tu, 1.45, .85], hai: [2.5, .15, 0] };
  const place = (k, s, x, r, y = 0) => { const o = P[k].root; o.position.set(x, y, Z(s)); o.rotation.y = r; };
  function normal() { // trả đường lò về cảnh bình thường
    Object.entries(HOME).forEach(([k, v]) => { place(k, ...v); const p = P[k]; Object.assign(p, { hatOn: 1, hatDrop: 1, lampOn: 1, asleep: false, sit: false, clap: false, cheer: false, walk: false, mood: '', look: 1, wave: 0, jump: 0, jv: 0, lefty: false }); p.face('smile'); p.helMat.color.setHex(p.o.hel); p.suit.color.setHex(p.o.suit); p.arms[0].rx = p.arms[1].rx = 0; p.arms[0].rz = -.15; p.arms[1].rz = .15; p.beard.visible = !!p.o.beard; });
    P.nam.arms[1].rx = -1.1;
    const b = P.binh; b.lighter.visible = b.pack.visible = b.cig.visible = b.smoke = b.fixing = false; P.mai.phone.visible = false; P.mai.clip.visible = true; P.ti.scarf.visible = false;
    W.canK = 1; W.lidK = 0; W.ductWant = 0; W.ductK = 0; W.ductV = 0; W.buildDuct(0); W.signOK = true; W.signSpin = 0; W.sign.scale.x = 1; W.signFace.material.map = W.exitL; W.cat.visible = false; W.wind = 1; W.dim = 1;
    W.doors.forEach(d => { d.hold = false; d.open = d.want = d.v = 0; }); P.hai.root.visible = false;
  }

  // ---------- 14 lỗi ----------
  // t: chỗ phải chỉ · lv: độ khó · on: tạo lỗi · fix: sửa ngay trước mắt · at: xảy ra khi đi qua s này
  const hop = k => { P[k].face('o'); P[k].hop(3.4); P[k].say('!', '#ffd12e'); setTimeout(() => P[k].face('smile'), 700); };
  const E = [
    { id: 'mu', t: 'binh', lv: 1, n: 'Quên mũ bảo hộ', w: 'Đá nhỏ rơi trúng đầu trần cũng đủ gây nguy hiểm.', on() { P.binh.hatOn = 0; }, fix() { hop('binh'); P.binh.hatOn = 1; P.binh.hatDrop = 0; } },
    { id: 'cua', t: 'cua', lv: 1, n: 'Hai cửa gió cùng mở', w: 'Gió bị tắt đường. Phải luôn có một cửa đóng.', d: 'Điều 22', on() { W.doors.forEach(d => { d.hold = true; d.open = d.want = 1; }); W.wind = .05; }, fix() { hop('ti'); W.doors.forEach(d => { d.hold = false; d.want = 0; }); W.wind = 1; } },
    { id: 'ngu', t: 'tu', lv: 1, n: 'Ngủ gật trong lò', w: 'Ngủ quên thì không thấy, không nghe được báo động.', on() { P.tu.asleep = P.tu.sit = true; P.tu.face('o'); }, fix() { P.tu.asleep = P.tu.sit = false; hop('tu'); } },
    { id: 'ong', t: 'ong', lv: 1, n: 'Ống gió gấp khúc', w: 'Gió sạch không tới được chỗ làm việc phía trong.', d: 'Điều 20', on() { W.ductWant = W.ductK = 1; W.buildDuct(1); }, fix() { W.ductWant = 0; Snd.swoosh(); } },
    { id: 'khan', t: 'ti', lv: 1, n: 'Khăn dài bay lòe xòe', w: 'Quần áo phải gọn, dễ bị cuốn hoặc kẹt khi qua cửa gió.', d: 'Điều 22', on() { P.ti.scarf.visible = true; }, fix() { hop('ti'); setTimeout(() => { P.ti.scarf.visible = false; poof(P.ti.root, 1.2); }, 420); } },
    { id: 'dt', t: 'mai', lv: 1, n: 'Mang điện thoại thường', w: 'Máy thường có thể tóe lửa, gặp khí mỏ là cháy.', d: 'Điều 47', on() { P.mai.phone.visible = true; P.mai.clip.visible = false; }, fix() { hop('mai'); setTimeout(() => { P.mai.phone.visible = false; P.mai.clip.visible = true; poof(P.mai.root, 1); }, 420); } },
    { id: 'sat', t: 'ti', also: ['cua'], lv: 2, n: 'Đứng trong vạch 3 m', w: 'Khi tàu qua cửa gió, phải đứng cách cửa từ 3 m.', d: 'Điều 22', on() { place('ti', POS.tiBad, -1.75, .3); }, fix() { hop('ti'); fovK = 0; slide = { k: 'ti', a: POS.tiBad, b: POS.ti, t: 0 }; } },
    { id: 'den', t: 'nam', lv: 2, n: 'Đèn mũ tắt', w: 'Không có đèn thì không thấy đường, người khác cũng không thấy mình.', on() { P.nam.lampOn = 0; }, fix() { hop('nam'); [250, 380, 520].forEach((ms, i) => setTimeout(() => { P.nam.lampOn = i === 1 ? 0 : 1; Snd.flick(); }, ms)); } },
    { id: 'lua', t: 'binh', lv: 2, n: 'Mang bật lửa vào lò', w: 'Một tia lửa gặp khí mỏ là đủ gây nổ.', d: 'Điều 47', on() { P.binh.lighter.visible = true; }, fix() { hop('binh'); setTimeout(() => { P.binh.lighter.visible = false; poof(P.binh.root, 1.1); }, 420); } },
    { id: 'binh', t: 'gia', lv: 2, n: 'Thiếu bình tự cứu', w: 'Có sự cố, một người sẽ không có không khí để thở.', on() { W.canK = 0; }, fix() { hop('binh'); setTimeout(() => { W.canK = .01; Snd.latch(); }, 350); } },
    { id: 'tu', t: 'tudien', lv: 2, n: 'Tủ điện hở nắp', w: 'Chạm phải là giật, tia lửa điện còn có thể gây nổ.', on() { W.lidK = 1; }, fix() { hop('mai'); setTimeout(() => { W.lidK = 0; Snd.slam({ s: POS.tudien, x: -2 }); shake(.05); }, 350); } },
    { id: 'bien', t: 'bien', lv: 2, n: 'Biển thoát chỉ ngược', w: 'Chạy theo mũi tên này sẽ đâm vào vách đá.', on() { W.signOK = false; W.signFace.material.map = W.exitR; }, fix() { W.signSpin = 1; Snd.swoosh(); } },
    { id: 'cuasau', t: 'cua', lv: 3, at: 22.6, n: 'Cửa gió bật mở sau lưng', w: 'Đi qua rồi vẫn phải để ý cửa đã đóng kín chưa.', d: 'Điều 22', on() { }, go() { W.doors.forEach(d => { d.hold = true; d.want = 1; }); W.wind = .05; Snd.creak({ s: POS.d2, x: 0 }); }, fix() { W.doors.forEach(d => { d.hold = false; d.want = 0; }); W.wind = 1; } },
    { id: 'thuoc', t: 'binh', lv: 3, at: 10.4, n: 'Lén lấy thuốc lá', w: 'Trong lò cấm tuyệt đối thuốc lá và mọi thứ sinh lửa.', d: 'Điều 47', on() { }, go() { const b = P.binh; b.smoke = true; b.pack.visible = b.cig.visible = true; Snd.click({ s: POS.binh, x: -1.75 }); }, fix() { const b = P.binh; b.fixing = true; hop('binh'); setTimeout(() => { b.smoke = b.pack.visible = b.cig.visible = false; b.arms[1].rx = 0; b.arms[1].rz = .15; poof(b.root, 1.1); b.face('smile'); }, 420); } }
  ];
  const BY = Object.fromEntries(E.map(e => [e.id, e]));
  // khác nhưng không sai
  const D = [
    { id: 'rau', t: 'nam', on() { P.nam.beard.visible = false; }, say: 'Bác Năm chỉ cạo râu thôi!' },
    { id: 'mau', t: 'mai', on() { P.mai.helMat.color.setHex(0xff5fa8); }, say: 'Chị Mai đội mũ mới, vẫn an toàn!' },
    { id: 'ao', t: 'binh', on() { P.binh.suit.color.setHex(0xd84a9b); }, say: 'Bình chỉ thay áo khác màu!' },
    { id: 'meo', t: 'meo', on() { W.cat.visible = true; W.cat.position.set(1.35, 2.33, Z(8.75)); }, at: 12.4, go() { Snd.meow({ s: 8.6, x: 1.1 }); }, say: 'Meo! Mèo đi dạo thôi mà!' }
  ];
  const OKSAY = { binh: 'Bình hôm nay đủ đồ rồi!', nam: 'Bác Năm vẫn ổn mà!', ti: 'Anh Tí đứng đúng chỗ mà!', mai: 'Chị Mai vẫn ổn mà!', tu: 'Bác Tư đang làm đúng mà!', gia: 'Đủ bốn bình mà!', tudien: 'Tủ điện kín mà!', ong: 'Ống gió căng mà!', bien: 'Biển chỉ đúng mà!', cua: 'Cửa gió ổn mà!', meo: 'Meo?' };

  // ---------- trạng thái ----------
  const pl = { s: 0, x: -.55, yaw: 0, pitch: 0, v: 0, step: 0, foot: 0, bob: 0 };
  const st = { mode: 'boot', live: false, n: 0, day: 0, cur: null, run: [], miss: 0, streakE: 0, streakN: 0, fired: false, t0: 0, tut: 0, best: 0, rep: 0 };
  let slide = null, shk = 0, fovK = 0, focus = null, showT = 0;
  const shake = v => { if (!calm) shk = Math.max(shk, v); };
  const poof = (g, y) => { Snd.pop(); for (let i = 0; i < 9; i++) floatUp(g, glow(.3, 0xfff0d0, .8), 0, y, .3, { vx: Math.random() * 2 - 1, vy: Math.random() * 1.6 - .4, vz: Math.random(), life: .5 }); };
  const blocked = s => W.doors.some(d => d.open < .25 && ((pl.s < d.s && s > d.s) || (pl.s > d.s && s < d.s)));

  // chỗ có thể chỉ
  const v3 = new T.Vector3();
  function targets() {
    const L = [], add = (t, s, x, y, r, ig) => L.push({ t, s, x, y, r, ig });
    for (const k of ['binh', 'nam', 'ti', 'mai', 'tu']) { const o = P[k].root.position, u = P[k].sit ? .3 : 0; add(k, -o.z, o.x, o.y + 1.2 - u * 1.4, .42); add(k, -o.z, o.x, o.y + .6 - u, .32); }
    if (P.ti.scarf.visible) add('ti', -P.ti.root.position.z, -1.1, 1, .4);
    add('gia', POS.rack, 2, 1.35, .72); add('tudien', POS.tudien, -2.05, 1.2, .6); add('bien', POS.sign, -.35, 2.28, .6);
    const kd = W.ductK; add('ong', POS.bend, 1.25 - kd * .3, 2.5 - kd * 1.1, .55); add('ong', POS.bend - 1.6, 1.25, 2.4 - kd * .3, .45); add('ong', POS.bend + 1.6, 1.25, 2.4 - kd * .3, .45); add('ong', 34.4, 1.25, 2.3, .5); add('ong', 24.5, 1.25, 2.5, .4);
    W.doors.forEach(d => { [-.7, 1.1].forEach(x => add('cua', d.s, x, 1.3, .75, d)); }); if (W.cat.visible) add('meo', 8.75, 1.35, 2.6, .34);
    if (P.hai.root.visible) { const o = P.hai.root.position; add('hai', -o.z, o.x, 1.1, .6); }
    return L;
  }
  function pick(px, py) {
    let best = null, bd = 1.12; const f = vh / 2 / Math.tan(cam.fov * Math.PI / 360);
    for (const q of targets()) {
      v3.set(q.x, q.y, Z(q.s)); const d = v3.distanceTo(cam.position); if (d > 12.5 || d < .5) continue;
      if (W.doors.some(w => w !== q.ig && w.open < .25 && ((pl.s < w.s && q.s > w.s) || (pl.s > w.s && q.s < w.s)))) continue;
      v3.project(cam); if (v3.z > 1) continue; const x = (v3.x + 1) / 2 * vw, y = (1 - v3.y) / 2 * vh, r = Math.max(30, q.r / d * f), k = Math.hypot(px - x, py - y) / r;
      if (k < bd) { bd = k; best = { ...q, sx: x, sy: y }; }
    } return best;
  }

  // ---------- điều khiển ----------
  const ptr = new Map(), keys = {}; let hold = null, mouse = { x: 0, y: 0, on: false }, lampN = { x: 0, y: 0 }, spin = 0;
  const cv = $('cv'), WALKZ = .75;
  cv.addEventListener('pointerdown', e => {
    if (st.mode !== 'walk' && st.mode !== 'tut') return; Snd.init(); try { cv.setPointerCapture(e.pointerId); } catch (_) { }
    const p = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, kind: 'look', moved: 0 };
    if (e.clientY > vh * WALKZ) p.kind = 'walk'; else { const c = pick(e.clientX, e.clientY); if (c && !hold) { p.kind = 'hold'; hold = { c, k: 0, id: e.pointerId, x: e.clientX, y: e.clientY, tick: 0 }; } }
    ptr.set(e.pointerId, p); spin = 0;
  });
  cv.addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse') mouse = { x: e.clientX, y: e.clientY, on: true };
    const p = ptr.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; p.moved = Math.hypot(p.x - p.x0, p.y - p.y0);
    if (p.kind === 'hold' && p.moved > (touch ? 22 : 16)) { p.kind = 'look'; dropHold(); }
    if (p.kind === 'look' || (p.kind === 'walk' && p.moved > 14)) { const k = 2.3 / Math.min(vw, 620) * (p.kind === 'walk' ? .7 : 1); pl.yaw += dx * k; if (p.kind === 'look') pl.pitch = clamp(pl.pitch + dy * k * .7, -.7, .6); spin = lerp(spin, dx * k * 60, .4); focus = null; }
  });
  const up = e => { const p = ptr.get(e.pointerId); if (!p) return; if (p.kind === 'hold') dropHold(); ptr.delete(e.pointerId); };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('blur', () => { ptr.clear(); dropHold(); for (const k in keys) keys[k] = 0; });
  addEventListener('keydown', e => { const k = e.key.toLowerCase(); if (k === 'escape' && st.mode === 'walk') return menu(); if ((k === 'enter' || k === ' ') && !e.repeat && document.activeElement === document.body) { const b = document.querySelector('#ui .go'); if (b) { e.preventDefault(); b.click(); return; } } keys[k] = 1; });
  addEventListener('keyup', e => { keys[e.key.toLowerCase()] = 0; });
  document.addEventListener('visibilitychange', () => { Snd.pause(document.hidden); });
  function dropHold() { hold = null; $('ring').classList.remove('on'); }

  // ---------- giao diện ----------
  const ui = $('ui'), show = h => { ui.innerHTML = h; }, clear = () => { ui.innerHTML = ''; };
  const bub = (t, bad, ms) => { const b = $('bub'); clearTimeout(bub.t); if (!t) { b.hidden = true; return; } b.hidden = true; void b.offsetWidth; b.className = bad ? 'bad' : ''; b.textContent = t; b.hidden = false; if (ms) bub.t = setTimeout(() => { b.hidden = true; }, ms); };
  const pips = () => { const h = $('pips'); if (h.children.length !== GOAL) h.innerHTML = '<i></i>'.repeat(GOAL); [...h.children].forEach((e, i) => e.classList.toggle('on', i < st.n)); };
  const on = (id, f) => { const b = $(id); b && b.addEventListener('click', () => { Snd.init(); Snd.ui(); f(); }); };
  let irisR = 0, irisT = 0, irisCb = null;
  const iris = (open, cb, x = 50, y = 50) => { $('iris').style.setProperty('--ix', x + '%'); $('iris').style.setProperty('--iy', y + '%'); irisT = open ? 80 : 0; irisCb = cb || null; };
  const ear = () => { const e = $('ear'); e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); };
  const conf = []; const confetti = n => { const c = ['#ffb21c', '#e8432c', '#18b7b0', '#fff6e2', '#ff5fa8', '#4fd66b']; for (let i = 0; i < n; i++) conf.push({ x: vw / 2 + (Math.random() - .5) * vw * .5, y: vh * .42, vx: (Math.random() - .5) * vw * 1.1, vy: -Math.random() * vh * .95 - 100, r: Math.random() * 6, w: 7 + Math.random() * 8, c: c[i % 6], t: 0 }); };

  // ---------- vòng chơi ----------
  function roll() {
    const first = st.n === 0 && st.day === 0, unseen = l => { const u = l.filter(e => !st.run.includes(e.id)); return u.length ? u : l; };
    const lv = st.n < 2 ? 1 : st.n < 4 ? 2 : 3; let r = Math.random(), type;
    if (first) type = 'e'; else if (st.streakN >= 2) type = 'e'; else if (st.streakE >= 3) type = r < .5 ? 'n' : 'd'; else type = r < .68 ? 'e' : r < .84 || st.n < 2 ? 'n' : 'd';
    if (type === 'e') {
      let l = E.filter(e => e.lv <= lv && (lv < 3 || e.lv > 1 || Math.random() < .4)); if (st.n === GOAL - 1) l = E.filter(e => e.lv >= 2); l = unseen(l); const fresh = l.filter(e => !sv.found[e.id]); if (fresh.length && Math.random() < .7) l = fresh;
      const e = l[Math.floor(Math.random() * l.length)]; st.run.push(e.id); st.streakE++; st.streakN = 0; return { type, e };
    }
    st.streakN++; st.streakE = 0; if (type === 'd') { let l = D.filter(d => !st.run.includes(d.id)); if (!l.length) l = D; const d = l[Math.floor(Math.random() * l.length)]; st.run.push(d.id); return { type, e: d }; } return { type, e: null };
  }
  function resetPl() { Object.assign(pl, { s: 0, yaw: 0, pitch: 0, v: 0 }); ptr.clear(); dropHold(); focus = null; slide = null; spin = 0; fovK = 0; }
  function startDay(old, force) {
    normal(); resetPl(); clear(); bub(''); st.fired = false; st.mode = 'intro'; st.live = true; W.showAll = false;
    st.cur = force ? (BY[force] ? { type: 'e', e: BY[force] } : { type: D.some(d => d.id === force) ? 'd' : 'n', e: D.find(d => d.id === force) || null }) : roll(); st.day++; if (st.cur.e) st.cur.e.on();
    W.drawNum(old); $('hud').hidden = false; $('feet').hidden = false; $('feet').classList.remove('faint', 'no');
    const d = $('day'); d.textContent = 'Ngày ' + (st.n + 1); d.classList.remove('on'); void d.offsetWidth; d.classList.add('on');
    focus = { t: 'board' }; setTimeout(() => iris(true), 700); setTimeout(() => { st.mode = 'walk'; }, 900); setTimeout(() => { if (old !== st.n) W.flipNum(st.n); pips(); }, 1350); setTimeout(() => { if (focus && focus.t === 'board') focus = { t: 'fwd' }; }, 2500);
    if (st.day <= 2) setTimeout(() => { if (st.mode === 'walk' && pl.s < 1) bub('Hôm nay có gì sai không?', 0, 2600); }, 2700);
  }
  function snap(c) {
    R.render(scene, cam); v3.set(c.x, c.y, Z(c.s)).project(cam); const k = R.domElement.width / vw, cx = (v3.x + 1) / 2 * vw * k, cy = (1 - v3.y) / 2 * vh * k, d = Math.hypot(c.x - cam.position.x, Z(c.s) - cam.position.z);
    const z = clamp((c.t === 'ong' ? 4.4 : 2.1) / d * (vh / 2 / Math.tan(cam.fov * Math.PI / 360)) * k, 60, Math.min(R.domElement.width, R.domElement.height)), q = document.createElement('canvas'); q.width = q.height = 200; const g = q.getContext('2d');
    g.filter = 'brightness(1.25)'; g.drawImage(R.domElement, clamp(cx - z / 2, 0, R.domElement.width - z), clamp(cy - z / 2, 0, R.domElement.height - z), z, z, 0, 0, 200, 200); return q.toDataURL('image/jpeg', .72);
  }
  const card = (e, img, bad, btn, cb) => { show(`<section class="card ${bad ? 'bad' : ''}"><img alt="" src="${img}"><h2>${e.n}</h2><p>${e.w}</p><button class="go" id="next" type="button">${btn}</button></section>`); on('next', cb); };
  function judge(c) {
    if (st.mode === 'tut') { if (c.t === 'hai' && st.tut === 0) { Snd.good(); buzz(40); P.hai.hop(3.6); P.hai.say('!', '#ffd12e'); confetti(24); st.tut = 1; tutNext(); } else { P[c.t] && (P[c.t].wave = 1.3, P[c.t].hop(2)); Snd.pop(); } return; }
    const { type, e } = st.cur, live = type === 'e' && (!e.at || st.fired), hit = live && (c.t === e.t || (e.also || []).includes(c.t)); ptr.clear(); st.mode = 'judge'; $('feet').classList.add('no');
    if (hit) {
      if ((e.also && c.t !== e.t) || e.id === 'ong') c = anchor(e); focus = { t: 'pt', c }; fovK = e.id === 'ong' ? 0 : 1; buzz([30, 40, 60]);
      setTimeout(() => { const img = snap(c); const fl = $('flash'); fl.classList.remove('on'); void fl.offsetWidth; fl.classList.add('on'); Snd.shutter(); shake(.05); if (!sv.found[e.id]) st.newest = e.id; sv.found[e.id] = img; save(); st.got++;
        setTimeout(() => { Snd.good(); confetti(46); e.fix(); }, 330);
        setTimeout(() => { st.n++; st.miss = 0; pips(); card(e, img, false, st.n >= GOAL ? 'Ra khỏi lò' : 'Ngày mai', () => leave(st.n - 1)); }, 1750);
      }, 480);
    } else {
      Snd.huh(); buzz(120); shake(.03); ['binh', 'nam', 'ti', 'mai', 'tu'].forEach(k => { if (!P[k].asleep) { P[k].mood = 'q'; P[k].say('?', '#fff'); } }); focus = { t: 'pt', c };
      bub(type === 'd' && c.t === e.t ? e.say : OKSAY[c.t] || 'Chỗ này ổn mà!', 0, 2100); st.false++; setTimeout(() => iris(false, () => startDay(st.n)), 2000);
    }
  }
  const anchor = e => { const l = targets().filter(q => q.t === e.t); return l[0]; };
  function leave(old) { clear(); Snd.swoosh(); iris(false, () => { if (st.n >= GOAL) ending(); else startDay(old); }); }
  function endOfPath() {
    const { type, e } = st.cur; st.mode = 'judge'; ptr.clear(); dropHold(); $('feet').classList.add('no');
    if (type !== 'e') { st.n++; st.miss = 0; pips(); Snd.good(); confetti(30); bub('Một ngày an toàn!', 0, 1300); setTimeout(() => leave(st.n - 1), 1100); return; }
    // bỏ lọt: đèn tắt, soi lại đúng chỗ
    const old = st.n; st.live = false; Snd.power(); buzz([200, 80, 200]); W.dim = .1; irisR = irisT = 0; $('iris').style.setProperty('--r', 0); bub('');
    setTimeout(() => {
      W.showAll = true; const c = anchor(e); W.doors.forEach(d => { if (e.t !== 'cua') { d.hold = true; d.open = d.want = 1; } }); pl.s = c.s - (e.t === 'ong' ? 4.2 : e.t === 'cua' ? 4.4 : e.t === 'bien' ? 2.7 : 2.5); if (e.t === 'cua') c.x = .2; if (e.id === 'thuoc') P.binh.root.rotation.y = .3;
      focus = { t: 'pt', c, hard: true }; aim(1); W.dim = 1; [0, 130, 300].forEach((ms, i) => setTimeout(() => { irisR = irisT = i === 1 ? 0 : 80; Snd.flick(); }, ms));
      setTimeout(() => { const img = snap(c); Snd.huh(); st.miss++; const why = { n: e.n, w: e.w }; bub('Bỏ lọt một lỗi!', 1, 2600); card(why, img, true, 'Làm lại từ 0', () => { st.n = 0; st.run = []; st.day = 1; st.streakE = 0; pips(); clear(); e.fix(); setTimeout(() => leave(old), 900); }); }, 900);
    }, 1250);
  }

  // ---------- ngày làm quen ----------
  const TUT = [
    { s: 2.6, say: 'Giữ tay vào tôi một giây xem nào!', look: 'hai' },
    { s: 7.0, at: 2.6, say: 'Bình luôn đội mũ. Giá đủ bốn bình tự cứu.', look: ['binh', 'gia'] },
    { s: 12.0, at: 6.4, say: 'Bác Năm sáng đèn mũ. Tí đứng ngoài vạch 3 m.', look: ['nam', 'ti'] },
    { s: 16.6, at: 10.6, say: 'Cửa này đóng rồi cửa kia mới mở.', look: 'cua' },
    { s: 25.6, at: 19.7, say: 'Tủ điện đóng kín. Chị Mai cầm bảng ghi.', look: ['tudien', 'mai'] },
    { s: 33.4, at: 26, say: 'Ống gió căng tròn. Bác Tư gõ búa đều tay.', look: ['ong', 'tu'] },
    { s: 39.5, at: 33.3, say: 'Mũi tên chỉ vào hốc thoát hiểm màu xanh.', look: 'bien' },
    { s: 41, at: 37.4, say: 'Nhớ kỹ nhé. Mai có gì sai, giữ tay vào đó!', look: null }];
  function tutorial() {
    normal(); resetPl(); clear(); st.mode = 'intro'; st.live = true; W.drawNum(0); st.n = 0; pips(); P.hai.root.visible = true; P.hai.goal = 0; place('hai', 2.6, .1, 0); st.tut = 0; $('hud').hidden = false; $('feet').hidden = false; $('feet').classList.add('no');
    const d = $('day'); d.textContent = 'Làm quen'; d.classList.remove('on'); void d.offsetWidth; d.classList.add('on'); setTimeout(() => iris(true), 700);
    setTimeout(() => { st.mode = 'tut'; bub(TUT[0].say); P.hai.wave = 1.5; P.hai.hop(2.5); Snd.pop(); show('<button class="go alt sm" id="skip" type="button" style="position:absolute;right:14px;bottom:calc(var(--sb) + 14px)">Bỏ qua</button>'); on('skip', tutEnd); }, 1000);
  }
  function tutNext() { $('feet').classList.remove('no'); bub('Giờ giữ ngón cái ở đôi ủng để đi.'); if (!touch) bub('Giữ chuột ở đôi ủng, hoặc phím W, để đi.'); P.hai.goal = TUT[1].s; }
  function tutTick(dt) {
    const h = P.hai, o = h.root.position, hs = -o.z; if (st.tut > 0) {
      if (hs - pl.s < 2.3) h.goal = Math.min(41.5, Math.max(h.goal || 0, pl.s + 4.4)); const g = Math.max(hs, h.goal || 0); h.walk = hs < g - .05 && (hs < pl.s + 5.5); if (h.walk) { o.z -= 2.9 * dt; h.root.rotation.y = lerp(h.root.rotation.y, Math.PI, ease(dt, 9)); if (!W.doors.every(d => Math.abs(hs + .9 - d.s) > .5 || d.open > .7 || hs > d.s)) o.z += 2.9 * dt; } else h.root.rotation.y = lerp(h.root.rotation.y, 0, ease(dt, 8));
      const t = TUT[st.tut]; if (t && pl.s >= t.at - .01) { bub(t.say); Snd.pop(); h.hop(2.2); h.goal = Math.max(h.goal || 0, t.s); const l = [].concat(t.look || []); l.forEach((k, i) => setTimeout(() => { if (st.mode !== 'tut' || k === null) return; const c = targets().find(q => q.t === k); if (c && !ptr.size | 1) focus = { t: 'pt', c, soft: true, till: st.time + 1.5 }; if (P[k]) P[k].wave = 1.5; }, i * 1500)); st.tut++; }
    }
    tags(['binh:Bình', 'nam:Bác Năm', 'ti:Anh Tí', 'mai:Chị Mai', 'tu:Bác Tư']);
  }
  function tags(l) { $('tags').innerHTML = l.map(q => { const [k, n] = q.split(':'), o = P[k].root.position; v3.set(o.x, o.y + 1.95, o.z); const d = v3.distanceTo(cam.position); if (d > 6.5 || d < 1 || blocked(-o.z)) return ''; v3.project(cam); return v3.z > 1 ? '' : `<b style="left:${(v3.x + 1) * 50}%;top:${(1 - v3.y) * 50}%">${n}</b>`; }).join(''); }
  function tutEnd() { sv.tut = 1; save(); $('tags').innerHTML = ''; bub(''); clear(); st.mode = 'judge'; iris(false, () => newRun()); }
  function newRun() { Object.assign(st, { n: 0, day: 0, run: [], miss: 0, streakE: 0, streakN: 0, t0: Date.now(), got: 0, false: 0, newest: null }); pips(); startDay(0); }

  // ---------- màn đầu, sổ, tạm dừng, kết thúc ----------
  const row = back => { [['ti', 4.1, -1.2, .2], ['binh', 3.5, -.6, .1], ['hai', 4.3, .02, 0], ['mai', 3.5, .62, -.1], ['tu', 4.1, 1.22, -.2], ['nam', 4.9, -.62, .05]].forEach(([k, s, x, r]) => { P[k].root.parent !== scene && back && scene.add(P[k].root); place(k, s + .6, x, r, k === 'nam' ? .0 : 0); P[k].root.visible = true; }); };
  function home() { const A = W.zones[0], C = W.zones[2];['binh', 'nam', 'ti'].forEach(k => A.add(P[k].root));['mai', 'tu'].forEach(k => C.add(P[k].root)); }
  function title() {
    normal(); resetPl(); row(true); P.nam.root.position.y = .0; st.mode = 'title'; st.live = false; $('hud').hidden = true; $('feet').hidden = true; bub(''); $('tags').innerHTML = ''; W.drawNum(GOAL); pl.s = .2; irisR = 0; iris(true);
    const n = Object.keys(sv.found).length; show(`<div class="title"><h1>Đường lò<br>không sai sót</h1><div class="row"><button class="go" id="play" type="button">Vào ca</button><button class="go alt" id="book" type="button">Sổ lỗi ${n}/14</button></div></div>`);
    on('play', () => { clear(); Snd.latch(); iris(false, () => { home(); sv.tut ? newRun() : tutorial(); }); }); on('book', () => book(title));
  }
  function book(bk) {
    show(`<div class="dim book"><h2>Sổ lỗi ${Object.keys(sv.found).length}/14</h2><div class="grid">${E.map((e, i) => { const f = sv.found[e.id]; return `<div class="ph ${f ? '' : 'no'}" style="--a:${[-3, 2, -1.5, 3][i % 4]}deg">${f ? `<img alt="" src="${f}">` : '<u>?</u>'}${f ? e.n + `<small>${e.d || 'Căn cứ: chờ Phòng An toàn xác nhận'}</small>` : 'Chưa gặp'}</div>`; }).join('')}</div><button class="go sm" id="bk" type="button">Đóng sổ</button></div>`); on('bk', bk);
  }
  function menu() {
    if (st.mode !== 'walk' && st.mode !== 'tut') return; const was = st.mode; st.mode = 'pause'; ptr.clear(); dropHold(); $('hud').hidden = true;
    const back = () => { clear(); st.mode = was; $('hud').hidden = false; if (was === 'tut') { show('<button class="go alt sm" id="skip" type="button" style="position:absolute;right:14px;bottom:calc(var(--sb) + 14px)">Bỏ qua</button>'); on('skip', tutEnd); } };
    const dr = () => { show(`<div class="dim"><button class="go" id="re" type="button">Chơi tiếp</button><button class="go alt sm" id="bo" type="button">Sổ lỗi</button><button class="go alt sm" id="mu" type="button">${sv.mute ? 'Bật' : 'Tắt'} âm thanh</button><button class="go alt sm" id="tu" type="button">Đi làm quen lại</button><button class="go alt sm" id="qu" type="button">Về màn đầu</button></div>`); on('re', back); on('bo', () => book(dr)); on('mu', () => { sv.mute = !sv.mute; Snd.mute(sv.mute); save(); dr(); }); on('tu', () => { clear(); iris(false, tutorial); }); on('qu', () => { clear(); iris(false, title); }); }; dr();
  }
  on('bmenu', menu);
  function ending() {
    normal(); resetPl(); row(true); st.mode = 'end'; st.live = false; W.drawNum(GOAL - 1); $('hud').hidden = true; $('feet').hidden = true; bub(''); pl.s = .2; sv.wins++; save(); iris(true); focus = { t: 'board' };
    const all = ['binh', 'nam', 'ti', 'mai', 'tu', 'hai']; setTimeout(() => W.flipNum(GOAL), 900);
    setTimeout(() => { focus = { t: 'fwd' }; Snd.tune(); all.forEach((k, i) => { P[k].clap = true; setTimeout(() => P[k].hop(3 + Math.random()), i * 120); }); confetti(150); Snd.clap(); }, 1700);
    const jump = setInterval(() => { if (st.mode !== 'end') return clearInterval(jump); const k = all[Math.floor(Math.random() * 6)]; P[k].hop(2.8); P[k].cheer = !P[k].cheer; }, 420);
    setTimeout(() => { Snd.clap(); confetti(90); }, 3300);
    setTimeout(() => { const n = Object.keys(sv.found).length, m = Math.max(1, Math.round((Date.now() - st.t0) / 60000)); show(`<section class="cert"><h2>8 ngày an toàn!</h2><p>“Hôm nay cậu gác cho bọn tôi nhé.”<br>${m} phút, bắt ${st.got} lỗi, sổ có ${n}/14.</p><div class="row"><button class="go sm" id="ag" type="button">Chơi lại</button><button class="go alt sm" id="bo" type="button">Sổ lỗi</button></div></section>`); const re = ui.innerHTML; const bind = () => { on('ag', () => { clear(); iris(false, () => { home(); newRun(); }); }); on('bo', () => book(() => { show(re); bind(); })); }; bind(); }, 4600);
  }

  // ---------- mỗi khung hình ----------
  function aim(k) { // quay đầu về chỗ cần xem
    if (!focus) return; let ty = 0, tp = 0;
    if (focus.t === 'pt') { const c = focus.c; ty = Math.atan2(cam.position.x - c.x, cam.position.z - Z(c.s)); tp = Math.atan2(c.y - cam.position.y, Math.hypot(c.x - pl.x, Z(c.s) + pl.s)); if (focus.hard) ty = Math.atan2(pl.x - c.x, c.s - pl.s); if (st.mode === 'judge' && ui.firstChild) tp -= .16; }
    else if (focus.t === 'board') { ty = Math.atan2(pl.x + 1.75, POS.board - pl.s) * .8; tp = 0; } if (focus.soft && (st.time > focus.till || focus.c.s < pl.s + 1.3)) { focus = { t: 'fwd' }; return; }
    let d = ty - pl.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); pl.yaw += d * k; pl.pitch += (tp - pl.pitch) * k; if (focus.t === 'fwd' && Math.abs(d) < .02) focus = null;
  }
  const lampP = new T.Vector3(); let last = 0, slow = 0, frames = 0, dripT = 3, tickT = 0;
  function frame(now) {
    requestAnimationFrame(frame); step(Math.min(.05, (now - last) / 1000 || .016)); last = now;
  }
  function step(dt, noDraw) {
    st.time = (st.time || 0) + dt; const playing = st.mode === 'walk' || st.mode === 'tut';
    if (st.mode === 'pause') { if (!noDraw) R.render(scene, cam); return; }
    if (focus && focus.t === 'board' && st.mode !== 'end' && pl.s > .9) focus = { t: 'fwd' };
    // đi
    let w = 0; if (playing) { for (const p of ptr.values()) if (p.kind === 'walk') w = 1; if (keys.w || keys.arrowup || keys[' ']) w = 1; if (keys.a || keys.arrowleft) { pl.yaw += 2 * dt; focus = null; } if (keys.d || keys.arrowright) { pl.yaw -= 2 * dt; focus = null; } if (keys.s || keys.arrowdown) { w = -1; } if (st.mode === 'tut' && st.tut === 0) w = 0; }
    pl.yaw = Math.atan2(Math.sin(pl.yaw), Math.cos(pl.yaw)); const fw = Math.cos(pl.yaw) > -.15 ? 1 : -1; let look = false; for (const p of ptr.values()) if (p.kind !== 'walk') look = true;
    pl.v = lerp(pl.v, w * fw * 2.75, ease(dt, w ? 7 : 11)); if (Math.abs(pl.v) < .02) pl.v = 0; let ns = pl.s + pl.v * dt;
    if (w && !look && !focus && w > 0) { const g = fw > 0 ? 0 : (pl.yaw > 0 ? Math.PI : -Math.PI); pl.yaw += (g - pl.yaw) * ease(dt, .9); pl.pitch *= 1 - ease(dt, .8); } if (!look && playing && Math.abs(spin) > .02) { pl.yaw += spin * dt * .5; spin *= 1 - ease(dt, 6); }
    // cửa gió: chỉ mở khi cửa kia đã đóng
    if (playing) W.doors.forEach((d, i) => { if (d.hold) return; const o = W.doors[1 - i], hai = st.mode === 'tut' && st.tut > 0 ? -P.hai.root.position.z : -9; const near = Math.abs(pl.s - d.s) < 2.7 && (pl.v > .1 ? pl.s < d.s + .9 : pl.v < -.1 ? pl.s > d.s - .9 : d.want || Math.abs(pl.s - d.s) < 1.1) || Math.abs(hai - d.s) < 1.5; const can = o.open < .12 && !o.want; const nw = near && (d.want || can) ? 1 : 0; if (nw && !d.want) { Snd.latch({ s: d.s, x: 0 }); Snd.creak({ s: d.s, x: 0 }); if (i === 0) { P.ti.wave = 1.6; P.ti.bump(1.5); } } d.want = nw; });
    if (playing) { W.doors.forEach(d => { if (d.open < .7) { if (pl.s < d.s && ns > d.s - .85) { ns = Math.max(pl.s, d.s - .85); if (pl.s > d.s - .85) ns = pl.s; } if (pl.s > d.s && ns < d.s + .85) { ns = Math.min(pl.s, d.s + .85); } } }); if (st.mode === 'tut' && P.hai.root.visible) ns = Math.min(ns, Math.max(pl.s, -P.hai.root.position.z - 1.7)); ns = clamp(ns, 0, 42); }
    const mv = Math.abs(ns - pl.s); if (playing || mv) pl.s = playing ? ns : pl.s; if (playing) { pl.step += mv; if (pl.step > .78) { pl.step = 0; pl.foot ^= 1; Snd.step(pl.foot); if (st.mode === 'walk' || 1) floatStep(); } pl.bob = lerp(pl.bob, mv > .002 ? 1 : 0, ease(dt, 8)); }
    $('feet').classList.toggle('faint', w !== 0 || pl.s > 8);
    const e = st.cur && st.cur.e; if (st.mode === 'walk' && e && e.at && !st.fired && pl.s > e.at) { st.fired = true; e.go(); setTimeout(ear, 120); buzz(30); }
    if (st.mode === 'walk' && pl.s >= 41.6) endOfPath(); if (st.mode === 'tut') { tutTick(dt); if (pl.s >= 40 || (st.tut >= TUT.length && pl.s >= 39.4)) tutEnd(); }
    // giữ tay để chỉ
    if (hold && playing) { hold.k += dt / .85; const c = hold.c; $('ring').style.left = hold.x + 'px'; $('ring').style.top = hold.y + 'px'; if (hold.k > .1) $('ring').classList.add('on'); $('arc').style.strokeDasharray = clamp(hold.k * 100, 0, 100) + ' 100'; if (Math.floor(hold.k * 7) > hold.tick) { hold.tick = Math.floor(hold.k * 7); Snd.tick(hold.k); buzz(8); } if (hold.k >= 1) { dropHold(); judge(c); } }
    if (slide) { slide.t = Math.min(1, slide.t + dt * 1.3); P[slide.k].walk = slide.t < 1; P[slide.k].root.position.z = Z(lerp(slide.a, slide.b, slide.t)); if (focus && focus.t === 'pt' && focus.c.t === slide.k) focus.c.s = lerp(slide.a, slide.b, slide.t); if (slide.t === 1) slide = null; }
    // camera
    const bt = pl.step / .78 * Math.PI + (pl.foot ? Math.PI : 0), bb = calm ? 0 : pl.bob; if (st.mode === 'title') { pl.yaw = Math.sin(st.time * .35) * .07; pl.pitch = -.02; } aim(ease(dt, focus && focus.soft ? 3 : 6));
    shk *= 1 - ease(dt, 7); cam.position.set(pl.x + (st.mode === 'title' || st.mode === 'end' ? .6 : 0) + Math.sin(bt) * .035 * bb, 1.5 + Math.abs(Math.sin(bt)) * .055 * bb, Z(pl.s)); cam.rotation.set(pl.pitch + (Math.random() - .5) * shk, pl.yaw + (Math.random() - .5) * shk, Math.sin(bt) * .008 * bb + (Math.random() - .5) * shk * .6);
    if (st.mode !== 'judge') fovK = 0; const fv = lerp(cam.fov, cam.userData.fov * (fovK ? .72 : 1), ease(dt, 7)); if (Math.abs(fv - cam.fov) > .01) { cam.fov = fv; cam.updateProjectionMatrix(); } cam.updateMatrixWorld();
    // đèn mũ đi theo tay
    let lx = 0, ly = 0; if (st.mode === 'title') { lx = Math.sin(st.time * .8) * .6; ly = Math.sin(st.time * .5) * .15; } else if (!touch && mouse.on && playing) { lx = mouse.x / vw * 2 - 1; ly = 1 - mouse.y / vh * 2; } for (const p of ptr.values()) if (p.kind !== 'walk') { lx = p.x / vw * 2 - 1; ly = 1 - p.y / vh * 2; }
    lampN.x = lerp(lampN.x, lx, ease(dt, 9)); lampN.y = lerp(lampN.y, ly * .85, ease(dt, 9)); lamp.position.copy(cam.position); lamp.position.y += .34; lampP.set(lampN.x, lampN.y, .5).unproject(cam).sub(cam.position).normalize().multiplyScalar(8).add(cam.position); lamp.target.position.copy(lampP); lamp.intensity = (st.mode === 'judge' ? 1.35 : 1.9) * (W.dim < .5 ? .15 : 1) * (1 + Math.sin(st.time * 31) * .012);
    Snd.listener.s = pl.s; Snd.listener.x = pl.x; Snd.listener.yaw = pl.yaw; Snd.wind(st.live ? .05 * W.wind + (pl.s > 20 ? .07 * (1 - clamp(W.ductK, 0, 1)) * W.wind : 0) : 0);
    dripT -= dt; if (dripT < 0) { dripT = 2 + Math.random() * 6; if (st.live) Snd.drip(); }
    // tủ điện hở thì tóe lửa
    if (W.lidK && (tickT -= dt) < 0) { tickT = .7 + Math.random() * 1.5; if (st.live) Snd.zap({ s: POS.tudien, x: -2, wall: blocked(POS.tudien) }); for (let i = 0; i < 7; i++) floatUp(W.box, glow(.14, 0x9fdcff), (Math.random() - .5) * .5, 1.2, .3, { vx: Math.random() * 2 - 1, vy: Math.random() * 1.5, vz: Math.random() * 1.5, g: 6, life: .4, pop: false }); }
    // sau hai lần bỏ lọt, chỗ sai lóe nhẹ
    if (st.miss >= 2 && st.mode === 'walk' && st.cur.type === 'e' && (!e.at || st.fired) && (showT -= dt) < 0) { showT = 2.2; const c = anchor(e); floatUp(scene, glow(1.5, 0xffe9a0, .8), c.x, c.y, Z(c.s) + .4, { vy: 0, life: .8 }); }
    for (const k in P) if (P[k].root.visible) { const p = P[k]; p.update(dt, cam.position); if (playing && (k === 'ti' || k === 'mai' || k === 'binh') && !p.walk) { const o = p.root, d = o.position.distanceTo(cam.position); if (d < 6 || p.smoke) { let a = Math.atan2(cam.position.x - o.position.x, cam.position.z - o.position.z) - o.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); if (Math.abs(a) > .5) o.rotation.y += a * ease(dt, 3.5); } } if (st.mode === 'walk' && !p.asleep && !p.smoke) { const d = Math.abs(-p.root.position.z - pl.s); if (d < 4 && !p.hi) { p.hi = 1; if (k !== 'tu') p.wave = 1.4; } if (d > 9) p.hi = 0; } }
    updateFloaters(dt); W.update(dt, cam.position, pl.s);
    // màn tròn chuyển cảnh
    if (irisR !== irisT) { irisR = irisT > irisR ? Math.min(irisT, irisR + dt * (25 + irisR * 3.2)) : Math.max(irisT, irisR - dt * (30 + irisR * 3.2)); $('iris').style.setProperty('--r', irisR); $('iris').style.visibility = irisR >= 80 ? 'hidden' : 'visible'; if (irisR === irisT && irisCb) { const f = irisCb; irisCb = null; f(); } } else $('iris').style.visibility = irisR >= 80 ? 'hidden' : 'visible';
    if (conf.length || step.fx) { const g = $('fx').getContext('2d'); g.clearRect(0, 0, vw, vh); step.fx = conf.length; for (let i = conf.length - 1; i >= 0; i--) { const c = conf[i]; c.t += dt; c.vy += vh * 1.5 * dt; c.vx *= 1 - dt * 1.2; c.vy = Math.min(c.vy, vh * .45); c.x += c.vx * dt; c.y += c.vy * dt; c.r += dt * 7; if (c.y > vh + 20) { conf.splice(i, 1); continue; } g.save(); g.translate(c.x, c.y); g.rotate(c.r); g.scale(1, Math.sin(c.r * 1.7)); g.fillStyle = c.c; g.fillRect(-c.w / 2, -c.w / 3, c.w, c.w * .66); g.restore(); } }
    if (!noDraw) { R.render(scene, cam); frames++; slow = lerp(slow, dt, .05); if (frames > 90 && slow > .03) { frames = 0; slow = .016; if (dpr > 1) { dpr = Math.max(1, dpr - .35); size(); } else if (lamp.castShadow) lamp.castShadow = false; else if (dpr > .7) { dpr = .7; size(); } } }
  }
  function floatStep() { if (pl.v) for (let i = 0; i < 3; i++) floatUp(scene, glow(.22, 0xb89a86, .35), pl.x + (pl.foot ? .16 : -.16), .06, Z(pl.s + .5), { vx: Math.random() * .6 - .3, vy: .25, life: .5 }); }

  const boot = async () => {
    try { await Promise.race([Promise.all(['800 60px "Baloo 2"', '700 20px "Baloo 2"'].map(f => document.fonts.load(f, 'ĐƯỜNG LÒ ♪'))), new Promise(r => setTimeout(r, 2500))]); } catch (e) { }
    W = makeWorld(scene); people(); W.onSlam = d => { Snd.slam({ s: d.s, x: 0, wall: false }); const k = Math.abs(d.s - pl.s); if (k < 6 && st.live) shake(.06 * (1 - k / 6)); }; W.onFlip = () => { Snd.flip(); shake(.012); };
    Snd.mute(sv.mute); normal(); title(); requestAnimationFrame(frame);
  };
  window.GAME = { st, pl, E, D, sv, step, startDay, targets, judge, ending, home, cam, get W() { return W; }, get P() { return P; }, R };
  boot();
})();
