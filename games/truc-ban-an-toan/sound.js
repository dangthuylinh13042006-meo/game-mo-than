// Âm thanh tạo bằng trình duyệt, không cần tệp nhạc. SND.go(tên) phát một tiếng, SND.mood(0..2) đổi độ căng của nhạc nền.
const SND = (() => {
  let ac, out, on = true, mood = 0, beat = 0, next = 0, timer = 0;
  const tone = (f, d, o = {}) => { const t = ac.currentTime + (o.at || 0), g = ac.createGain(), s = ac.createOscillator(); s.type = o.w || 'triangle'; s.frequency.setValueAtTime(f, t); if (o.to) s.frequency.exponentialRampToValueAtTime(o.to, t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(o.v || .2, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(g).connect(out); s.start(t); s.stop(t + d + .02); };
  let nb; const noise = (d, o = {}) => { if (!nb) { nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const a = nb.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1; } const t = ac.currentTime + (o.at || 0), s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = nb; s.loop = true; f.type = o.t || 'lowpass'; f.frequency.setValueAtTime(o.f || 900, t); if (o.fto) f.frequency.exponentialRampToValueAtTime(o.fto, t + d); g.gain.setValueAtTime(o.v || .3, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(f).connect(g).connect(out); s.start(t); s.stop(t + d + .02); };
  const FX = {
    tap: () => tone(520, .07, { v: .12, to: 720 }), ring: () => { for (let i = 0; i < 8; i++) tone(i % 2 ? 1180 : 940, .07, { at: i * .055, v: .09, w: 'square' }); },
    slip: () => { for (let i = 0; i < 5; i++) noise(.05, { at: i * .06, f: 3400, t: 'bandpass', v: .16 }); },
    stamp: () => { noise(.16, { f: 700, fto: 80, v: .8 }); tone(150, .2, { to: 50, v: .55, w: 'sine' }); },
    ok: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .22, { at: i * .07, v: .16 })), bad: () => { tone(220, .3, { to: 110, v: .25, w: 'sawtooth' }); tone(165, .45, { to: 70, at: .14, v: .25, w: 'sawtooth' }); },
    alert: () => { tone(880, .1, { v: .14, w: 'square' }); tone(880, .1, { at: .16, v: .14, w: 'square' }); }, siren: () => { tone(440, .5, { to: 880, v: .14, w: 'sawtooth' }); tone(880, .5, { to: 440, at: .5, v: .14, w: 'sawtooth' }); },
    power: () => { noise(.3, { f: 2500, fto: 100, v: .5 }); tone(300, .9, { to: 30, v: .3, w: 'sawtooth' }); }, fan: () => tone(180, 2.4, { to: 24, v: .3, w: 'sawtooth' }), water: () => noise(1.8, { f: 1800, fto: 400, v: .5 }),
    count: n => tone(440 * Math.pow(2, n / 12), .16, { v: .2 }), step: () => tone(620, .08, { to: 900, v: .15 }), fix: () => tone(300, .12, { to: 600, v: .18, w: 'square' }), door: () => { noise(.5, { f: 300, v: .5 }); tone(70, .3, { at: .4, v: .6, w: 'sine' }); },
    star: n => { tone([659, 784, 1047][n], .4, { v: .22 }); tone([659, 784, 1047][n] * 2, .3, { v: .08 }); }, win: () => [523, 523, 659, 784, 659, 784, 1047].forEach((f, i) => tone(f, .28, { at: i * .12, v: .18 }))
  };
  const BASS = [[110, 110, 131, 98], [98, 98, 104, 92], [82, 87, 82, 78]], LEAD = [[440, 0, 523, 0, 659, 0, 523, 392], [392, 0, 0, 415, 392, 0, 0, 370], [330, 349, 330, 349, 330, 349, 311, 349]];
  function sched() { if (!ac || !on || ac.state !== 'running') return; if (next < ac.currentTime) next = ac.currentTime + .05; while (next < ac.currentTime + .3) { const at = next - ac.currentTime, b = beat % 8, q = [.44, .38, .29][mood]; if (b % 2 === 0) tone(BASS[mood][Math.floor(beat / 8) % 4], q * 1.6, { at, v: .13, w: 'sine' }); const l = LEAD[mood][b]; if (l) tone(l, q * .8, { at, v: mood === 2 ? .035 : .028 }); if (mood && b % (mood === 2 ? 2 : 4) === 0) tone(60, .12, { at, v: .3, to: 40, w: 'sine' }); next += q; beat++; } }
  return {
    start() { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.gain.value = on ? .8 : 0; out.connect(ac.destination); timer = setInterval(sched, 90); } catch (e) { return; } } if (ac.state === 'suspended') ac.resume(); },
    go(k, n) { if (ac && on) try { FX[k](n); } catch (e) {} }, mood(m) { if (m !== mood) { mood = m; beat = 0; } },
    set(v) { on = v; if (out) out.gain.value = v ? .8 : 0; }, get on() { return on; }, hide(h) { if (ac) h ? ac.suspend() : ac.resume(); }
  };
})();
