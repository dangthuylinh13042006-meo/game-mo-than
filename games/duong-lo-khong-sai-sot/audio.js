// Âm thanh tự tổng hợp, không dùng file ngoài.
const Snd = (() => {
  let ac, out, noiseBuf, muted = false, amb = [];
  const listener = { s: 0, x: 0, yaw: 0 };
  function init() {
    if (ac) { ac.state === 'suspended' && ac.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    ac = new C(); out = ac.createGain(); out.gain.value = muted ? 0 : .8;
    const co = ac.createDynamicsCompressor(); out.connect(co); co.connect(ac.destination);
    noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    // tiếng ù sâu trong lò và tiếng gió
    const n = ac.createBufferSource(); n.buffer = noiseBuf; n.loop = true;
    const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 170; const g = ac.createGain(); g.gain.value = .16; n.connect(f); f.connect(g); g.connect(out); n.start();
    const w = ac.createBufferSource(); w.buffer = noiseBuf; w.loop = true; const wf = ac.createBiquadFilter(); wf.type = 'bandpass'; wf.frequency.value = 520; wf.Q.value = .7;
    const wg = ac.createGain(); wg.gain.value = 0; w.connect(wf); wf.connect(wg); wg.connect(out); w.start(); amb = [wg];
  }
  // vị trí: s dọc lò, x ngang; trả về nơi nối vào
  function at(pos, vol) {
    const g = ac.createGain(); let v = vol;
    if (pos) {
      const ds = pos.s - listener.s, dx = (pos.x || 0) - listener.x, d = Math.hypot(ds, dx); v = vol / (1 + d * d * .045) * (pos.wall ? .4 : 1);
      if (ac.createStereoPanner) { const a = Math.atan2(dx, ds) + listener.yaw, p = ac.createStereoPanner(); p.pan.value = clamp(Math.sin(a) * .8, -1, 1); g.connect(p); p.connect(out); } else g.connect(out);
    } else g.connect(out);
    g.gain.value = v; return g;
  }
  function tone(f0, f1, dur, vol, type = 'sine', pos, delay = 0) {
    if (!ac) return; const t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(Math.max(20, f0), t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(1, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
    o.connect(g); g.connect(at(pos, vol)); o.start(t); o.stop(t + dur + .05);
  }
  function hiss(freq, dur, vol, q = 1, type = 'bandpass', pos, delay = 0, f1) {
    if (!ac) return; const t = ac.currentTime + delay, n = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    n.buffer = noiseBuf; f.type = type; f.frequency.setValueAtTime(freq, t); if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur); f.Q.value = q;
    g.gain.setValueAtTime(1, t); g.gain.exponentialRampToValueAtTime(.0008, t + dur); n.connect(f); f.connect(g); g.connect(at(pos, vol)); n.start(t, Math.random()); n.stop(t + dur + .05);
  }
  const S = {
    init, listener, get muted() { return muted; },
    mute(m) { muted = m; if (out) out.gain.value = m ? 0 : .8; },
    pause(b) { if (ac) b ? ac.suspend() : ac.resume(); },
    wind(v) { if (amb[0]) amb[0].gain.setTargetAtTime(v, ac.currentTime, .3); },
    step(i) { hiss(i ? 330 : 280, .11, .5, .8, 'lowpass'); hiss(2400, .05, .07, 1); },
    hammer(p) { tone(1250, 1180, .28, .5, 'triangle', p); tone(2730, 2700, .16, .22, 'sine', p); hiss(3000, .04, .5, 1, 'highpass', p); },
    whistle(p, f, d) { if (!ac) return; tone(f, f * 1.02, d, .13, 'sine', p); tone(f * 2, f * 2.02, d, .015, 'sine', p); },
    creak(p) { for (let i = 0; i < 9; i++) tone(210 + Math.random() * 180 + i * 16, 260 + i * 22, .1, .3, 'sawtooth', p, i * .085 + Math.random() * .03); },
    slam(p) { tone(120, 38, .4, 1.1, 'sine', p); hiss(500, .25, .9, .6, 'lowpass', p); tone(520, 480, .3, .12, 'square', p); },
    latch(p) { hiss(1800, .05, .35, 2, 'bandpass', p); tone(190, 120, .12, .4, 'square', p); },
    click(p) { hiss(3600, .03, 1.2, 3, 'bandpass', p); tone(1500, 900, .05, .5, 'square', p); hiss(3000, .03, 1, 3, 'bandpass', p, .13); },
    meow(p) { if (!ac) return; tone(620, 940, .16, .5, 'triangle', p); tone(940, 480, .38, .5, 'triangle', p, .15); },
    snore(p) { hiss(190, .8, 1.6, 2, 'bandpass', p, 0, 420); },
    zap(p) { hiss(4200, .09, .5, 1, 'highpass', p); tone(110, 90, .09, .25, 'sawtooth', p); },
    tick(k) { tone(420 + k * 620, 440 + k * 640, .06, .16, 'square'); },
    shutter() { hiss(5000, .05, .7, 1, 'highpass'); hiss(2500, .07, .5, 1, 'bandpass', null, .08); },
    good() { [523, 659, 784, 1047].forEach((f, i) => { tone(f, f, .32, .26, 'triangle', null, i * .075); tone(f * 2, f * 2, .2, .06, 'sine', null, i * .075); }); },
    huh() { tone(300, 210, .22, .3, 'triangle'); tone(230, 130, .4, .3, 'triangle', null, .22); },
    flip() { hiss(1400, .06, .7, 1.4); tone(260, 180, .07, .3, 'square', null, .05); },
    pop() { tone(300, 720, .09, .3, 'sine'); },
    ui() { tone(520, 700, .07, .2, 'triangle'); },
    power() { tone(240, 40, 1.1, .6, 'sawtooth'); hiss(800, .5, .4, 1, 'lowpass'); },
    flick() { hiss(5200, .03, .25, 2); },
    swoosh() { hiss(500, .32, .5, .9, 'bandpass', null, 0, 2400); },
    clap() { for (let i = 0; i < 14; i++) hiss(1300 + Math.random() * 900, .05, .25, 1, 'bandpass', { s: listener.s + 3, x: Math.random() * 3 - 1.5 }, Math.random() * .9); },
    tune() { [392, 523, 659, 784, 659, 784, 1047].forEach((f, i) => { tone(f, f, .5, .22, 'triangle', null, i * .16); tone(f / 2, f / 2, .5, .14, 'sine', null, i * .16); }); },
    buzz(p) { tone(880, 880, .08, .3, 'square', p); tone(1174, 1174, .1, .3, 'square', p, .1); },
    drip() { tone(1300, 2100, .06, .07, 'sine', { s: listener.s + Math.random() * 10 - 3, x: Math.random() * 4 - 2 }); }
  };
  return S;
})();
