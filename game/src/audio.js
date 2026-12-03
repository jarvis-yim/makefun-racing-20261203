// Comet Circuit Rush: all sound is synthesized with WebAudio, no files.
// The context is created lazily on the first user gesture so the page never
// needs audio permission before the player presses a key.
export function createAudio() {
  let ctx = null;
  let engineOsc = null;
  let engineGain = null;
  let muted = false;

  function ensure() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    engineGain = ctx.createGain();
    engineGain.gain.value = 0;
    engineGain.connect(ctx.destination);
    engineOsc = ctx.createOscillator();
    engineOsc.type = 'sawtooth';
    engineOsc.frequency.value = 55;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 320;
    engineOsc.connect(filter);
    filter.connect(engineGain);
    engineOsc.start();
    return ctx;
  }

  function unlock() {
    const c = ensure();
    if (c && c.state === 'suspended') void c.resume();
  }

  function blip(freq, dur, type, vol, slideTo) {
    if (muted) return;
    const c = ensure();
    if (!c) return;
    const t = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type || 'square';
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(vol || 0.12, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  function setEngine(speedRatio, boosting) {
    if (!ctx || !engineOsc || !engineGain) return;
    const target = muted ? 0 : 0.018 + speedRatio * 0.05 + (boosting ? 0.03 : 0);
    engineGain.gain.setTargetAtTime(target, ctx.currentTime, 0.08);
    engineOsc.frequency.setTargetAtTime(52 + speedRatio * 130 + (boosting ? 60 : 0), ctx.currentTime, 0.1);
  }

  return {
    unlock,
    coin() { blip(880, 0.12, 'sine', 0.14, 1320); },
    nearMiss() { blip(520, 0.09, 'triangle', 0.12, 780); },
    crash() {
      blip(160, 0.35, 'sawtooth', 0.2, 40);
      blip(90, 0.4, 'square', 0.12, 30);
    },
    lap() {
      blip(523, 0.12, 'triangle', 0.14);
      setTimeout(() => blip(659, 0.12, 'triangle', 0.14), 110);
      setTimeout(() => blip(784, 0.22, 'triangle', 0.16), 220);
    },
    finish() {
      [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => blip(f, 0.25, 'triangle', 0.16), i * 140));
    },
    click() { blip(660, 0.06, 'sine', 0.1); },
    setEngine,
    toggleMute() {
      muted = !muted;
      if (engineGain) engineGain.gain.value = 0;
      return muted;
    },
  };
}
