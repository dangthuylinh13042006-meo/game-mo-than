// Hình vẽ dùng chung với game Hành trình Thợ mỏ: nhân vật, biểu tượng, nét vẽ phẳng hai tông màu.
const _p = {}, P = d => _p[d] || (_p[d] = new Path2D(d));
const rnd = i => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
function two(c, d, base, dark, dx = 7, dy = 0) { const p = P(d); c.save(); c.fillStyle = dark; c.fill(p); c.clip(p); c.translate(-dx, -dy); c.fillStyle = base; c.fill(p); c.restore(); }
function ell(c, x, y, a, b, f, r = 0) { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, a, b, r, 0, 7); c.fill(); }
function rr(c, x, y, w, h, r, f) { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); }
function poly(c, pts, f) { c.fillStyle = f; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.fill(); }

const LOOK = {
  hero: { suit: '#ff8a2b', suitD: '#d65f1c', hat: '#ffce2e', hatD: '#e59a1a', hair: '#7a3e22', hairD: '#552814', eye: '#6b4021' },
  hai: { suit: '#3f8fe0', suitD: '#2a62b5', hat: '#f4f7fb', hatD: '#b9c9dd', hair: '#aebccf', hairD: '#8495ad', eye: '#2f6f9f', stache: 1 },
  w1: { suit: '#5bb974', suitD: '#378a58', hat: '#ff6f52', hatD: '#cb4438', hair: '#2f2a44', hairD: '#1f1b31', eye: '#5c7a2c' },
  w2: { suit: '#e4567a', suitD: '#ad3560', hat: '#ffce2e', hatD: '#e59a1a', hair: '#d9793a', hairD: '#a9522a', eye: '#2f8a8a', tail: 1 },
  w3: { suit: '#8f7be8', suitD: '#6350ba', hat: '#5ecbf4', hatD: '#3a8fc4', hair: '#f2d58a', hairD: '#cfa555', eye: '#7a4b8c' },
  minh: { suit: '#2fb7b0', suitD: '#1f827f', hat: 0, hair: '#2f2a44', hairD: '#1f1b31', eye: '#6b4021' }
};
// wear: {suit,boots,helmet,rescuer,gloves}; thiếu thứ nào thì vẽ quần áo thường
function drawChar(c, x, y, s, o) {
  const L = LOOK[o.k || 'hero'], w = o.wear || { suit: 1, boots: 1, helmet: 1, rescuer: 1, gloves: 1 }, t = o.t || 0, mv = o.mv || 0;
  const fz = t * 13, up = o.y || 0, sw = up > 4 ? .7 : Math.sin(fz) * mv, bob = up > 4 ? 0 : mv ? Math.abs(Math.cos(fz)) * -8 : Math.sin(t * 2.4 + (o.ph || 0)) * 1.6;
  const suit = w.suit ? L.suit : '#6fae6a', suitD = w.suit ? L.suitD : '#4a8251', pant = w.suit ? L.suitD : '#5a6b8c', boot = w.boots ? '#ffd23f' : '#c98f62', bootD = w.boots ? '#d99a1c' : '#9f6a45', hand = w.gloves && L.hat ? '#f3e2b8' : '#ffd6a6';
  c.save(); c.translate(x, y);
  const sh = 1 - Math.min(.6, up / 220); ell(c, 0, 2, 38 * s * sh, 8 * s * sh, 'rgba(10,14,34,.45)');
  const sq = o.sq || 0; c.translate(0, -up * s); c.scale(s * (o.dir || 1) * (1 + sq), s * (1 - sq)); c.rotate((o.lean || 0) + mv * .09);
  // chân
  for (const q of [-1, 1]) { c.save(); c.translate(q * 9, -30 - (up > 4 ? 6 : Math.max(0, Math.cos(fz) * -q) * 8 * mv)); c.rotate(sw * q * .55); two(c, 'M-8,-4 L8,-4 L7,20 L-7,20Z', q < 0 ? suitD : pant, q < 0 ? suitD : suitD, 3); two(c, 'M-8,15 L8,15 L13,25 Q13,30 8,30 L-8,30Z', boot, bootD, 4); c.restore(); }
  c.translate(0, bob);
  // tay sau, bình tự cứu
  c.save(); c.translate(-15, -58); c.rotate(-sw * .7 + .25); two(c, 'M-6,0 Q0,-6 6,0 L6,20 L-6,20Z', suitD, suitD); ell(c, 0, 23, 7, 7, '#d8a878'); c.restore();
  if (w.rescuer) { two(c, 'M-33,-52 Q-33,-57 -28,-57 L-20,-57 Q-15,-57 -15,-52 L-15,-32 L-33,-32Z', '#dfe8f2', '#93a7c2', 6); c.fillStyle = '#ff5a4d'; c.fillRect(-33, -46, 18, 5); }
  // thân
  two(c, 'M-18,-64 L18,-64 Q23,-46 22,-26 L-22,-26 Q-23,-46 -18,-64Z', suit, suitD, 10);
  if (w.suit) { c.fillStyle = '#fff3a8'; c.fillRect(-21, -46, 43, 5); c.fillStyle = '#4a3428'; c.fillRect(-22, -34, 44, 6); c.fillStyle = '#ffd23f'; c.fillRect(4, -35, 9, 8); }
  // đầu
  c.save(); c.translate(0, -62); c.rotate((o.tilt || 0) + Math.sin(fz - .7) * .06 * mv + Math.sin(t * 1.7 + (o.ph || 0)) * .025); c.translate(0, 62);
  if (L.tail) two(c, 'M-34,-100 C-62,-96 -58,-62 -46,-54 C-46,-70 -38,-76 -30,-80Z', L.hair, L.hairD, 6);
  two(c, 'M-42,-104 C-46,-60 -36,-58 -28,-62 L24,-62 C38,-66 42,-80 40,-106Z', L.hair, L.hairD, 9);
  two(c, 'M-30,-108 L38,-108 C44,-84 40,-60 14,-59 L-6,-59 C-26,-60 -32,-80 -30,-108Z', '#ffdfb3', '#f3a877', 6);
  ell(c, -31, -82, 7, 9, '#f3a877'); ell(c, -30, -83, 4, 5, '#ffcf9c');
  c.save(); c.translate(0, -83); const bl = !o.shock && (t * .37 + (o.ph || 0)) % 1.6 < .05 ? .12 : 1;
  for (const e of [0, 26]) { ell(c, e, 0, 10.5, 12.5, '#fff6de'); c.save(); c.scale(1, bl); ell(c, e + 1.5, 0, o.shock ? 4.5 : 7, o.shock ? 5.5 : 9, L.eye); ell(c, e + 4, -4, 2.2, 2.6, '#fff'); c.restore(); }
  c.restore();
  if (L.stache) two(c, 'M-2,-68 Q6,-75 13,-70 Q20,-75 29,-68 Q22,-61 13,-65 Q5,-61 -2,-68Z', '#d6e0ec', '#9fb0c8', 4);
  else if (o.shock) ell(c, 14, -65, 4, 4.5, '#8a3a33'); else if (o.happy) { c.fillStyle = '#8a3a33'; c.beginPath(); c.arc(14, -69, 6, 0, Math.PI); c.fill(); } else { c.strokeStyle = '#a5563f'; c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath(); c.arc(14, -70, 5, .4, 2.7); c.stroke(); }
  if (w.helmet && L.hat) {
    two(c, 'M-42,-104 C-46,-152 42,-156 43,-104Z', L.hat, L.hatD, 11);
    two(c, 'M-8,-141 Q2,-150 12,-141 L14,-106 L-10,-106Z', L.hat, L.hatD, 5);
    two(c, 'M-45,-108 L46,-108 Q58,-104 54,-98 L-42,-98 Q-48,-102 -45,-108Z', L.hatD, L.hatD);
    ell(c, 27, -121, 11, 11, '#4a5674'); ell(c, 28, -121, 7.5, 7.5, '#fffbd6');
  } else { two(c, 'M-42,-100 C-50,-142 -10,-150 0,-140 C8,-156 24,-148 20,-140 C42,-140 46,-116 42,-100 C30,-114 22,-112 16,-104 C8,-114 -4,-114 -12,-104 C-20,-112 -34,-112 -42,-100Z', L.hair, L.hairD, 10); }
  c.restore();
  // tay trước
  c.save(); c.translate(o.up ? 21 : 17, -58); if (o.up) c.scale(1, 1.5); c.rotate(o.up ? -1.85 + Math.sin(t * 12) * .3 : o.hold ? -.95 : sw * .7 - .2); two(c, 'M-6,0 Q0,-6 7,0 L6,20 L-6,20Z', suit, suitD, 4); ell(c, 0, 24, 7.5, 7.5, hand);
  if (o.hold) { c.translate(2, 27); c.rotate(.95); rr(c, 0, -14, 15, 24, 4, '#2c3350'); rr(c, 2.5, -11, 10, 9, 2, o.hold === 'temp' ? '#ff8f6b' : '#8dfcc3'); c.fillStyle = '#ffd23f'; c.fillRect(4, 1, 7, 4); }
  c.restore(); c.restore();
}

function two2(c, x, y, w, h, a, b) { c.fillStyle = b; c.fillRect(x, y, w, h); c.fillStyle = a; c.fillRect(x, y, w * .64, h); }
function drop(c, x, y, r, f) { c.fillStyle = f; c.beginPath(); c.moveTo(x, y - r * 2); c.quadraticCurveTo(x + r * 1.3, y, x, y + r); c.quadraticCurveTo(x - r * 1.3, y, x, y - r * 2); c.fill(); }
const g2 = (d, a, b) => `<path d="${d}" fill="${b}"/><path d="${d}" fill="${a}" style="clip-path:inset(0 22% 0 0)"/>`;
const IC = {
  hand: g2('M14 34V18q4-5 8 0v10V10q4-5 8 0v16V8q4-5 8 0v18V13q4-5 8 0v26q0 21-18 21-14 0-20-14l-6-12q4-5 8 0z', '#ffdfb3', '#f3a877'),
  run: '<circle cx="38" cy="10" r="8" fill="#ffce2e"/><path d="M22 24l14-4 8 12 10 2M36 22l-6 18 12 8v12M30 40l-8 8H8" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>',
  suit: g2('M20 8h24l12 10-6 14-6-4v28H20V28l-6 4-6-14z', '#ff8a2b', '#d65f1c') + '<path d="M20 34h24v5H20zM20 46h24v5H20z" fill="#fff3a8"/>',
  coat: g2('M20 6h24l14 14-5 24-8-3v18H19V41l-8 3-5-24z', '#8d7a68', '#665546') + '<path d="M31 8h3v51h-3z" fill="#4a3c31"/>',
  helmet: g2('M8 42C6 12 58 12 56 42z', '#ffce2e', '#e59a1a') + '<path d="M4 41h56q3 8-5 8H9q-8 0-5-8z" fill="#d98a14"/><circle cx="32" cy="30" r="9" fill="#4a5674"/><circle cx="32" cy="30" r="6" fill="#fffbd6"/>',
  slipper: g2('M6 44q4-14 24-12 24 2 28 10 0 8-10 8H12q-6 0-6-6z', '#5ecbf4', '#3a8fc4') + '<path d="M22 34q12-14 22 2l-4 6q-8-8-14 0z" fill="#e4567a"/>',
  boots: g2('M18 6h20v30q18 2 18 14v6H18z', '#ffd23f', '#d99a1c') + '<path d="M18 52h38v6H18z" fill="#8a5a12"/><path d="M18 12h20v5H18z" fill="#fff0a8"/>',
  bag: g2('M12 24q0-14 20-14t20 14v32H12z', '#7a5be0', '#523aa8') + '<path d="M18 36h28v14H18z" fill="#a48cf5"/><path d="M24 12q0-8 8-8t8 8" fill="none" stroke="#523aa8" stroke-width="4"/>',
  rescuer: g2('M16 14q0-6 6-6h20q6 0 6 6v42H16z', '#dfe8f2', '#93a7c2') + '<path d="M16 26h32v9H16z" fill="#ff5a4d"/><path d="M26 2h12v7H26z" fill="#5d6c8c"/>',
  gloves: g2('M16 58V32l-8-8q2-6 8-3l6 6V10q4-5 8 0v12-16q4-5 8 0v16-12q4-5 8 0v22l-6 26z', '#f3e2b8', '#cda96a') + '<path d="M16 48h25v10H16z" fill="#ff8a2b"/>',
  lighter: g2('M20 26h24v32H20z', '#ff5a4d', '#c23a3f') + '<path d="M22 16h20v10H22z" fill="#c4d2e4"/><path d="M34 2q9 8 2 14h-6q-4-6 4-14z" fill="#ffc52e"/>',
  cig: g2('M14 20h36v38H14z', '#f4f7fb', '#c0cee0') + '<path d="M14 34h36v10H14z" fill="#ff5a4d"/><path d="M20 6h6v16h-6zM30 9h6v13h-6zM40 5h6v17h-6z" fill="#ffd9a8"/>',
  phone: g2('M18 4h28q4 0 4 4v48q0 4-4 4H18q-4 0-4-4V8q0-4 4-4z', '#4a5674', '#2c3350') + '<path d="M19 11h26v38H19z" fill="#5ff0ff"/><circle cx="32" cy="55" r="2.5" fill="#c4d2e4"/>',
  matches: g2('M10 26h44v28H10z', '#3f8fe0', '#2a62b5') + '<path d="M10 40h44v7H10z" fill="#6f4a35"/><path d="M18 12h4v16h-4zM30 8h4v20h-4zM42 12h4v16h-4z" fill="#f2d58a"/><circle cx="20" cy="11" r="4" fill="#ff5a4d"/><circle cx="32" cy="7" r="4" fill="#ff5a4d"/><circle cx="44" cy="11" r="4" fill="#ff5a4d"/>',
  power: g2('M16 8h32q5 0 5 5v40q0 5-5 5H16q-5 0-5-5V13q0-5 5-5z', '#5bb974', '#378a58') + '<path d="M35 14 22 36h9l-3 16 14-22h-9z" fill="#fff3a8"/>',
  watch: '<path d="M22 2h20l3 60H19z" fill="#5d6c8c"/>' + g2('M14 18q0-4 4-4h28q4 0 4 4v28q0 4-4 4H18q-4 0-4-4z', '#2c3350', '#1a2140') + '<path d="M20 20h24v24H20z" fill="#e4567a"/><path d="M23 33h5l3-7 4 12 3-5h4" fill="none" stroke="#fff" stroke-width="3"/>',
  water: g2('M20 22q0-6 6-8V8h12v6q6 2 6 8v32q0 6-6 6H26q-6 0-6-6z', '#8fe9ff', '#4fb9e6') + '<path d="M25 2h14v8H25z" fill="#3a7bbd"/><path d="M20 30h24v14H20z" fill="#fff"/>',
  note: g2('M12 6h36q4 0 4 4v44q0 4-4 4H12z', '#c4854f', '#8c5634') + '<path d="M20 16h24v12H20z" fill="#fff0c9"/><path d="M12 6h5v52h-5z" fill="#6f4a35"/>',
  towel: g2('M10 14h44v36H10z', '#ff9db0', '#d66a85') + '<path d="M10 20h44v5H10zM10 40h44v5H10z" fill="#fff"/>',
  pen: g2('M40 6 56 20 26 52 10 57 14 40z', '#5ecbf4', '#3a7bbd') + '<path d="M10 57l4-17 12 12z" fill="#ffd9a8"/>',
  look: '<path d="M4 32Q32 2 60 32 32 62 4 32z" fill="#fff6de"/><circle cx="32" cy="32" r="13" fill="#3a8fc4"/><circle cx="32" cy="32" r="6" fill="#1a2140"/><circle cx="37" cy="27" r="4" fill="#fff"/>',
  gas: g2('M18 10h28q5 0 5 5v40q0 5-5 5H18q-5 0-5-5V15q0-5 5-5z', '#ffc52e', '#d28a18') + '<path d="M19 17h26v17H19z" fill="#1f4a4a"/><path d="M22 27h5l3-6 4 10 3-4h5" fill="none" stroke="#8dfcc3" stroke-width="3"/><circle cx="25" cy="46" r="5" fill="#ff5a4d"/><circle cx="39" cy="46" r="5" fill="#2c3350"/><path d="M28 2h8v10h-8z" fill="#5d6c8c"/>',
  temp: '<path d="M25 10q0-7 7-7t7 7v28q8 5 8 12 0 12-15 12T17 50q0-7 8-12z" fill="#f4f7fb"/><path d="M29 20h6v20q7 3 7 10 0 7-10 7t-10-7q0-7 7-10z" fill="#ff5a4d"/>',
  book: g2('M8 12q12-6 24 0 12-6 24 0v42q-12-6-24 0-12-6-24 0z', '#fff0c9', '#dcc08c') + '<path d="M30 12h4v42h-4z" fill="#8c5634"/><path d="M14 22h12v4H14zM14 31h12v4H14zM38 22h12v4H38zM38 31h12v4H38z" fill="#b98f55"/>',
  heart: g2('M32 58C4 38 4 24 8 16c6-10 20-9 24 2 4-11 18-12 24-2 4 8 4 22-24 42z', '#ff6b7e', '#d23f5e'),
  star: g2('M32 4l8 18 20 2-15 13 5 21-18-11-18 11 5-21L4 24l20-2z', '#ffd23f', '#e59a1a'),
  ban: '<circle cx="32" cy="32" r="24" fill="none" stroke="#fff" stroke-width="9"/><path d="M16 16l32 32" stroke="#fff" stroke-width="9"/>',
  door: g2('M12 6h40v54H12z', '#93a5c4', '#5f7194') + '<path d="M20 14h24v46H20z" fill="#47c98a"/><circle cx="38" cy="38" r="3" fill="#ffe27a"/>',
  jump: '<path d="M32 6 54 32H42v14H22V32H10z" fill="#5ff0ff"/><path d="M14 52h36v7H14z" fill="#3a7bbd"/>',
  bulb: '<path d="M32 4q20 0 20 20 0 10-9 18v6H21v-6q-9-8-9-18Q12 4 32 4z" fill="#ffe27a"/><path d="M22 51h20v5H22zM26 58h12v4H26z" fill="#93a5c4"/>',
  pause: '<path d="M14 10h13v44H14zM37 10h13v44H37z" fill="#fff"/>',
  call: g2('M8 24q24-26 48 0l-6 12-12-4v-6H26v6l-12 4z', '#ff5a4d', '#c23a3f') + '<path d="M18 38h28l6 20H12z" fill="#ff8a7d"/><circle cx="32" cy="48" r="6" fill="#fff"/>',
  ok: '<circle cx="32" cy="32" r="28" fill="#2fbf7c"/><path d="M17 33l11 11 20-23" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>',
  warn: '<path d="M32 4 62 58H2z" fill="#ff5a4d" stroke="#ff5a4d" stroke-width="4" stroke-linejoin="round"/><path d="M28 22h8l-2 19h-4zM28 45h8v8h-8z" fill="#fff"/>',
  gem: g2('M20 8h24l14 16-26 34L6 24z', '#5ff0ff', '#2f9fe0') + '<path d="M20 8l12 16L44 8M6 24h52" fill="none" stroke="#d6fbff" stroke-width="3"/>',
  lock: '<path d="M20 30V20q0-12 12-12t12 12v10" fill="none" stroke="#93a5c4" stroke-width="7"/>' + g2('M12 28h40v30H12z', '#93a5c4', '#5f7194')
};
const ic = (k, s = 40) => `<svg width="${s}" height="${s}" viewBox="0 0 64 64" aria-hidden="true">${IC[k]}</svg>`;
const bgp = (c, a, b, d) => { c.fillStyle = a; c.fillRect(0, 0, 200, 150); poly(c, [[14, 66], [84, 16], [192, 34], [176, 108], [44, 118]], b); c.fillStyle = d; c.fillRect(0, 126, 200, 24); };
const NAVY = ['#2f4a6e', '#3c5f8a', '#1b2a49'], WARM = ['#5a3a52', '#75485f', '#2b1c36'], REDD = ['#6b2f46', '#8a3c55', '#361a2e'], TEAL = ['#1f5f6b', '#2a7c86', '#143a47'], VIO = ['#453d86', '#5a50a5', '#25215a'];
const lbl = (c, s, x, y, z, f = '#fff') => { c.fillStyle = f; c.font = '800 ' + z + 'px "Baloo 2",sans-serif'; c.textAlign = 'center'; c.fillText(s, x, y); };
function dev(c, x, y, s, scr = '#8dfcc3') { c.save(); c.translate(x, y); c.scale(s, s); two(c, 'M-20,-30 Q-20,-36 -14,-36 L14,-36 Q20,-36 20,-30 L20,30 Q20,36 14,36 L-14,36 Q-20,36 -20,30Z', '#ffc52e', '#d28a18', 9); rr(c, -13, -28, 26, 22, 4, '#1f3f46'); rr(c, -10, -25, 20, 16, 3, scr); ell(c, -8, 8, 5, 5, '#ff5a4d'); ell(c, 8, 8, 5, 5, '#2c3350'); rr(c, -10, 20, 20, 6, 3, '#a56a14'); c.restore(); }
function fanP(c, x, y, r, t, cov, on) { ell(c, x, y, r, r, '#b83c3c'); ell(c, x, y, r * .84, r * .84, '#2a2140'); c.save(); c.translate(x, y); c.rotate(on ? t * 12 : .5); for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); ell(c, 0, r * .42, r * .2, r * .38, '#ffd1c2'); } c.restore(); ell(c, x, y, r * .16, r * .16, '#ff6f52'); if (cov) { c.save(); c.beginPath(); c.arc(x, y, r * .86, 0, 7); c.clip(); two2(c, x - r, y - r, r * 2, r * 2 * cov, '#9db4cc', '#6b80a0'); c.restore(); } }
const gust = (c, x, y, t, n = 3, f = '#d9f6ff', dir = 1) => { c.strokeStyle = f; c.lineWidth = 5; c.lineCap = 'round'; for (let i = 0; i < n; i++) { const p = (t * .9 + i / n) % 1; c.globalAlpha = Math.sin(p * Math.PI); c.beginPath(); c.moveTo(x + dir * p * 60, y + i * 20); c.quadraticCurveTo(x + dir * (p * 60 + 14), y - 7 + i * 20, x + dir * (p * 60 + 30), y + i * 20); c.stroke(); } c.globalAlpha = 1; };
const puff = (c, x, y, t, col, n = 9, w = 80, h = 40) => { for (let i = 0; i < n; i++) ell(c, x + (rnd(i) - .5) * w + Math.sin(t * 1.3 + i) * 6, y + (rnd(i + 20) - .5) * h + Math.cos(t * 1.1 + i * 2) * 5, 15 + rnd(i + 7) * 10, 12 + rnd(i + 3) * 7, col); };
const spark = (c, x, y, t, r = 13) => { const k = .7 + Math.abs(Math.sin(t * 9)) * .5; c.save(); c.translate(x, y); c.rotate(t * 2); poly(c, Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8, q = r * k * (i % 2 ? .4 : 1.2); return [Math.cos(a) * q, Math.sin(a) * q]; }), '#ffce2e'); ell(c, 0, 0, r * .35, r * .35, '#fff'); c.restore(); };
const pick2 = (c, x, y, a) => { c.save(); c.translate(x, y); c.rotate(a); rr(c, -4, -44, 8, 62, 3, '#b8733f'); two(c, 'M-34,-34 Q0,-62 34,-34 Q0,-48 -34,-34Z', '#d6e0ec', '#8fa3bf', 12); c.restore(); };
const ban = (c, x, y, r, t) => { const k = 1 + Math.sin(t * 5) * .04; c.strokeStyle = '#ff4a3d'; c.lineWidth = r * .2; c.beginPath(); c.arc(x, y, r * k, 0, 7); c.moveTo(x - r * .7 * k, y - r * .7 * k); c.lineTo(x + r * .7 * k, y + r * .7 * k); c.stroke(); };
const arrow = (c, x, y, d, f) => poly(c, [[x, y - 8], [x + d * 26, y - 8], [x + d * 26, y - 20], [x + d * 50, y], [x + d * 26, y + 20], [x + d * 26, y + 8], [x, y + 8]], f);
const molec = (c, s, f, up, t, bad) => { for (let i = 0; i < 9; i++) { const y = up > 0 ? 26 + rnd(i) * 30 : up < 0 ? 96 + rnd(i) * 24 : 24 + rnd(i) * 92; ell(c, 20 + i * 20 + Math.sin(t * 2 + i) * 6, y + Math.cos(t * 2.4 + i * 2) * 5, 9, 9, f); } two(c, 'M52,54 Q52,46 60,46 L140,46 Q148,46 148,54 L148,94 Q148,102 140,102 L60,102 Q52,102 52,94Z', bad ? '#ff5a4d' : f, bad ? '#c23a3f' : '#2a7c86', 14); lbl(c, s, 100, 87, 36); if (up) poly(c, up > 0 ? [[164, 44], [180, 66], [148, 66]] : [[164, 122], [180, 100], [148, 100]], '#fff'); };
