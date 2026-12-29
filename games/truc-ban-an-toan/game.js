// Luật chơi và màn hình của Trực ban An toàn.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const ui = $('#ui'), pop = $('#pop'), RM = matchMedia('(prefers-reduced-motion:reduce)').matches;
const KEY = 'truc-ban-an-toan', SV = Object.assign({ st: [0, 0, 0, 0, 0], snd: 1, best: 0, name: '', pace: 1, learn: 0, tut: {} }, (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })());
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(SV)); } catch (e) {} };
SND.set(!!SV.snd);
const LM = () => [1.6, 1, .6][SV.pace]; // nhịp chơi: thong thả, vừa, nhanh (nhân vào mọi giới hạn thời gian)
const R = (a, b) => a + Math.random() * (b - a), RI = (a, b) => Math.floor(R(a, b + 1)), any = a => a[RI(0, a.length - 1)], mix = a => { a = a.slice(); for (let i = a.length - 1; i; i--) { const j = RI(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- Đồng hồ của game: dừng khi mở hộp thoại ---------- */
let T = 0, G = 0, paused = false, timers = [], waiter = null, live = null, S = null, page = '';
const sleep = s => new Promise(r => timers.push([G + s, r]));
const wait = () => new Promise(r => { waiter = r; lock(false); });
const act = (k, v) => { if (!waiter) return false; const w = waiter; waiter = null; w([k, v]); return true; };
const never = () => new Promise(() => {});
function wipe() { timers = []; waiter = null; live = null; paused = false; pop.innerHTML = ''; const c = $('#coach'); if (c) c.remove(); glow(0); SND.mood(0); }

/* ---------- Khung vẽ ---------- */
const draws = new Map(); // canvas -> hàm vẽ(c, w, h, t)
function fit(cv) { const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2), w = Math.round(cv.clientWidth * d), h = Math.round(cv.clientHeight * d); if (!r.width) return 0; if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } return d; }
function reg(cv, fn) { draws.set(cv, fn); }
const pics = r => $$('canvas[data-pic]', r).forEach(cv => reg(cv, (c, w, h, t) => { const s = Math.max(w / 200, h / 150); c.translate((w - 200 * s) / 2, (h - 150 * s) / 2); c.scale(s, s); c.beginPath(); c.rect(0, 0, 200, 150); c.clip(); PIC[cv.dataset.pic](c, t); }));
const pic = k => `<canvas class="pic" data-pic="${k}" aria-hidden="true"></canvas>`;
const faces = r => $$('canvas[data-face]', r).forEach(cv => reg(cv, (c, w, h, t) => { const s = h / 118; drawChar(c, w / 2 - 4 * s, h + 38 * s, s, { k: cv.dataset.face, t, shock: cv.dataset.mood === 'shock', happy: cv.dataset.mood === 'happy', tilt: cv.dataset.talk ? Math.sin(t * 13) * .05 : 0 }); }));
const fx = $('#fx'), FC = fx.getContext('2d'); let bits = [], shakeT = 0, last = 0;
function burst(x, y, n = 26, cols = ['#ffce2e', '#5dff9b', '#5ff0ff', '#ff6b7e', '#fff']) { if (RM) return; for (let i = 0; i < n; i++) { const a = R(0, 6.3), v = R(120, 520); bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 220, l: R(.5, 1.1), r: R(4, 9), f: any(cols), a: R(0, 6) }); } }
const burstAt = (el, n, cols) => { if (!el) return; const r = el.getBoundingClientRect(); burst(r.x + r.width / 2, r.y + r.height / 2, n, cols); };
const shake = (p = 1) => { if (!RM) shakeT = Math.max(shakeT, .35 * p); try { if (SV.snd && navigator.vibrate) navigator.vibrate(p > 1 ? [60, 40, 60] : 30); } catch (e) {} };
function loop(ms) {
  requestAnimationFrame(loop); const dt = Math.min(.08, (ms - last) / 1000 || 0); last = ms; T += dt;
  if (!paused) { G += dt; for (const x of timers.filter(x => x[0] <= G)) { timers.splice(timers.indexOf(x), 1); x[1](); } if (live) live(dt); if (S && S.alert && !$('.zoom')) tickAlert(dt); }
  for (const [cv, fn] of draws) { if (!cv.isConnected) { draws.delete(cv); continue; } const d = fit(cv); if (!d) continue; const c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, cv.clientWidth, cv.clientHeight); c.save(); fn(c, cv.clientWidth, cv.clientHeight, T * (RM ? .35 : .75)); c.restore(); }
  const d = fit(fx) || 1; FC.setTransform(d, 0, 0, d, 0, 0); FC.clearRect(0, 0, innerWidth, innerHeight); bits = bits.filter(b => (b.l -= dt) > 0); for (const b of bits) { b.vy += 900 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += dt * 9; FC.save(); FC.translate(b.x, b.y); FC.rotate(b.a); FC.globalAlpha = Math.min(1, b.l * 3); FC.fillStyle = b.f; FC.fillRect(-b.r / 2, -b.r / 2, b.r, b.r * .7); FC.restore(); }
  if (shakeT > 0) { shakeT -= dt; const p = Math.max(0, shakeT) * 26; ui.style.transform = shakeT > 0 ? `translate(${R(-p, p)}px,${R(-p, p)}px)` : ''; }
}
const glow = n => { $('#glow').className = ['', 'amber', 'red-on'][n]; };
let tt; function toast(m, bad) { $('#toast').innerHTML = `<div class="${bad ? 'bad' : ''}">${m}</div>`; clearTimeout(tt); tt = setTimeout(() => $('#toast').innerHTML = '', 3200); }
const STAR = (n, s = 22) => `<span class="stars" role="img" aria-label="${n} trên 3 sao">${[0, 1, 2].map(i => `<i class="${i < n ? '' : 'off'}">${ic('star', s)}</i>`).join('')}</span>`;
function show(name, html) { page = name; ui.className = name; ui.innerHTML = html; ui.scrollTop = 0; pics(ui); faces(ui); }
const btn = (id, t, cl = '') => `<button type="button" id="${id}" class="${cl}">${t}</button>`;
const on = (id, f) => { const b = $('#' + id); if (b) b.onclick = e => { SND.start(); SND.go('tap'); f(e); }; };
// Hộp thoại: trả về mã nút được bấm
function box(html, cls = '') { paused = true; pop.innerHTML = `<div class="box ${cls}" role="dialog" aria-modal="true" tabindex="-1">${html}</div>`; pics(pop); faces(pop); $('.box').focus({ preventScroll: true }); return new Promise(r => $$('[data-r]', pop).forEach(b => b.onclick = () => { SND.go('tap'); pop.innerHTML = ''; paused = false; r(b.dataset.r); })); }

/* ---------- Mở đầu, chọn ca ---------- */
function title() {
  wipe(); S = null; const any0 = SV.st.some(Boolean);
  show('title', `<canvas id="tc" aria-hidden="true"></canvas><h1><span>Trực ban</span> <span>An toàn</span></h1><div class="menu">${btn('go', any0 ? 'Chơi tiếp' : 'Vào ca', 'go')}${btn('how', 'Cách chơi')}</div>`);
  reg($('#tc'), drawTitle); const next = () => any0 ? map() : brief(0); on('go', () => SV.learn ? next() : learn(next)); on('how', () => learn(next));
}
function map() {
  wipe(); S = null; const all = SV.st.every(Boolean);
  show('map', `<header><h2>Chọn ca trực</h2>${btn('hm', 'Màn hình đầu')}</header><div class="shifts">${SHIFTS.map((s, i) => { const lk = i && !SV.st[i - 1], nw = !SV.st[i] && !lk; return `<button type="button" class="sh${nw ? ' new' : ''}" data-i="${i}" style="--c:${s.col};--i:${i}" ${lk ? 'disabled' : ''}>${pic(['tem', 'ch1', 'co17', 'jet', 'fan0'][i])}<span><b>Ca ${i + 1}</b>${s.name}</span>${lk ? `<em>${ic('lock', 44)}</em>` : STAR(SV.st[i], 24)}</button>`; }).join('')}<button type="button" class="sh rnd" id="rnd" style="--c:#c2417a;--i:5" ${all ? '' : 'disabled'}>${pic('dem')}<span><b>Ca ngẫu nhiên</b>${all ? (SV.best ? 'Kỷ lục ' + SV.best + ' phiếu đúng liền' : 'Mỗi lần một khác') : 'Xong 5 ca để mở'}</span>${all ? '' : `<em>${ic('lock', 44)}</em>`}</button></div>${all ? `<p class="mid">${btn('cert', 'Xem chứng nhận', 'go')}</p>` : ''}`);
  $$('.sh[data-i]').forEach(b => b.onclick = () => { SND.start(); SND.go('tap'); brief(+b.dataset.i); }); on('rnd', () => brief(5)); on('hm', title); on('cert', cert);
}
// Ca ngẫu nhiên: lấy 6 phiếu từ cả 5 ca, đổi số cho khác đi
function randomShift() {
  const pool = SHIFTS.flatMap((s, i) => s.slips.map(p => ({ ...p, co: p.co || (i < 2 ? [3, 3, 3].map(() => 4) : p.co) }))), bad = mix(pool.filter(p => p.bad)).slice(0, 4), ok = mix(pool.filter(p => !p.bad)).slice(0, 2);
  const slips = mix(bad.concat(ok)).map(p => { const q = { ...p }; if (q.bad === 'tem') q.tem = RI(8, 19); else if (q.tem < 7) q.tem = RI(1, 7); if (q.bad === 'o2') q.o2 = R(18.4, 19.8); else q.o2 = R(20.1, 20.9); if (q.bad !== 'lech' && q.ch < .5) q.ch = R(.1, .45); q.ch = Math.round(q.ch * 10) / 10; q.o2 = Math.round(q.o2 * 10) / 10; return q; });
  return { name: 'Ca ngẫu nhiên', inc: any(['gas', 'co', 'water', 'fan']), col: '#c2417a', co: 1, rnd: 1, brief: [['lech', 'Phiếu, camera, đầu đo phải khớp'], ['tang', 'Nhìn cả chiều tăng giảm'], ['dem', 'Vào 12 người, ra đủ 12']], slips };
}
function brief(n) {
  wipe(); const sh = n === 5 ? randomShift() : SHIFTS[n];
  show('brief', `<div class="in"><header><canvas class="fc" data-face="hai" aria-hidden="true"></canvas><div><h2>${n === 5 ? sh.name : `Ca ${n + 1}: ${sh.name}`}</h2><p>Hôm nay để ý ba thứ này nhé!</p></div></header><div class="cards">${sh.brief.map(([k, x], i) => `<div style="--i:${i}">${pic(k)}<span>${x}</span></div>`).join('')}</div><ol class="todo"><li>${ic('note', 34)}Soi ${sh.slips.length} phiếu</li><li>${ic('look', 34)}Canh 4 camera</li><li>${ic('warn', 34)}${n ? 'Rút người khi có sự cố' : 'Xử lý 1 sự cố'}</li></ol><p class="mid">${btn('bk', 'Quay lại')}${btn('st', 'Nhận ca', 'go')}</p></div>`);
  on('bk', map); on('st', () => shift(n, sh));
}

/* ---------- Phòng điều khiển ---------- */
const base = () => ({ den: {}, guong: { ch: .3, co: 4 }, cua: {}, cut: { ch: .2, co: 3, d: 6 } });
function room(n, sh) {
  wipe(); S = { n, sh, hearts: 3, wh: 0, miss: [], cams: base(), at: null, i: 0, right: 0, combo: 0, nOk: 0, nNo: 0, nAl: 0, alert: null, hold: false, inc: '' };
  show('play', `<header class="hud"><div id="hearts"></div><div id="prog"></div><b id="clk"></b><button type="button" id="b-book" aria-label="Sổ quy định">${ic('book', 34)}</button><button type="button" id="b-menu" aria-label="Tạm dừng">${ic('pause', 24)}</button></header>
  <div class="desk"><div class="cams">${Object.keys(CAMS).map(k => `<button type="button" class="cam" data-c="${k}" aria-label="Camera ${CAMS[k]}"><canvas></canvas><b>${CAMS[k]}</b><span class="rd"></span><i class="al"></i></button>`).join('')}</div>
  <div class="side"><div class="caller" id="caller"></div><div id="slot"></div><div class="trays" aria-hidden="true"><div><span id="tNo"></span><b>Giữ lại</b></div><div><span id="tOk"></span><b>Đã nhận</b></div></div></div></div>
  <footer class="acts">${[['goi', 'call', 'Gọi điện'], ['nhan', 'ok', 'Nhận phiếu'], ['giu', 'hand', 'Giữ lại'], ['rut', 'run', 'Rút người']].map(([k, i, x]) => `<button type="button" class="${k}" data-a="${k}" disabled>${ic(i, 34)}<span>${x}</span></button>`).join('')}</footer>`);
  $$('.cam').forEach(b => { const k = b.dataset.c; reg($('canvas', b), (c, w, h, t) => drawCam(c, k, w, h, t, camState(k), { at: S.at && S.at[0] === k ? S.at[1] : 0 })); b.onclick = () => tapCam(k, b); });
  $$('.acts button').forEach(b => b.onclick = () => press(b.dataset.a)); on('b-book', book); on('b-menu', menu); hud(); cams();
}
async function shift(n, sh) {
  room(n, sh); await sleep(1.2);
  for (S.i = 0; S.i < sh.slips.length; S.i++) { hud(); await slip(sh.slips[S.i]); }
  hud(); await incident(sh.inc); if (sh.inc !== 'doors') { await evac(sh.inc); await count(sh.inc); } finish();
}
const camState = k => { const s = { ...S.cams[k] }, a = S.alert; if (a && a.cam === k) { if (a.type === 'noise') s.noise = 1; else { s.gasA = a.p; } } s.hot = hotCam(k); if (S.n === 0 && k === 'cut') s.ruler = 0; if (S.power && k !== 'den') s.dim = .5; return s; };
const chOf = k => { const s = S.cams[k], a = S.alert; return a && a.cam === k && a.type === 'gas' ? s.ch + a.p * .6 : s.ch; };
const hotCam = k => S.cams[k].ch != null && (chOf(k) >= LIM.ch1 - .001 || (S.sh.co && S.cams[k].co >= LIM.co1));
function cams() { for (const k in CAMS) { const el = $(`.cam[data-c=${k}]`); if (!el) return; const s = S.cams[k], r = $('.rd', el); let h; if (k === 'den') h = 'Đã vào 12'; else if (k === 'cua') h = s.open ? 'Mở cả hai' : 'Đóng một cửa'; else h = `CH₄ ${fmt(chOf(k))}%` + (S.sh.co ? ` <u></u>CO ${Math.round(s.co)}` : ''); if (r.innerHTML !== h) r.innerHTML = h; el.classList.toggle('hot', !!hotCam(k) || (k === 'cua' && S.inc === 'doors' && !!s.open)); } }
function hud() { heartsOnly(); if (!$('#prog')) return; const t = S.sh.slips.length; $('#prog').innerHTML = S.sh.slips.map((_, i) => `<i class="${i < S.i ? 'd' : i === S.i ? 'c' : ''}"></i>`).join('') + `<i class="w ${S.i >= t ? 'c' : ''}"></i>`; const m = Math.round(S.i / t * 420) + 1320; $('#clk').textContent = String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); }
function lock(v) { $$('.acts button').forEach(b => b.disabled = v); }
function press(k) { SND.start(); if (!waiter || paused) return; SND.go('tap'); if (S.hold && k !== 'giu') hold(false); lock(true); act(k); }
function hold(v) { S.hold = v; ui.classList.toggle('hold', v); const b = $('.giu span'); if (b) b.textContent = v ? 'Xem lại' : 'Giữ lại'; }
function say(who, text, mood = '', talk = 2.2) { const el = $('#caller'); el.innerHTML = `<canvas data-face="${who[1]}" data-mood="${mood}" data-talk="1" aria-hidden="true"></canvas><div class="bub"><b>${who[0]}</b><p>${text}</p></div>`; faces(el); const cv = $('canvas', el); setTimeout(() => cv.dataset.talk = '', talk * 1000); }
const HAI = ['Sư phụ Hải', 'hai'];

function tapCam(k, el) {
  if (paused) return; const a = S.alert;
  if (a && a.cam === k) { a.taps--; SND.go('fix'); burstAt(el, 6, ['#ffce2e', '#fff']); el.classList.remove('knock'); void el.offsetWidth; el.classList.add('knock'); if (a.taps <= 0) { S.alert = null; $('.al', el).innerHTML = ''; el.classList.remove('alert'); toast(a.type === 'noise' ? 'Có hình lại rồi!' : 'Đã báo tổ mở thêm gió!'); cams(); quiet(); } else $('.al span', el).textContent = `Gõ thêm ${a.taps} cái`; return; }
  if (S.hold && waiter) { act('hit', k); return; }
  zoom(k);
}
function zoom(k) {
  SND.go('tap'); pop.innerHTML = `<div class="zoom" role="dialog" aria-label="Camera ${CAMS[k]}"><canvas></canvas><b>${CAMS[k]}</b><span class="rd">${$(`.cam[data-c=${k}] .rd`).innerHTML}</span><button type="button" id="zx">Đóng</button></div>`;
  reg($('.zoom canvas'), (c, w, h, t) => S && drawCam(c, k, w, h, t, camState(k), { at: S.at && S.at[0] === k ? S.at[1] : 0 })); const x = () => { pop.innerHTML = ''; }; $('.zoom').onclick = x; $('#zx').focus();
}
const quiet = () => { if (!S.inc) { glow(S.alert ? 1 : 0); SND.mood(S.alert ? 1 : 0); } };
function spawn(p, at) { const used = [p.p, p.at, ...(p.hit || []), ...Object.keys(p.cam || {})], free = Object.keys(CAMS).filter(k => !used.includes(k)); if (!free.length) return; S.nAl++; const k = at || any(free), g = k === 'cut' || k === 'guong'; S.alert = { cam: k, type: g ? 'gas' : 'noise', p: 0, left: 30 * LM(), tot: 30 * LM(), taps: g ? 1 : 3, snd: 0 }; $(`.cam[data-c=${k}]`).classList.add('alert'); $(`.cam[data-c=${k}] .al`).innerHTML = ic('warn', 34) + `<span>${g ? 'Chạm để báo tổ' : 'Gõ 3 cái'}</span><u><s></s></u>`; quiet(); }
function tickAlert(dt) { const a = S.alert; if (!S.learn) a.left -= dt; a.p = Math.min(1, a.p + dt / 24); if ((a.snd -= dt) < 0) { a.snd = a.left < 6 ? 1.6 : 4; SND.go('alert'); } const tb = $('.alert .al s'); if (tb) tb.style.width = Math.max(0, a.left / a.tot * 100) + '%'; cams(); if (a.left <= 0) { dropAlert(); hurt('quen'); } }
function dropAlert() { if (!S.alert) return; const el = $(`.cam[data-c=${S.alert.cam}]`); S.alert = null; if (el) { el.classList.remove('alert'); $('.al', el).innerHTML = ''; } cams(); quiet(); }

function slipHTML(p) {
  const f = (k, l, v, c = '') => `<button type="button" data-f="${k}" class="${c}"><small>${l}</small><b>${v}</b></button>`;
  return `<div class="slip${p.co ? ' co' : ''}" id="slip"><div class="sl">${f('noi', 'Nơi đo', CAMS[p.p])}${f('ch', 'CH₄', fmt(p.ch) + '%')}${f('o2', 'O₂', fmt(p.o2) + '%')}${f('tem', 'Tem máy đo', p.tem + ' ngày')}${p.co ? `<button type="button" data-f="co" class="ch"><small>CO, 3 lần đo (ppm)</small><canvas aria-hidden="true"></canvas><b class="n">${p.co.join(' → ')}</b></button>` : ''}</div></div>`;
}
async function slip(p) {
  dropAlert(); const who = T_(p.to), cs = base(); cs[p.p] = { ...cs[p.p], ch: p.ch, ...(p.co ? { co: p.co[2] } : {}) }; if (p.at) cs[p.p] = { ...base()[p.p], ch: p.ch }; for (const k in p.cam || {}) Object.assign(cs[k], p.cam[k]); S.cams = cs; S.at = [p.at || p.p, who[1]]; cams();
  $('#slot').innerHTML = ''; $('#caller').innerHTML = `<div class="ringing">${ic('call', 74)}</div>`; SND.go('ring'); await sleep(1.3);
  say(who, p.say, p.mad ? 'shock' : ''); await sleep(1.1); SND.go('slip'); $('#slot').innerHTML = slipHTML(p); if (p.co) reg($('#slip canvas'), (c, w, h) => chart(c, p.co, 4, 5, w - 8, h - 10, '#2a2140'));
  $$('#slip [data-f]').forEach(b => b.onclick = () => { if (paused) return; if (S.hold && waiter) act('hit', b.dataset.f); else { SND.go('tap'); b.classList.remove('knock'); void b.offsetWidth; b.classList.add('knock'); } });
  await sleep(.8); await lesson();
  const plan = !S.learn && S.i >= (S.n === 0 ? 3 : 1) && S.nAl < (S.n >= 4 ? 3 : 2); if (plan && Math.random() < .75) { const i = S.i; sleep(R(9, 16) * LM()).then(() => { if (S && S.i === i && !S.alert && !S.hold && !S.inc && $('#slip') && !S.sealed) spawn(p); }); }
  S.sealed = false; let wrong = 0;
  for (; ;) {
    const [k, v] = await ask();
    if (k === 'goi') { say(who, 'Để xem lại…', '', 1); SND.go('ring'); await sleep(1.7); if (p.reveal) { for (const q in p.reveal) S.cams[q] = { ...base()[q], ch: p.ch, co: p.co ? p.co[2] : 4, ...p.reveal[q] }; SND.go('fix'); burstAt($(`.cam[data-c=${Object.keys(p.reveal)[0]}]`), 14); cams(); } say(who, p.call, p.bad ? 'shock' : 'happy'); }
    if (k === 'rut') { say(HAI, 'Chưa có sự cố, chưa cần rút người.'); }
    if (k === 'nhan') { S.sealed = true; dropAlert(); if (!p.bad) { await seal('NHẬN', 1); good(p); await after('Phiếu khớp hết', 1); break; } markBad(p); await hurt(p.bad, 'Phiếu này sai ở đây'); await seal('GIỮ LẠI', 0); break; }
    if (k === 'giu') { hold(!S.hold); continue; }
    if (k === 'hit') { lock(true); if (!S.hold) continue;
      if (!p.bad) { hold(false); S.sealed = true; S.wh++; SND.go('bad'); dropAlert(); say(HAI, 'Phiếu này đúng mà!'); await sleep(1.2); await seal('NHẬN', 1); await after('Phiếu không sai, mất một sao', 0); break; }
      if (p.hit.includes(v)) { hold(false); S.sealed = true; dropAlert(); clearTutor(); markBad(p); const el = $(`#slip [data-f=${v}]`) || $(`.cam[data-c=${v}]`); burstAt(el, 24); SND.go('ok'); await seal('GIỮ LẠI', 0); good(p); await after(WHY[p.bad][0], 1); break; }
      SND.go('bad'); const el = $(`#slip [data-f=${v}]`) || $(`.cam[data-c=${v}]`); el.classList.remove('nope'); void el.offsetWidth; el.classList.add('nope'); if (++wrong >= 2) { hintAt(p.hit[0]); toast('Nhìn chỗ đang sáng xem!', 1); } else toast('Chỗ này không sai', 1); }
  }
  hold(false); dropAlert(); await sleep(.25); const s = $('#slip'); if (s) s.classList.add(p.bad ? 'outL' : 'outR'); await sleep(.4); S[p.bad ? 'nNo' : 'nOk']++; trays(); SND.go('step'); await sleep(.6); clearTutor(); $$('.cam.bad').forEach(e => e.classList.remove('bad'));
}
const T_ = k => CREW[k];
function good(p) { S.right++; S.combo++; if (S.sh.rnd) S.run = (S.run || 0) + 1; if (S.combo > 1) SND.go('count', S.combo * 2); say(T_(p.to), p.bad ? any(['Ơ… để tôi sửa lại!', 'Tinh mắt ghê!', 'Thôi chết, đo lại liền!']) : any(['Cảm ơn nha!', 'Vào việc thôi!', 'Nhận lệnh!']), p.bad ? 'shock' : 'happy'); }
function trays() { for (const [id, n, r] of [['#tNo', S.nNo, 1], ['#tOk', S.nOk, 0]]) { const e = $(id); if (e) e.innerHTML = Array.from({ length: n }, (_, i) => `<i class="${r ? 'no' : 'ok'}" style="--y:${i * -9}px;--r:${(rnd(i + r * 9) - .5) * 14}deg"></i>`).join(''); } }
async function seal(t, ok) { const s = $('#slip'); if (!s) return; const e = document.createElement('div'); e.className = 'seal ' + (ok ? 'ok' : 'no'); e.textContent = t; s.append(e); await sleep(.13); SND.go('stamp'); shake(.5); burstAt(e, 10, ok ? ['#5ddf9b', '#fff'] : ['#ff5a4d', '#fff']); await sleep(1.1); }
function markBad(p) { p.hit.forEach(h => { const e = $(`#slip [data-f=${h}]`) || $(`.cam[data-c=${h}]`); if (e) e.classList.add('bad'); }); }
const hintAt = h => { const e = $(`#slip [data-f=${h}]`) || $(`.cam[data-c=${h}]`); if (e) e.classList.add('hint'); };
const clearTutor = () => $$('.hint').forEach(e => e.classList.remove('hint'));
// Dải kết quả thay chỗ 4 nút: người chơi tự bấm sang phiếu sau, không bị giục
function after(t, ok) {
  lock(true); ui.classList.add('done'); const e = document.createElement('div'), end = S.i + 1 >= S.sh.slips.length; e.className = 'after ' + (ok ? 'ok' : 'no');
  e.innerHTML = `<p><b>${ok ? (S.combo > 1 ? 'Chuẩn x' + S.combo + '!' : 'Đúng rồi!') : 'Nhầm rồi!'}</b><span>${t}</span></p><button type="button" class="go">${end ? 'Tiếp tục' : 'Phiếu tiếp theo'}</button>`; ui.append(e); const b = $('button', e); b.focus({ preventScroll: true });
  return new Promise(r => b.onclick = () => { if (paused) return; SND.go('tap'); e.remove(); ui.classList.remove('done'); r(); });
}
// Thẻ giải thích trước mỗi việc mới, đồng hồ chỉ chạy sau khi bấm Bắt đầu
async function task(k) {
  const n = SV.tut[k] || 0; if (n >= 2) { toast(TASK[k][0]); return sleep(1.5); } SV.tut[k] = n + 1; save();
  await box(`<div class="why">${pic(TASK[k][2])}<div><h3>${TASK[k][0]}</h3><p>${TASK[k][1]}</p></div></div><p class="mid"><button type="button" class="go" data-r="1">Bắt đầu</button></p>`);
}

/* ---------- Hướng dẫn: chiếu sáng từng chỗ, sư phụ Hải chỉ việc ---------- */
// sel: các chỗ cần sáng; hand = 1 thì phải bấm đúng chỗ đó mới đi tiếp
function coach(sel, text, hand) {
  paused = true; $('#toast').innerHTML = ''; const e = document.createElement('div'); e.id = 'coach';
  e.innerHTML = `<svg aria-hidden="true"><path fill-rule="evenodd"/></svg><div class="tip" role="dialog" aria-label="Hướng dẫn"><canvas class="fc" data-face="hai" aria-hidden="true"></canvas><p>${text}</p><div><button type="button" class="skip">Bỏ qua</button>${hand ? '' : '<button type="button" class="go">Tiếp</button>'}</div></div>${hand ? '<svg class="ptr" viewBox="-14 -6 54 70" aria-hidden="true"><path d="M-3,2 Q4,-6 10,2 L12,24 L28,28 Q36,32 34,42 L30,60 L6,60 L-10,40 Q-12,30 -2,36Z" fill="#ffdfb3" stroke="#2a2140" stroke-width="3" stroke-linejoin="round"/></svg>' : ''}`;
  document.body.append(e); faces(e); const tip = $('.tip', e), els = sel.map(q => $(q)).filter(Boolean); let holes = [];
  const place = () => {
    const W = innerWidth, H = innerHeight; holes = els.map(x => { const q = x.getBoundingClientRect(); return [q.left - 6, q.top - 6, q.width + 12, q.height + 12]; });
    $('path', e).setAttribute('d', `M0,0H${W}V${H}H0Z` + holes.map(([x, y, w, h]) => { const r = 14; return `M${x + r},${y}h${w - 2 * r}q${r},0 ${r},${r}v${h - 2 * r}q0,${r} ${-r},${r}h${2 * r - w}q${-r},0 ${-r},${-r}v${2 * r - h}q0,${-r} ${r},${-r}z`; }).join(''));
    const w = tip.offsetWidth, h = tip.offsetHeight, [hx, hy, hw, hh] = holes[0]; let best = [1e12, 0, 0];
    for (let y = 10; y <= Math.max(10, H - h - 10); y += 10) for (const x of [10, (W - w) / 2, W - w - 10, Math.max(10, Math.min(W - w - 10, hx + hw / 2 - w / 2))]) { let v = Math.hypot(x + w / 2 - hx - hw / 2, y + h / 2 - hy - hh / 2); for (const [a, b, m, n] of holes) v += 40 * Math.max(0, Math.min(x + w + 8, a + m) - Math.max(x - 8, a)) * Math.max(0, Math.min(y + h + 8, b + n) - Math.max(y - 8, b)); if (v < best[0]) best = [v, x, y]; }
    tip.style.left = best[1] + 'px'; tip.style.top = best[2] + 'px'; if (hand) { const p = $('.ptr', e); p.style.left = hx + hw * .74 + 'px'; p.style.top = Math.min(hy + hh * .5, H - 58) + 'px'; }
  };
  place(); addEventListener('resize', place); (hand ? els[0] : $('.go', e)).focus({ preventScroll: true });
  return new Promise(r => {
    const end = () => { removeEventListener('resize', place); e.remove(); paused = false; r(); };
    $('.skip', e).onclick = ev => { ev.stopPropagation(); removeEventListener('resize', place); SND.go('tap'); S.bye(); };
    if (hand) e.onclick = ev => { if (holes.some(([x, y, w, h]) => ev.clientX > x && ev.clientX < x + w && ev.clientY > y && ev.clientY < y + h)) { end(); els[0].click(); } else { tip.classList.remove('nope'); void tip.offsetWidth; tip.classList.add('nope'); } };
    else $('.go', e).onclick = () => { SND.go('tap'); end(); };
    if (hand) els[0].addEventListener('keydown', ev => { if (e.isConnected && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); end(); els[0].click(); } });
  });
}
async function lesson() {
  if (!S.learn) return; const L = LEARN.steps[S.i]; for (const [q, x] of L) await coach(q, x);
}
function ask() { const w = wait(); if (S.learn) { const [q, x] = LEARN.acts[S.i][S.hold ? 1 : 0]; coach(q, x, 1); } return w; }
async function learn(then) {
  room(0, LEARN); S.learn = 1; const me = S; S.bye = () => { SV.learn = 1; save(); wipe(); S = null; then(); };
  await sleep(1); for (const [q, x] of LEARN.start) await coach(q, x);
  for (S.i = 0; S.i < LEARN.slips.length; S.i++) { hud(); await slip(LEARN.slips[S.i]); }
  $('#slot').innerHTML = ''; $('#caller').innerHTML = ''; hud(); S.cams = base(); S.at = null; cams(); spawn({}, 'den'); await sleep(.8); await coach(['.cam[data-c=den]'], LEARN.alert, 1);
  while (S.alert) await sleep(.3); await sleep(1.4); for (const [q, x] of LEARN.end) await coach(q, x);
  if (S !== me) return; SND.go('win'); burst(innerWidth / 2, innerHeight / 3, 60);
  await box(`<div class="mid"><canvas class="fc" data-face="hai" data-mood="happy" aria-hidden="true"></canvas></div><h3 class="ctr">Bạn trực ban được rồi!</h3><p class="mid"><button type="button" class="go" data-r="1">Vào việc</button></p>`); S.bye();
}

/* ---------- Mất tim, hết tim ---------- */
async function hurt(code, head = '') {
  S.hearts--; if (S.sh.rnd) { SV.best = Math.max(SV.best, S.run || 0); S.run = 0; } S.miss.push(code); S.combo = 0; SND.go('bad'); shake(1.4); hud(); const h = $$('#hearts i')[S.hearts]; burstAt(h, 18, ['#ff6b7e', '#d23f5e']); const w = WHY[code];
  if (S.hearts <= 0) { paused = true; await new Promise(r => setTimeout(r, 700)); dead(); return never(); }
  await box(`<div class="why">${pic(code)}<div>${head ? `<small>${head}</small>` : ''}<h3>${w[0]}</h3><p>${w[1]}</p>${w[2] ? `<small>${w[2]}</small>` : ''}</div></div><p class="mid"><button type="button" class="go" data-r="1">Nhớ rồi</button></p>`);
}
function dead() {
  const { n, sh, miss } = S; wipe(); const m = [...new Set(miss)];
  show('res dead', `<div class="in"><canvas class="fc" data-face="hai" aria-hidden="true"></canvas><h2>Hết tim rồi!</h2><p>Sư phụ Hải tua lại camera, xem chỗ đã bỏ sót nhé.</p><div class="mem">${m.map((k, i) => `<div style="--i:${i}">${pic(k)}<b>${WHY[k][0]}</b><span>${WHY[k][1]}</span></div>`).join('')}</div><p class="mid">${btn('bk', 'Chọn ca')}${btn('ag', 'Chơi lại ca', 'go')}</p></div>`);
  on('bk', map); on('ag', () => shift(n, n === 5 ? randomShift() : sh));
}

/* ---------- Sự cố ---------- */
function gauge(html) { $('#slot').innerHTML = `<div class="gauge">${html}</div>`; }
async function incident(kind) {
  dropAlert(); S.at = null; S.cams = base(); cams(); S.inc = kind; S.cams = base(); const I = INC[kind], cs = S.cams[I.cam]; $('#slot').innerHTML = ''; $('#caller').innerHTML = ''; await sleep(.8); await task(kind);
  const bar = `<div class="tm"><i id="tm"></i></div>`; let left = 0, tot = 1, onEnd = null;
  const clock = (s, f) => { left = tot = s * LM(); onEnd = f; }, tickClock = dt => { if (left > 0) { left -= dt; const e = $('#tm'); if (e) e.style.width = Math.max(0, left / tot * 100) + '%'; if (left <= 0 && onEnd) onEnd(); } };
  if (kind === 'doors') {
    cs.open = 1; cams(); glow(1); SND.mood(1); SND.go('alert'); shake(.6); say(HAI, I.say, 'shock'); gauge(`<h3>Gió đi tắt mất rồi!</h3>${pic('cua')}${bar}`); pics($('#slot')); let snd = 0; live = dt => { tickClock(dt); if ((snd -= dt) < 0) { snd = 3.6; SND.go('alert'); } }; clock(40, () => act('late'));
    for (; ;) { const [k] = await wait(); if (k === 'goi') break; if (k === 'late') { await hurt('cuacham'); clock(40, () => act('late')); } else say(HAI, 'Gọi điện, bảo đóng một cửa!', 'shock'); }
    lock(true); live = null; SND.go('ring'); say(T_('tg'), 'Đóng cửa nào đây?', 'shock'); await sleep(1.6); await doors(); glow(0); SND.mood(0); S.inc = ''; toast('Gió thổi lại rồi!'); say(T_('tg'), 'Đã đóng một cửa, gió về rồi!', 'happy'); $('#slot').innerHTML = ''; await sleep(3); return;
  }
  const red = () => { glow(2); SND.mood(2); SND.go('siren'); shake(1.6); $('.rut').classList.add('hint'); say(HAI, I.red, 'shock'); };
  let snd = 0, hot = 0;
  if (I.unit) {
    let v = I.from, sp = (I.to - I.from) / 28 / LM(); const key = kind === 'gas' ? 'ch' : 'co'; cs[key] = v; say(HAI, I.say, 'shock'); SND.go('alert'); glow(1); SND.mood(1);
    gauge(`<h3>${I.unit}</h3><b id="gv"></b><div class="lv"><i id="lv"></i><s style="left:${kind === 'gas' ? 70 : 59}%"></s></div><small><span>Báo động ${fmt(I.warn, I.dec)}${I.suf}</span><span>Rút người ${fmt(I.to, I.dec)}${I.suf}</span></small>${bar}`);
    live = dt => { if (v < I.to) { v = Math.min(I.to, v + sp * dt); cs[key] = v; if (kind === 'gas') cs.gasA = Math.max(0, (v - .5) * 2); else cs.smoke = (v - 8) / 9; const g = $('#gv'), l = $('#lv'); if (g) { g.textContent = fmt(v, I.dec) + I.suf; g.className = v >= I.warn ? 'w' : ''; } if (l) l.style.width = v / I.to * 100 + '%'; cams(); if ((snd -= dt) < 0) { snd = v >= I.warn ? 2.4 : 4; SND.go('alert'); } if (v >= I.to) act('max'); } else tickClock(dt); };
    for (; ;) { const [k] = await wait(); if (k === 'rut') break; if (k === 'goi') { say(T_('tg'), I.call, 'shock'); sp *= .8; if (v >= I.to && !hot) act('max'); } else if (k === 'max') { hot = 1; if (kind === 'gas') { S.power = 1; SND.go('power'); } red(); if (kind === 'gas') $('#gv').className = 'r'; clock(20, () => act('late')); } else if (k === 'late') { await hurt('cham'); clock(20, () => act('late')); } else say(HAI, 'Phiếu để sau. Nhìn số kìa!', 'shock'); if (v >= I.to && !hot) { hot = 1; if (kind === 'gas') S.power = 1; red(); clock(20, () => act('late')); } }
  } else {
    if (kind === 'fan') { let r = 0, f = 1; SND.go('fan'); say(T_('dl'), 'Nghe quạt lạ lắm…', 'shock'); live = dt => { f = Math.max(0, f - dt / 4.6); r += dt * 16 * f; cs.rot = r; cs.fan = f; }; await sleep(5); live = null; cs.fan = 0; S.power = 1; SND.go('power'); } else { cs.sweat = 1; cs.crumb = 1; say(T_('dl'), 'Gương lò kêu răng rắc!', 'shock'); shake(.7); SND.go('alert'); glow(1); await sleep(3.6); cs.jet = 1; cs.sweat = 0; SND.go('water'); }
    red(); gauge(`<h3>${kind === 'fan' ? 'Quạt dừng' : 'Bục nước'}</h3>${pic(kind === 'fan' ? 'fan0' : 'jet')}${bar}`); pics($('#slot')); clock(20, () => act('late')); live = dt => { tickClock(dt); if ((snd -= dt) < 0) { snd = 3.6; SND.go(kind === 'water' ? 'water' : 'siren'); } };
    for (; ;) { const [k] = await wait(); if (k === 'rut') break; if (k === 'goi') say(T_('dl'), I.call, 'shock'); else if (k === 'late') { await hurt('cham'); clock(20, () => act('late')); } else say(HAI, 'Bỏ phiếu đó đi! Người trước!', 'shock'); }
  }
  live = null; lock(true); clearTutor(); glow(2); SND.mood(2); SND.go('siren'); shake(1); burstAt($('.rut'), 40, ['#ff5a4d', '#ffce2e', '#fff']); toast('Rút người!', 1); await sleep(1.8);
}
function doors() {
  return new Promise(done => {
    pop.innerHTML = `<div class="zoom big" role="dialog" aria-label="Chọn cửa để đóng"><canvas></canvas><b>Chạm một cửa để đóng</b><div class="dr"><button type="button" aria-label="Đóng cửa bên trái"></button><button type="button" aria-label="Đóng cửa bên phải"></button></div></div>`;
    const st = { open: 1 }; reg($('.zoom canvas'), (c, w, h, t) => drawCam(c, 'cua', w, h, t, st));
    $$('.dr button').forEach((b, i) => b.onclick = async () => { $('.dr').remove(); SND.go('door'); st.closing = i; st.ck = .3; await sleep(.35); st.ck = 1; shake(.8); burstAt($('.zoom'), 26); SND.go('ok'); await sleep(1); st.open = 0; pop.innerHTML = ''; S.cams.cua = {}; cams(); done(); });
  });
}

/* ---------- Vuốt đường thoát ---------- */
async function evac(kind) {
  const M = MAPS[kind], E = new Set(M.e.flatMap(e => [e, e[1] + e[0]])), hz = e => M.hz[e] || M.hz[e[1] + e[0]]; const st = { path: [], done: [], ptr: null, run: null };
  ui.classList.remove('hold'); const keep = S; page = 'evac'; ui.className = 'evac';
  ui.innerHTML = `<header class="hud"><div id="hearts"></div><h2>Vuốt theo biển xanh</h2></header><div class="mapw"><canvas id="mc" tabindex="0" aria-label="Sơ đồ đường lò. Dùng phím mũi tên để chọn đường."></canvas></div><div class="tm big"><i id="tm"></i></div>`; heartsOnly();
  const cv = $('#mc'), sc = () => Math.min(cv.clientWidth / 360, cv.clientHeight / 280), off = () => [(cv.clientWidth - 360 * sc()) / 2, (cv.clientHeight - 280 * sc()) / 2]; reg(cv, (c, w, h, t) => { const o = off(); c.translate(...o); c.scale(sc(), sc()); drawMap(c, M, st, t); });
  st.path = [M.go[0]]; const tot = 60 * LM(); let left = tot, fin; const doneP = new Promise(r => fin = r);
  const add = n => { const p = st.path, l = p.at(-1); if (l === 'x') return; if (p.at(-2) === n) { p.pop(); SND.go('tap'); return; } if (!E.has(l + n) || p.includes(n)) return; const z = hz(l + n); if (z) { SND.go('bad'); shake(1); left -= 4; st.lockT = T + .6; st.path = [st.path[0]]; toast({ gas: 'Lối này đầy khí!', smoke: 'Lối này có khói!', water: 'Lối này ngập rồi!', end: 'Lối cụt!' }[z], 1); return; } p.push(n); SND.go('count', p.length * 2); if (n === 'x') { SND.go('ok'); st.done.push(p); const g = M.go.find(q => !st.done.some(d => d[0] === q)); if (g) { st.path = [g]; toast('Còn một tổ nữa!'); } else { st.path = []; fin(); } } };
  const near = e => { if (st.run) return; const r = cv.getBoundingClientRect(), o = off(), x = (e.clientX - r.x - o[0]) / sc(), y = (e.clientY - r.y - o[1]) / sc(); st.ptr = [x, y]; if (st.lockT > T || !st.path.length) return; const l = st.path.at(-1); for (const k in M.n) if (k !== l && Math.hypot(M.n[k][0] - x, M.n[k][1] - y) < 34) { add(k); break; } if (!st.path.length) return; const p = M.n[st.path.at(-1)]; for (const e2 in M.hz) { if (M.hz[e2] === 'end') continue; const [a, b] = [e2[0], e2[1]], cur = st.path.at(-1); if (cur !== a && cur !== b) continue; const q = M.n[cur === a ? b : a], d = Math.hypot(q[0] - p[0], q[1] - p[1]), u = ((x - p[0]) * (q[0] - p[0]) + (y - p[1]) * (q[1] - p[1])) / d / d, off2 = Math.abs((x - p[0]) * (q[1] - p[1]) - (y - p[1]) * (q[0] - p[0])) / d; if (u > .5 && u < 1.1 && off2 < 16) { add(cur === a ? b : a); break; } } };
  let dn = false; cv.onpointerdown = e => { dn = true; try { cv.setPointerCapture(e.pointerId); } catch (x) {} near(e); }; cv.onpointermove = e => dn && near(e); cv.onpointerup = cv.onpointercancel = () => { dn = false; st.ptr = null; };
  cv.onkeydown = e => { const d = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d || !st.path.length) return; e.preventDefault(); const l = st.path.at(-1), p = M.n[l]; const k = Object.keys(M.n).find(k => E.has(l + k) && (M.n[k][0] - p[0]) * d[0] + (M.n[k][1] - p[1]) * d[1] > 30 && Math.abs((M.n[k][0] - p[0]) * d[1]) + Math.abs((M.n[k][1] - p[1]) * d[0]) < 95 && (Math.abs(M.n[k][0] - p[0]) > 30) === !!d[0] || (E.has(l + k) && k === 'x' && d[0] === 1)); if (k) add(k); }; await task('evac'); cv.focus({ preventScroll: true });
  let snd = 0; live = dt => { left -= dt; const e = $('#tm'); if (e) e.style.width = Math.max(0, left / tot * 100) + '%'; if ((snd -= dt) < 0) { snd = 5; SND.go('siren'); } if (left <= 0) { left = tot; hurt('lac').then(() => {}); heartsOnly(); } };
  await doneP; live = null; S = keep; const N = M.n, pos = (path, u) => { const seg = path.map(k => N[k]); let L = 0; const ls = seg.slice(1).map((q, i) => Math.hypot(q[0] - seg[i][0], q[1] - seg[i][1])); L = ls.reduce((a, b) => a + b, 0) * u; for (let i = 0; i < ls.length; i++) { if (L <= ls[i]) { const f = L / ls[i]; return [seg[i][0] + (seg[i + 1][0] - seg[i][0]) * f, seg[i][1] + (seg[i + 1][1] - seg[i][1]) * f]; } L -= ls[i]; } return seg.at(-1); };
  let u = 0; st.run = st.done.map(p => pos(p, 0)); live = dt => { u = Math.min(1, u + dt / 3.4); M.go.forEach((g, i) => st.run[i] = pos(st.done.find(p => p[0] === g), u)); }; await sleep(3.8); live = null; burstAt(cv, 30);
}
function heartsOnly() { const h = $('#hearts'); if (h) h.innerHTML = [0, 1, 2].map(i => `<i class="${i < S.hearts ? '' : 'off'}">${ic('heart', 28)}</i>`).join(''); }

/* ---------- Đếm đèn mũ, tìm người còn thiếu ---------- */
async function count(kind) {
  const miss = kind === 'fan' || kind === 'water' || (S.sh.rnd && Math.random() < .5), N = miss ? 11 : 12; glow(1); SND.mood(1); page = 'cnt'; ui.className = 'cnt';
  ui.innerHTML = `<header class="hud"><div id="hearts"></div><h2>Chạm vào từng người để đếm</h2></header><div class="mapw"><canvas id="cc" tabindex="0" aria-label="Thợ mỏ chạy ra. Bấm phím cách để đếm."></canvas></div><p class="num"><b id="cn">0</b><span>đã ra</span><b>12</b><span>đã vào</span></p><p class="mid" id="cq"></p>`; heartsOnly();
  const ks = ['w1', 'w2', 'hero', 'w3'], men = Array.from({ length: N }, (_, i) => ({ i, k: ks[i % 4], x: -30 - i * 46 - R(0, 16), tx: 326 - (i % 6) * 42 - (i < 6 ? 0 : 20), y: i < 6 ? 158 : 214, ok: 0, hop: 0 })), st = { men }; const cv = $('#cc'), sc = () => Math.min(cv.clientWidth / 360, cv.clientHeight / 230), off = () => [(cv.clientWidth - 360 * sc()) / 2, (cv.clientHeight - 230 * sc()) / 2];
  reg(cv, (c, w, h, t) => { const o = off(); c.translate(...o); c.scale(sc(), sc()); drawCount(c, st, t); });
  let n = 0, fin; const all = new Promise(r => fin = r); const tick = m => { if (!m || m.ok) return; m.ok = 1; m.vy = 210; n++; $('#cn').textContent = n; $('#cn').classList.remove('knock'); void $('#cn').offsetWidth; $('#cn').classList.add('knock'); SND.go('count', n); const r = cv.getBoundingClientRect(), o = off(); burst(r.x + o[0] + m.x * sc(), r.y + o[1] + (m.y - 60) * sc(), 8, ['#5dff9b', '#fff']); if (n === N) fin(); };
  cv.onpointerdown = e => { const r = cv.getBoundingClientRect(), o = off(), x = (e.clientX - r.x - o[0]) / sc(), y = (e.clientY - r.y - o[1]) / sc(); tick(men.filter(m => !m.ok && m.x > 20 && Math.abs(m.x - x) < 26 && y > m.y - 82 && y < m.y + 12).sort((a, b) => Math.abs(a.x - x) + Math.abs(a.y - 30 - y) - Math.abs(b.x - x) - Math.abs(b.y - 30 - y))[0]); }; cv.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); tick(men.find(m => !m.ok && m.x > 40)); } }; await task('count'); cv.focus({ preventScroll: true });
  live = dt => men.forEach(m => { if (m.x < m.tx) m.x = Math.min(m.tx, m.x + dt * 50); if (m.vy || m.hop > 0) { m.hop += m.vy * dt; m.vy -= 900 * dt; if (m.hop <= 0) { m.hop = 0; m.vy = 0; } } }); await all; await sleep(1.2);
  const q = $('#cq'); q.innerHTML = `<button type="button" id="du" class="grn">Đủ người rồi</button><button type="button" id="th" class="red">Còn thiếu người</button>`; const ans = await new Promise(r => { $('#du').onclick = () => r(1); $('#th').onclick = () => r(0); }); q.innerHTML = '';
  if (miss) { if (ans) await hurt('sot', 'Đếm lại đi'); else { SND.go('ok'); toast('Đúng rồi, thiếu một người!'); await sleep(1.8); } await find(); n = 12; } else if (!ans) { S.wh++; toast('Vào 12, ra 12: đủ rồi mà!', 1); await sleep(2.6); }
  live = null; glow(0); SND.mood(0); SND.go('win'); S.inc = ''; S.power = 0;
}
async function find() {
  ui.className = 'find'; const ks = Object.keys(CAMS), hid = any(['cut', 'guong', 'cua']), xy = { cut: [170, 100], guong: [196, 104], cua: [160, 100] }[hid]; let ok; const p = new Promise(r => ok = r);
  ui.innerHTML = `<header class="hud"><div id="hearts"></div><h2>Tìm đèn mũ còn sáng trong lò</h2></header><div class="cams">${ks.map(k => `<button type="button" class="cam" data-c="${k}" aria-label="Camera ${CAMS[k]}"><canvas></canvas><b>${CAMS[k]}</b></button>`).join('')}</div>`; heartsOnly();
  $$('.cam').forEach(b => { const k = b.dataset.c; reg($('canvas', b), (c, w, h, t) => drawCam(c, k, w, h, t, { dim: .86, fan: 0, rot: .4, ruler: 0 }, k === hid && Math.sin(t * 1.1) > -.75 ? { lost: xy } : {})); b.onclick = () => { if (k === hid) ok(b); else { SND.go('bad'); b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope'); toast('Chỗ này không có ai', 1); } }; });
  await task('find'); const b = await p; $$('.cam').forEach(x => x.onclick = null); b.classList.add('hint'); SND.go('ok'); burstAt(b, 40); toast('Thấy rồi! Gọi ra ngay!'); await sleep(2.8);
}

/* ---------- Kết ca, chứng nhận ---------- */
function finish() {
  const { n, sh, hearts, wh, miss, right } = S, st = hearts < 3 ? 1 : wh ? 2 : 3; if (n < 5) SV.st[n] = Math.max(SV.st[n], st); else SV.best = Math.max(SV.best, S.run || 0); save(); wipe(); const cards = miss.length ? [...new Set(miss)] : sh.rnd ? ['dem'] : sh.brief.map(b => b[0]), first = SV.st.every(Boolean) && n === 4;
  show('res', `<div class="in"><div class="bs">${[0, 1, 2].map(i => `<span class="${i < st ? '' : 'off'}" style="--i:${i}">${ic('star', 110)}</span>`).join('')}</div><h2>Cả tổ đã về nhà!</h2><p class="num"><b>${right}/${sh.slips.length}</b><span>phiếu xử lý đúng</span></p><p>${st === 3 ? 'Không sót lỗi nào. Quá chuẩn!' : st === 2 ? 'Không mất tim, nhưng có lúc cẩn thận quá tay.' : 'Có chỗ bỏ sót, xem lại bên dưới.'}</p><div class="mem">${cards.map((k, i) => `<div style="--i:${i}">${pic(k)}<b>${WHY[k] ? WHY[k][0] : (sh.brief.find(b => b[0] === k) || ['', 'Vào 12, ra đủ 12'])[1]}</b></div>`).join('')}</div><p class="mid">${btn('bk', 'Chọn ca')}${btn('ag', 'Chơi lại')}${first ? btn('nx', 'Nhận chứng nhận', 'go') : n < 4 ? btn('nx', 'Ca tiếp theo', 'go') : ''}</p></div>`);
  for (let i = 0; i < st; i++) setTimeout(() => { if (page === 'res') { SND.go('star', i); burstAt($$('.bs span')[i], 24); } }, 350 + i * 330);
  on('bk', map); on('ag', () => brief(n)); on('nx', () => first ? cert() : brief(n + 1));
}
function cert() {
  wipe(); const tot = SV.st.reduce((a, b) => a + b, 0);
  show('res cert', `<div class="in"><div class="paper"><h2>Trực ban An toàn</h2><p>Chứng nhận trong game</p><input id="nm" type="text" maxlength="30" placeholder="Gõ tên của bạn" aria-label="Tên trên chứng nhận"><p>đã hoàn thành cả 5 ca trực, đưa mọi người về nhà an toàn.</p><p class="tot">${ic('star', 40)}${tot}/15</p></div><p class="mid">${btn('bk', 'Chọn ca')}${btn('rn', 'Chơi ca ngẫu nhiên', 'go')}</p></div>`);
  const i = $('#nm'); i.value = SV.name; i.oninput = () => { SV.name = i.value; save(); }; on('bk', map); on('rn', () => brief(5)); SND.go('win'); burst(innerWidth / 2, innerHeight / 3, 90);
}
function book() { if (paused || S.inc) return; const n = S.n; box(`<h3>Sổ quy định</h3><div class="rules">${RULES.filter(r => r[0] <= n).map(r => `<div>${pic(r[1])}<b>${r[2]}</b><span>${r[3]}</span></div>`).join('')}</div><p class="mid"><button type="button" class="go" data-r="1">Đóng sổ</button></p>`, 'wide'); }
function menu() { if (paused) return; const n = S.n, sh = S.sh; box(`<h3>Tạm dừng</h3><p class="col"><button type="button" class="go" data-r="1">Chơi tiếp</button><button type="button" id="mu">${SV.snd ? 'Tắt tiếng' : 'Bật tiếng'}</button><span class="pace" role="group" aria-label="Nhịp chơi"><b>Nhịp chơi</b>${['Thong thả', 'Vừa', 'Nhanh'].map((x, i) => `<button type="button" data-p="${i}" aria-pressed="${i === SV.pace}">${x}</button>`).join('')}</span><button type="button" data-r="how">Cách chơi</button><button type="button" data-r="ag">Chơi lại ca</button><button type="button" data-r="out">Chọn ca khác</button></p>`).then(r => { if (r === 'ag') shift(n, sh); if (r === 'out') map(); if (r === 'how') learn(() => brief(n)); }); $$('[data-p]').forEach(b => b.onclick = () => { SND.go('tap'); SV.pace = +b.dataset.p; save(); $$('[data-p]').forEach(x => x.setAttribute('aria-pressed', x === b)); }); $('#mu').onclick = e => { SV.snd = SV.snd ? 0 : 1; save(); SND.start(); SND.set(!!SV.snd); e.target.textContent = SV.snd ? 'Tắt tiếng' : 'Bật tiếng'; }; }
addEventListener('keydown', e => { if (e.key === 'Escape') { if ($('.zoom:not(.big)')) pop.innerHTML = ''; else if (page === 'play' && !paused && !$('.zoom')) menu(); } if (page === 'play' && !paused && '1234'.includes(e.key) && e.key) { const b = $$('.acts button')[+e.key - 1]; if (b && !b.disabled) b.click(); } });
document.addEventListener('visibilitychange', () => SND.hide(document.hidden));
requestAnimationFrame(loop); title();
