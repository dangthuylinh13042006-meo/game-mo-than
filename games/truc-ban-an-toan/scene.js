// Cảnh trong 4 camera, tranh nhỏ, sơ đồ thoát hiểm và màn đếm đèn mũ. Mỗi camera vẽ trên khung 320 x 180.
const fmt = (n, d = 1) => n.toFixed(d).replace('.', ',');
const quad = (c, x, y, w, h, a, b) => { c.fillStyle = b; c.fillRect(x, y, w, h); c.fillStyle = a; c.fillRect(x, y, w, h * .7); };
const archPath = b => b ? 'M46,184 L64,112 Q34,70 92,44 Q132,66 168,20 Q250,22 236,86 Q230,112 262,126 L270,184' : 'M54,184 L54,108 Q54,14 160,14 Q266,14 266,108 L266,184';

function camFit(c, w, h) { const s = Math.max(w / 430, h / 180); c.translate((w - 320 * s) / 2, (h - 180 * s) / 2); c.scale(s, s); }
// s: trạng thái camera; o.at = nhân vật đang đứng đo; o.lost = chấm đèn của người còn kẹt
function drawCam(c, k, w, h, t, s = {}, o = {}) {
  c.save(); camFit(c, w, h); SC[k](c, t, s, o);
  if (s.dim) { c.fillStyle = `rgba(14,8,28,${s.dim})`; c.fillRect(-60, -60, 440, 300); }
  if (s.gasA) for (let i = 0; i < 16; i++) ell(c, 14 + i * 20 + Math.sin(t * 1.6 + i) * 9, 36 + rnd(i) * 40 * s.gasA + Math.cos(t * 1.3 + i) * 6, 12 + 6 * s.gasA, 10, `rgba(255,206,46,${.45 * s.gasA})`);
  if (s.smoke) for (let i = 0; i < 18; i++) { const f = (t * .12 + rnd(i)) % 1; ell(c, 150 + (rnd(i + 5) - .5) * 260 * (1 + s.smoke) * .7, 150 - f * 140, 24 + f * 22, 18 + f * 14, `rgba(190,180,205,${.4 * s.smoke * Math.sin(f * Math.PI)})`); }
  if (o.lost) { const [x, y] = o.lost, g = c.createRadialGradient(x, y, 2, x, y, 60); const p = .55 + Math.sin(t * 5) * .35; g.addColorStop(0, `rgba(255,246,190,${p})`); g.addColorStop(1, 'rgba(255,246,190,0)'); drawChar(c, x, y + 46, .36, { k: 'w3', t, up: 1, shock: 1 }); c.fillStyle = 'rgba(10,8,24,.62)'; c.fillRect(x - 40, y - 30, 80, 90); c.fillStyle = g; c.fillRect(x - 60, y - 60, 120, 120); ell(c, x + 8, y + 2, 4, 4, '#fffbd6'); }
  if (s.noise) { for (let i = 0; i < 90; i++) { const q = rnd(i + Math.floor(t * 18) * 7); c.fillStyle = q > .5 ? 'rgba(230,240,255,.5)' : 'rgba(20,24,50,.6)'; c.fillRect(q * 320, rnd(i * 3 + Math.floor(t * 18)) * 180, 14 + q * 46, 3); } c.fillStyle = 'rgba(20,28,60,.45)'; c.fillRect(-60, -60, 440, 300); }
  c.restore();
}
const measurer = (c, x, y, z, t, k, d = 1) => drawChar(c, x, y, z, { k, t, hold: 'gas', dir: d });

const SC = {
  den(c, t, s, o) {
    c.fillStyle = '#2b6277'; c.fillRect(-60, -60, 440, 300); c.fillStyle = '#35768d'; c.fillRect(-60, 26, 440, 70);
    for (let i = 0; i < 12; i++) { const x = 22 + (i % 6) * 40, y = 30 + Math.floor(i / 6) * 38; quad(c, x - 15, y + 25, 34, 5, '#c4854f', '#8c5634'); c.save(); c.translate(x, y); two(c, 'M-13,24 C-15,2 15,2 13,24Z', ['#ffce2e', '#ff6f52', '#f4f7fb', '#5ecbf4'][i % 4], ['#e59a1a', '#cb4438', '#b9c9dd', '#3a8fc4'][i % 4], 5); ell(c, 5, 17, 3.5, 3.5, '#fffbd6'); c.restore(); }
    two2(c, 262, 30, 46, 124, '#93a5c4', '#5f7194'); rr(c, 270, 42, 30, 40, 4, '#1f3a5c'); for (let i = 0; i < 6; i++) ell(c, 278 + (i % 2) * 14, 50 + Math.floor(i / 2) * 12, 4, 4, Math.sin(t * 2 + i) > -.4 ? '#5dff9b' : '#2c8f69');
    c.fillStyle = '#c4854f'; c.fillRect(-60, 154, 440, 90); c.fillStyle = '#8c5634'; c.fillRect(-60, 154, 440, 5);
    const x = 130 + Math.sin(t * .32) * 90; drawChar(c, x, 172, .56, { k: 'hai', t, mv: .55, dir: Math.cos(t * .32) > 0 ? 1 : -1 });
  },
  guong(c, t, s, o) {
    c.fillStyle = '#2a2450'; c.fillRect(-60, -60, 440, 300);
    poly(c, [[-60, 20], [30, -30], [60, 60], [20, 130], [-60, 150]], '#3b3269'); poly(c, [[290, -20], [380, 10], [380, 140], [300, 120], [270, 50]], '#3b3269');
    const inner = P('M66,184 L66,108 Q66,26 160,26 Q254,26 254,108 L254,184Z'); c.save(); c.clip(inner);
    c.fillStyle = '#4b3f7e'; c.fillRect(0, 0, 320, 200);
    // gương than
    c.fillStyle = s.sweat ? '#22294f' : '#25213f'; c.fill(P('M98,150 L98,104 Q98,52 160,52 Q222,52 222,104 L222,150Z'));
    [[116, 92, 20], [146, 76, 24], [182, 84, 22], [130, 122, 26], [168, 116, 30], [202, 120, 18]].forEach(([x, y, z], i) => poly(c, [[x, y], [x + z * .5, y - z * .7], [x + z, y - 2], [x + z * .6, y + z * .55]], i % 2 ? '#3f386a' : '#363060'));
    poly(c, [[98, 150], [222, 150], [270, 190], [50, 190]], '#6b4a3e'); poly(c, [[98, 150], [222, 150], [226, 155], [94, 155]], '#8a6350');
    c.strokeStyle = '#9db4cc'; c.lineWidth = 3; c.beginPath(); c.moveTo(142, 150); c.lineTo(112, 186); c.moveTo(178, 150); c.lineTo(208, 186); c.stroke();
    if (s.sweat) for (let i = 0; i < 18; i++) { const f = (t * (.12 + rnd(i) * .1) + rnd(i + 9)) % 1, x = 106 + rnd(i * 5) * 108; drop(c, x, 66 + f * 78, 3.6 + rnd(i) * 2.6, '#7fe0ff'); }
    if (s.crumb) { for (let i = 0; i < 7; i++) { const f = (t * .55 + i / 7) % 1; poly(c, [[112 + i * 15, 90 + f * f * 62], [121 + i * 15, 86 + f * f * 62], [125 + i * 15, 95 + f * f * 62], [115 + i * 15, 99 + f * f * 62]], '#6a5f9e'); } for (let i = 0; i < 7; i++) ell(c, 108 + i * 17, 153 - rnd(i) * 3, 11, 7, i % 2 ? '#3f386a' : '#554a86'); }
    if (s.mud) { ell(c, 160, 170, 78, 14, '#7a4e2c'); ell(c, 154, 168, 62, 9, '#b07a45'); for (let i = 0; i < 3; i++) { const f = (t * .5 + i / 3) % 1; c.strokeStyle = `rgba(232,190,140,${1 - f})`; c.lineWidth = 2; c.beginPath(); c.ellipse(130 + i * 30, 168, 6 + f * 18, 2 + f * 5, 0, 0, 7); c.stroke(); } c.strokeStyle = '#b07a45'; c.lineWidth = 9; c.beginPath(); c.moveTo(196, 118); c.quadraticCurveTo(206 + Math.sin(t * 6), 142, 198, 166); c.stroke(); }
    if (s.jet) for (let i = 0; i < 4; i++) { c.strokeStyle = i % 2 ? '#b07a45' : '#8fd9ff'; c.lineWidth = 15 + Math.sin(t * 22 + i) * 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(124 + i * 24, 86 + (i % 2) * 20); c.quadraticCurveTo(110 + i * 34, 90, 70 + i * 60, 196); c.stroke(); }
    c.restore();
    // vì chống
    c.lineJoin = 'round'; const a = P(archPath(s.bend)); c.lineWidth = 17; c.strokeStyle = '#8c5634'; c.stroke(a); c.lineWidth = 10; c.strokeStyle = '#d99a5f'; c.stroke(a);
    if (s.bend) { poly(c, [[60, 100], [72, 106], [64, 114], [78, 122], [58, 118], [66, 110]], '#3a2016'); poly(c, [[232, 92], [246, 100], [236, 106], [250, 116], [230, 110], [238, 102]], '#3a2016'); }
    // đầu đo treo nóc
    if (!s.bend) { c.fillStyle = '#1a2140'; c.fillRect(158, 14, 3, 18); } rr(c, 146, 30, 28, 18, 4, '#ffc52e'); rr(c, 150, 33, 14, 9, 2, '#1f3f46'); ell(c, 169, 39, 2.8, 2.8, s.hot ? (Math.sin(t * 10) > 0 ? '#ff4a3d' : '#7a2626') : '#5dff9b');
    if (s.jet) { ell(c, 160, 188, 180, 18 + Math.sin(t * 4) * 2, '#4fa3dd'); ell(c, 160, 192, 170, 15, '#3a82cf'); }
    if (s.mist) { for (let i = 0; i < 12; i++) { const f = (t * .16 + rnd(i)) % 1; drop(c, i % 2 ? 62 + rnd(i) * 7 : 252 + rnd(i) * 7, 70 + f * 104, 4, '#a9ecff'); } for (let i = 0; i < 12; i++) ell(c, 20 + i * 27 + Math.sin(t * .5 + i) * 18, 128 - rnd(i) * 72 + Math.cos(t * .4 + i * 2) * 8, 42, 17, 'rgba(232,224,242,.25)'); }
    if (o.at) measurer(c, 100, 178, .54, t, o.at);
    if (s.dark) { c.fillStyle = 'rgba(8,7,22,.94)'; c.beginPath(); c.moveTo(190, -60); c.quadraticCurveTo(176, 80, 206, 240); c.lineTo(400, 240); c.lineTo(400, -60); c.fill(); }
  },
  cua(c, t, s, o) {
    c.fillStyle = '#1f4f52'; c.fillRect(-60, -60, 440, 300); c.fillStyle = '#2a686a'; c.fillRect(-60, 26, 440, 126); poly(c, [[-60, -60], [380, -60], [380, 26], [300, 32], [220, 22], [120, 33], [30, 24], [-60, 30]], '#16383c');
    c.fillStyle = '#6b4a3e'; c.fillRect(-60, 152, 440, 90); c.fillStyle = '#8a6350'; c.fillRect(-60, 152, 440, 5); c.fillStyle = '#9db4cc'; c.fillRect(-60, 162, 440, 4);
    if (s.open) for (let i = 0; i < 12; i++) { const f = (t * .8 + rnd(i)) % 1; c.strokeStyle = `rgba(255,214,150,${.7 * Math.sin(f * Math.PI)})`; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); const x = 340 - f * 360, y = 50 + rnd(i + 4) * 92; c.moveTo(x, y); c.quadraticCurveTo(x + 14, y - 6, x + 30, y); c.stroke(); }
    [92, 228].forEach((x, i) => { const op = s.open || (i === 1 && !s.shut) ? (s.closing === i ? 1 - (s.ck || 0) : 1) : 0; two2(c, x - 34, 30, 14, 122, '#93a5c4', '#5f7194'); two2(c, x + 20, 30, 14, 122, '#93a5c4', '#5f7194'); two2(c, x - 34, 30, 68, 26, '#93a5c4', '#5f7194'); ell(c, x, 43, 6, 6, op > .5 ? (s.open && Math.sin(t * 9) < 0 ? '#7a2626' : '#ff5a4d') : '#5dff9b');
      c.fillStyle = 'rgba(8,24,32,.55)'; c.fillRect(x - 20, 56, 40, 96); if (op > .5) { poly(c, [[x + 20, 56], [x + 46, 64], [x + 46, 164], [x + 20, 152]], '#2c8f69'); poly(c, [[x + 24, 60], [x + 42, 67], [x + 42, 156], [x + 24, 148]], '#47c98a'); } else { two2(c, x - 20, 56, 40, 96, '#47c98a', '#2c8f69'); c.fillStyle = '#2c8f69'; c.fillRect(x - 14, 76, 26, 6); c.fillRect(x - 14, 124, 26, 6); ell(c, x + 10, 104, 3.5, 3.5, '#ffe27a'); } });
    if (o.at) measurer(c, 160, 174, .54, t, o.at);
  },
  cut(c, t, s, o) {
    c.fillStyle = '#4a2f49'; c.fillRect(-60, -60, 440, 300); poly(c, [[-60, 50], [90, 40], [200, 60], [300, 44], [380, 60], [380, 130], [180, 142], [-60, 130]], '#5b3b59');
    poly(c, [[-60, -60], [380, -60], [380, 24], [260, 30], [170, 20], [80, 30], [-60, 22]], '#2f1c33'); c.fillStyle = '#7a5138'; c.fillRect(-60, 152, 440, 90); c.fillStyle = '#9b6a4a'; c.fillRect(-60, 152, 440, 5);
    for (const x of [70, 166, 252]) { two2(c, x, 24, 9, 128, '#d99a5f', '#8c5634'); }
    poly(c, [[276, -60], [400, -60], [400, 240], [280, 240], [274, 150], [288, 120], [272, 92], [290, 58], [274, 28]], '#1c1830'); for (const [x, y, z] of [[290, 50, 20], [298, 90, 24], [288, 130, 18]]) poly(c, [[x, y], [x + z * .6, y - z * .7], [x + z, y], [x + z * .5, y + z * .6]], '#453d70');
    const d = s.d == null ? 6 : s.d, ex = 274 - d * 14, f = s.fan == null ? 1 : s.fan;
    // ống gió
    const Y = x => 56 + (s.kink ? Math.max(0, 1 - Math.abs(x - 122) / 24) * 44 : 0) + (f < .2 ? 7 : Math.sin(t * 6 + x * .05) * .7), R = x => (f < .2 ? 6 : 11) * (s.kink && x > 122 ? .45 : 1) * (s.kink && Math.abs(x - 122) < 14 ? .5 : 1);
    for (const [col, b] of [['#c98a1c', 1], ['#ffc52e', .25]]) { c.fillStyle = col; c.beginPath(); for (let x = 50; x <= ex; x += 4) c.lineTo(x, Y(x) - R(x)); for (let x = ex; x >= 50; x -= 4) c.lineTo(x, Y(x) + R(x) * b); c.fill(); } ell(c, ex, Y(ex), 4, R(ex), '#7b4e10');
    if (f > .2 && !s.kink) { c.strokeStyle = '#d9f6ff'; c.lineWidth = 3; c.lineCap = 'round'; for (let i = 0; i < 3; i++) { const p = (t * .9 + i / 3) % 1, x = ex + 6 + p * 34; if (x > 268) continue; c.globalAlpha = Math.sin(p * Math.PI); c.beginPath(); c.moveTo(x, 50 + i * 7); c.lineTo(x + 12, 50 + i * 7); c.stroke(); } c.globalAlpha = 1; }
    // quạt
    two(c, 'M10,34 L54,42 L54,70 L10,80Z', '#ff6f52', '#b83c3c', 14); ell(c, 12, 57, 17, 24, '#2a2140'); c.save(); c.translate(12, 57); c.scale(.7, 1); c.rotate(s.rot == null ? t * 16 : s.rot); for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); ell(c, 0, 11, 5, 11, '#ffd1c2'); } c.restore();
    // vạch đo khoảng cách
    if (s.ruler !== 0) { const y = 88, m = (ex + 274) / 2; c.strokeStyle = '#fff'; c.lineWidth = 2.5; c.setLineDash([5, 4]); c.beginPath(); c.moveTo(ex, y); c.lineTo(272, y); c.stroke(); c.setLineDash([]); c.beginPath(); c.moveTo(ex, y - 8); c.lineTo(ex, y + 8); c.moveTo(272, y - 8); c.lineTo(272, y + 8); c.stroke(); rr(c, m - 23, y + 5, 46, 23, 6, '#fff'); lbl(c, d + ' m', m, y + 23, 19, '#2a2140'); }
    if (o.at) measurer(c, s.kink ? 62 : 118, 174, .54, t, o.at);
  }
};

/* ---------- Tranh nhỏ 200 x 150 cho phần nhận ca, sổ quy định và lúc giải thích ---------- */
const inCam = (c, k, t, s, o) => drawCam(c, k, 200, 150, t, s, o);
const paper = (c, x, y, a, f) => { c.save(); c.translate(x, y); c.rotate(a); rr(c, -38, -46, 80, 98, 6, 'rgba(10,14,34,.35)'); rr(c, -42, -50, 80, 98, 6, '#fff6de'); c.fillStyle = '#ff8a2b'; c.fillRect(-42, -42, 80, 12); f(); c.restore(); };
const chart = (c, v, x, y, w, h, f = '#2a2140') => { const X = i => x + 10 + i * (w - 20) / 2, Yv = q => y + h - Math.min(q, 14) / 14 * h; c.strokeStyle = '#d8453f'; c.lineWidth = 2; c.setLineDash([5, 4]); c.beginPath(); c.moveTo(x, Yv(10)); c.lineTo(x + w, Yv(10)); c.stroke(); c.setLineDash([]); c.strokeStyle = f; c.lineWidth = 4; c.lineJoin = 'round'; c.beginPath(); v.forEach((q, i) => c.lineTo(X(i), Yv(q))); c.stroke(); v.forEach((q, i) => ell(c, X(i), Yv(q), 5, 5, f)); };
const tay = (c, x, y, dn) => { c.save(); c.translate(x, y); c.scale(dn ? .95 : 1.1, dn ? .95 : 1.1); two(c, 'M-3,2 Q4,-6 10,2 L12,24 L28,28 Q36,32 34,42 L30,60 L6,60 L-10,40 Q-12,30 -2,36Z', '#ffdfb3', '#e09a68', 5); c.restore(); };
const PIC = {
  // tranh động dạy thao tác
  dVuot(c, t) { c.fillStyle = '#4a1f3d'; c.fillRect(0, 0, 200, 150); const N = [[32, 104], [92, 104], [92, 42], [166, 42]], L = [60, 62, 74], ln = (w, f, q) => { c.strokeStyle = f; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); q.forEach(p => c.lineTo(...p)); c.stroke(); }; ln(34, '#c08a5a', N); ln(25, '#8c5a44', N); let u = Math.min(1, (t * .3 % 1.25)) * 196, q = [N[0]], p = N[0]; for (let i = 0; i < 3 && u > 0; i++) { const f = Math.min(1, u / L[i]); p = [N[i][0] + (N[i + 1][0] - N[i][0]) * f, N[i][1] + (N[i + 1][1] - N[i][1]) * f]; q.push(p); u -= L[i]; } rr(c, 150, 26, 32, 32, 8, '#2fbf7c'); arrow(c, 154, 42, .5, '#fff'); ln(9, '#5dff9b', q); for (const k of [1, 0]) drawChar(c, 28 + k * 14, 121, .26, { k: ['w1', 'hero'][k], t }); tay(c, p[0], p[1], 1); },
  dDem(c, t) { c.fillStyle = '#5ecbf4'; c.fillRect(0, 0, 200, 150); c.fillStyle = '#2f8f63'; c.fillRect(0, 92, 200, 60); const u = t * .9 % 5, n = Math.min(4, Math.floor(u)), dn = u % 1 > .6 && u < 4; for (let i = 0; i < 4; i++) { const x = 32 + i * 45; drawChar(c, x, 128, .5, { k: ['w1', 'w2', 'hero', 'w3'][i], t: t + i, happy: i < n, up: i < n }); ell(c, x, 34, 11, 11, i < n ? '#1f8f63' : '#ffce2e'); if (i < n) lbl(c, String(i + 1), x, 41, 19); } if (u < 4) tay(c, 32 + n * 45, 92, dn); },
  dTim(c, t) { inCam(c, 'cut', t, { dim: .82, fan: 0, rot: .4, ruler: 0 }, { lost: [170, 104] }); tay(c, 112, 92 + Math.sin(t * 4) * 5, Math.sin(t * 4) < 0); },
  tem(c, t) { bgp(c, ...TEAL); dev(c, 74, 78, 1.35); c.save(); c.translate(138, 72); c.rotate(.12 + Math.sin(t * 3) * .05); rr(c, -36, -34, 72, 68, 8, '#fff6de'); c.fillStyle = '#d8453f'; c.fillRect(-36, -34, 72, 18); lbl(c, '7', 0, 20, 40, '#2a2140'); c.restore(); lbl(c, 'ngày', 138, 121, 17); },
  o2(c, t) { bgp(c, ...NAVY); molec(c, 'O₂', '#5ecbf4', 0, t); lbl(c, '≥ 20%', 100, 125, 21); },
  noi(c, t) { bgp(c, ...VIO); drawChar(c, 58, 142, .62, { k: 'minh', t, hold: 'gas' }); const y = 88 + Math.abs(Math.sin(t * 4)) * -14; c.save(); c.translate(144, y); two(c, 'M0,30 C-32,-6 -28,-42 0,-42 C28,-42 32,-6 0,30Z', '#ff5a4d', '#c23a3f', 10); ell(c, 0, -12, 11, 11, '#fff'); c.restore(); lbl(c, '?', 100, 44, 34, '#ffce2e'); },
  lech(c, t) { bgp(c, ...REDD); paper(c, 58, 78, -.08, () => { lbl(c, 'CH₄', -2, -6, 18, '#2a2140'); lbl(c, '0,3', -2, 26, 32, '#2a2140'); }); dev(c, 146, 78, 1.4, Math.sin(t * 9) > 0 ? '#ff8f6b' : '#ffd1c2'); lbl(c, '0,9', 146, 66, 16, '#2a2140'); lbl(c, '≠', 102, 88 + Math.sin(t * 5) * 3, 34, '#ffce2e'); },
  gap: (c, t) => inCam(c, 'cut', t, { kink: 1, ruler: 0 }), xa: (c, t) => inCam(c, 'cut', t, { d: 10 }),
  ch1(c, t) { bgp(c, ...REDD); molec(c, 'CH₄', '#ffce2e', 1, t); lbl(c, '1,0%', 100, 126, 23, Math.sin(t * 8) > 0 ? '#ffce2e' : '#fff'); },
  tang(c, t) { bgp(c, ...WARM); rr(c, 24, 18, 152, 104, 8, '#fff6de'); chart(c, [3, 6, 9], 34, 26, 132, 86); }, co10(c, t) { bgp(c, ...REDD); rr(c, 24, 18, 152, 104, 8, '#fff6de'); chart(c, [8, 10, 12], 34, 26, 132, 86, '#d8453f'); },
  colech(c, t) { PIC.lech2(c, t); }, lech2(c, t) { bgp(c, ...REDD); paper(c, 58, 78, -.08, () => { lbl(c, 'CO', -2, -6, 18, '#2a2140'); lbl(c, '4', -2, 28, 36, '#2a2140'); }); dev(c, 146, 78, 1.4, '#ff8f6b'); lbl(c, '11', 146, 67, 18, '#2a2140'); lbl(c, '≠', 102, 88, 34, '#ffce2e'); },
  suong: (c, t) => inCam(c, 'guong', t, { mist: 1 }), guong: (c, t) => inCam(c, 'guong', t, { sweat: 1, crumb: 1 }), vi: (c, t) => inCam(c, 'guong', t, { bend: 1, mud: 1 }), toi: (c, t) => inCam(c, 'guong', t, { bend: 1, sweat: 1 }),
  co17(c, t) { inCam(c, 'guong', t, { smoke: 1 }); lbl(c, '17 ppm', 100, 92, 40, Math.sin(t * 8) > 0 ? '#ffce2e' : '#fff'); },
  jet: (c, t) => inCam(c, 'guong', t, { jet: 1 }), cua: (c, t) => inCam(c, 'cua', t, { open: 1 }), cuacham: (c, t) => PIC.cua(c, t),
  fan0(c, t) { bgp(c, ...REDD); fanP(c, 100, 74, 52, t, 0, 0); lbl(c, '!', 172, 92, 56, '#ffce2e'); },
  dem(c, t) { bgp(c, ...NAVY); for (let i = 0; i < 12; i++) ell(c, 30 + (i % 6) * 28, 46 + Math.floor(i / 6) * 32, 10, 10, (t * 5) % 16 > i ? '#5dff9b' : '#4a5f8c'); lbl(c, '12/12', 100, 118, 30); },
  sot(c, t) { inCam(c, 'cut', t, { dim: .82, fan: 0, rot: .4, ruler: 0 }, { lost: [170, 104] }); },
  cham(c, t) { bgp(c, ...REDD); ell(c, 100, 76, 46 + Math.sin(t * 8) * 3, 46 + Math.sin(t * 8) * 3, '#8e2632'); ell(c, 100, 70, 40, 40, '#ff5a4d'); drawChar(c, 100, 146, .5, { k: 'w1', t, mv: 1, shock: 1 }); }, lac(c, t) { bgp(c, ...TEAL); arrow(c, 74 + Math.sin(t * 5) * 6, 74, 1, '#5dff9b'); },
  quen(c, t) { inCam(c, 'den', t, { noise: 1 }); lbl(c, '!', 100, 100, 74, '#ffce2e'); }
};

/* ---------- Màn mở đầu: phòng điều khiển ---------- */
function drawTitle(c, w, h, t) {
  c.fillStyle = '#6a2b4c'; c.fillRect(0, 0, w, h); const wide = w > h * 1.05, ds = h * .74;
  c.fillStyle = '#7a3355'; for (let i = 0; i < w / 150 + 1; i++) c.fillRect(i * 150 + 6, 0, 138, ds);
  const ks = ['guong', 'cua', 'cut', 'den', 'guong', 'cut'], sts = [{ sweat: 1 }, {}, {}, {}, { mist: 1 }, { d: 6 }], n = wide ? 6 : 4, cols = wide ? 3 : 2, mw = Math.min(w * (wide ? .27 : .44), 340), mh = mw * .56, gx = mw * 1.07, ox = w / 2 - gx * cols / 2 + (gx - mw) / 2, oy = wide ? h * .035 : h * .33;
  for (let i = 0; i < n; i++) { const x = ox + (i % cols) * gx, y = oy + Math.floor(i / cols) * (mh + 20); rr(c, x - 7, y - 3, mw + 14, mh + 16, 14, '#b98f55'); rr(c, x - 7, y - 7, mw + 14, mh + 14, 14, '#f0dcb0'); c.save(); c.beginPath(); c.roundRect(x, y, mw, mh, 8); c.clip(); c.translate(x, y); drawCam(c, ks[i], mw, mh, t + i * 3, sts[i]); c.restore(); }
  c.fillStyle = 'rgba(60,18,50,.5)'; c.fillRect(0, 0, w, h);
  const s = Math.min(h / 420, w / 430) * (wide ? 1.12 : 1); drawChar(c, w / 2 - 118 * s, ds + 50 * s, s, { k: 'hai', t, up: Math.sin(t * .8) > .5, ph: 1 }); drawChar(c, w / 2 + 112 * s, ds + 50 * s, s * 1.06, { k: 'hero', t, dir: -1, happy: 1, wear: { suit: 1, boots: 1 } });
  c.fillStyle = '#8c5634'; c.fillRect(0, ds, w, h - ds); c.fillStyle = '#c4854f'; c.fillRect(0, ds, w, 16);
  c.save(); c.translate(w / 2, ds + 3); c.scale(s, s); rr(c, -48, -12, 96, 24, 8, '#93a5c4'); rr(c, -48, 2, 96, 12, 5, '#5f7194'); const p = Math.max(0, Math.sin(t * 2)) * 4; rr(c, -28, -34 + p, 56, 24 - p, 12, '#c23a3f'); ell(c, 0, -32 + p, 28, 11, '#ff5a4d'); ell(c, -8, -35 + p, 10, 3.5, '#ff9d92'); c.restore();
}

/* ---------- Sơ đồ thoát hiểm: toạ độ trên khung 360 x 280 ---------- */
const MAPS = {
  gas: { n: { a: [46, 236], b: [140, 236], c: [140, 146], d: [234, 146], e: [234, 54], x: [324, 54], f: [234, 236], g: [324, 146], h: [46, 146] }, e: ['ab', 'bc', 'cd', 'de', 'ex', 'bf', 'fd', 'dg', 'ch'], hz: { bf: 'gas', dg: 'end', ch: 'end' }, go: ['a'], sign: ['ab', 'bc', 'cd', 'de', 'ex'] },
  co: { n: { a: [46, 54], b: [140, 54], c: [234, 54], x: [324, 146], d: [234, 146], e: [140, 146], f: [140, 236], g: [234, 236], h: [324, 236] }, e: ['ab', 'bc', 'cd', 'dx', 'be', 'ef', 'fg', 'gh', 'hx'], hz: { bc: 'smoke' }, go: ['a'], sign: ['ab', 'be', 'ef', 'fg', 'gh', 'hx'] },
  water: { n: { a: [46, 146], b: [140, 146], c: [234, 146], x: [324, 146], d: [140, 54], e: [234, 54], f: [324, 54], g: [140, 236], h: [234, 236] }, e: ['ab', 'bc', 'cx', 'bd', 'de', 'ef', 'fx', 'bg', 'gh'], hz: { bc: 'water', gh: 'end' }, go: ['a'], sign: ['ab', 'bd', 'de', 'ef', 'fx'] },
  fan: { n: { a: [46, 236], b: [140, 236], c: [140, 146], d: [234, 146], x: [324, 54], e: [234, 54], h: [46, 54], i: [140, 54], g: [234, 236] }, e: ['ab', 'bc', 'cd', 'de', 'ex', 'hi', 'ic', 'ie', 'bg', 'gd'], hz: { ie: 'gas', bg: 'end' }, go: ['a', 'h'], sign: ['ab', 'bc', 'cd', 'de', 'ex', 'hi', 'ic'] }
};
function drawMap(c, M, S, t) {
  const N = M.n, seg = e => [N[e[0]], N[e[1]]]; c.fillStyle = '#4a1f3d'; c.fillRect(-700, -700, 1800, 1800); c.strokeStyle = '#5a294b'; c.lineWidth = 1.5; c.beginPath(); for (let i = -720; i < 1080; i += 24) { c.moveTo(i, -700); c.lineTo(i, 1000); c.moveTo(-700, i + 4); c.lineTo(1080, i + 4); } c.stroke();
  c.lineCap = 'round'; for (const [col, w] of [['#2a1026', 40], ['#c08a5a', 32], ['#8c5a44', 24]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (const e of M.e) { const [p, q] = seg(e); c.moveTo(...p); c.lineTo(...q); } c.stroke(); }
  // biển mũi tên xanh
  for (const e of M.sign) { const [p, q] = seg(e), x = (p[0] + q[0]) / 2, y = (p[1] + q[1]) / 2, k = Math.sin(t * 5 - (p[0] + p[1]) * .02) * 3; c.save(); c.translate(x, y); c.rotate(Math.atan2(q[1] - p[1], q[0] - p[0])); rr(c, -14, -9, 28, 18, 5, '#1f8f63'); poly(c, [[-7 + k, -3], [1 + k, -3], [1 + k, -7], [10 + k, 0], [1 + k, 7], [1 + k, 3], [-7 + k, 3]], '#d9ffe8'); c.restore(); }
  for (const e in M.hz) { const [p, q] = seg(e), x = (p[0] + q[0]) / 2, y = (p[1] + q[1]) / 2, k = M.hz[e];
    if (k === 'gas') { for (let i = 0; i < 8; i++) ell(c, p[0] + (q[0] - p[0]) * (.18 + i * .09) + Math.sin(t * 2 + i) * 3, p[1] + (q[1] - p[1]) * (.18 + i * .09) + Math.cos(t * 2.3 + i) * 7, 10, 10, 'rgba(255,206,46,.7)'); lbl(c, 'CH₄', x, y + 7, 20, '#2a2140'); }
    if (k === 'smoke') for (let i = 0; i < 12; i++) ell(c, p[0] + (q[0] - p[0]) * rnd(i) + Math.sin(t + i) * 5, p[1] + (rnd(i + 3) - .5) * 26 + Math.cos(t * 1.4 + i) * 4, 14, 12, i % 2 ? 'rgba(176,168,192,.75)' : 'rgba(120,112,140,.75)');
    if (k === 'water') { c.strokeStyle = '#4fb9ff'; c.lineWidth = 24; c.beginPath(); c.moveTo(p[0] + 18, p[1]); c.lineTo(q[0] - 6, q[1]); c.stroke(); c.strokeStyle = '#d6f3ff'; c.lineWidth = 3; for (let j = -1; j < 2; j++) { c.beginPath(); for (let u = 18; u < q[0] - p[0] - 8; u += 5) c.lineTo(p[0] + u, y + j * 7 + Math.sin(u * .25 + t * 6 + j) * 2.5); c.stroke(); } }
    if (k === 'end') { c.save(); c.translate(q[0], q[1]); rr(c, -17, -17, 34, 34, 6, '#c23a3f'); c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath(); c.moveTo(-8, -8); c.lineTo(8, 8); c.moveTo(8, -8); c.lineTo(-8, 8); c.stroke(); c.restore(); } }
  for (const path of S.done.concat([S.path])) if (path.length) { c.strokeStyle = '#5dff9b'; c.lineWidth = 9; c.lineJoin = 'round'; c.beginPath(); path.forEach(k => c.lineTo(...N[k])); if (path === S.path && S.ptr && path.at(-1) !== 'x') { const l = N[path.at(-1)], dx = S.ptr[0] - l[0], dy = S.ptr[1] - l[1], m = Math.min(1, 46 / (Math.hypot(dx, dy) || 1)); c.lineTo(l[0] + dx * m, l[1] + dy * m); } c.stroke(); }
  const X = N.x; ell(c, X[0], X[1], 25 + Math.sin(t * 5) * 2, 25 + Math.sin(t * 5) * 2, 'rgba(93,255,155,.35)'); rr(c, X[0] - 20, X[1] - 20, 40, 40, 9, '#2fbf7c'); poly(c, [[X[0] - 11, X[1] - 4], [X[0], X[1] - 4], [X[0], X[1] - 11], [X[0] + 13, X[1]], [X[0], X[1] + 11], [X[0], X[1] + 4], [X[0] - 11, X[1] + 4]], '#fff');
  M.go.forEach((g, i) => { const on = S.path[0] === g, dn = S.done.some(p => p[0] === g), pos = S.run && S.run[i] ? S.run[i] : N[g]; if (!dn && !S.run) ell(c, pos[0], pos[1], 24 + Math.sin(t * 6) * (on ? 3 : 1), 24 + Math.sin(t * 6) * (on ? 3 : 1), on ? 'rgba(255,206,46,.6)' : 'rgba(255,255,255,.18)'); for (const q of [2, 1, 0]) drawChar(c, pos[0] + (q - 1) * 13, pos[1] + 17, .25, { k: ['w1', 'hero', 'w2'][q], t: t + q, mv: S.run ? 1 : 0, shock: !S.run }); });
}

/* ---------- Đếm đèn mũ: khung 360 x 230 ---------- */
function drawCount(c, S, t) {
  c.fillStyle = '#5ecbf4'; c.fillRect(-700, -700, 1800, 1000); for (let i = 0; i < 4; i++) { const x = (i * 150 + t * 7) % 640 - 120; ell(c, x, -14 - i * 34, 34, 11, '#c9f0ff'); ell(c, x + 18, -22 - i * 34, 22, 11, '#c9f0ff'); } ell(c, 306, 34, 17, 17, '#ffe27a'); poly(c, [[80, 120], [150, 50], [214, 104], [280, 44], [360, 104], [360, 160], [80, 160]], '#3fae7a'); poly(c, [[340, 100], [440, 40], [560, 90], [700, 50], [900, 120], [340, 130]], '#3fae7a'); c.fillStyle = '#2f8f63'; c.fillRect(-700, 112, 1800, 900); c.fillStyle = '#3aa371'; c.fillRect(-700, 112, 1800, 8);
  poly(c, [[-700, -90], [-60, -20], [58, 34], [92, 96], [98, 232], [-700, 232]], '#4b3f7e'); c.fillStyle = '#17132f'; c.beginPath(); c.roundRect(-34, 84, 102, 148, [40, 40, 0, 0]); c.fill(); c.strokeStyle = '#d99a5f'; c.lineWidth = 9; c.beginPath(); c.moveTo(68, 230); c.lineTo(68, 124); c.quadraticCurveTo(68, 84, 28, 84); c.lineTo(6, 84); c.quadraticCurveTo(-34, 84, -34, 124); c.lineTo(-34, 230); c.stroke();
  S.men.slice().sort((a, b) => a.y - b.y).forEach(m => { if (m.x < -20) return; const run = m.x < m.tx - 1; drawChar(c, m.x, m.y, .4, { k: m.k, t: t + m.i, mv: run ? 1 : 0, happy: m.ok, up: m.ok && !run, y: m.hop || 0 }); const hy = m.y - 64 - (m.hop || 0) * .4; if (m.ok) { ell(c, m.x, hy - 7, 9, 9, '#1f8f63'); c.strokeStyle = '#fff'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(m.x - 4, hy - 7); c.lineTo(m.x - 1, hy - 4); c.lineTo(m.x + 5, hy - 11); c.stroke(); } else { const p = 1 + Math.sin(t * 8 + m.i) * .15; ell(c, m.x, hy - 7, 8 * p, 8 * p, '#ffce2e'); ell(c, m.x, hy - 7, 4 * p, 4 * p, '#fff'); } });
}
