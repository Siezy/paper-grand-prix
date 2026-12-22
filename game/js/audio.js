// audio.js — WebAudio synth: engine drone, pickup chime, boost whoosh, finish fanfare.

export function makeAudio() {
  let ctx = null;
  let engineOsc = null;
  let engineGain = null;
  let master = null;

  function ensure() {
    if (ctx) return ctx;
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0.35;
    master.connect(ctx.destination);
    return ctx;
  }

  function startEngine() {
    const c = ensure();
    if (engineOsc) return;
    engineOsc = c.createOscillator();
    engineOsc.type = 'sawtooth';
    engineOsc.frequency.value = 70;
    engineGain = c.createGain();
    engineGain.gain.value = 0.06;
    const lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 500;
    engineOsc.connect(lp); lp.connect(engineGain); engineGain.connect(master);
    engineOsc.start();
  }

  function setEngine(speed) {
    if (!engineOsc) return;
    engineOsc.frequency.value = 60 + speed * 22;
    engineGain.gain.value = 0.04 + Math.min(0.05, speed * 0.008);
  }

  function stopEngine() {
    if (engineGain) engineGain.gain.value = 0;
  }

  function blip(freq, dur, type = 'square', vol = 0.2, slide = 0) {
    const c = ensure();
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.value = freq;
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), c.currentTime + dur);
    g.gain.setValueAtTime(vol, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
    o.connect(g); g.connect(master);
    o.start(); o.stop(c.currentTime + dur);
  }

  return {
    startEngine, setEngine, stopEngine,
    pickup: () => { blip(880, 0.12, 'square', 0.25); blip(1320, 0.15, 'square', 0.2); },
    boost: () => blip(220, 0.5, 'sawtooth', 0.22, 600),
    hit: () => blip(160, 0.3, 'square', 0.3, -100),
    count: () => blip(660, 0.15, 'square', 0.25),
    go: () => blip(990, 0.4, 'square', 0.3),
    lap: () => { blip(784, 0.12); blip(988, 0.12); },
    win: () => { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => blip(f, 0.25, 'triangle', 0.28), i * 160)); },
    resume: () => { const c = ensure(); if (c.state === 'suspended') c.resume(); },
  };
}
