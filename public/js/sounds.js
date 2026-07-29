/**
 * Lightweight Web Audio feedback — no external sound files required.
 * Exposed on window so later scripts can always reach it.
 */
window.MathFactsSounds = (() => {
  let ctx = null;
  let enabled = true;

  function getCtx() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === "suspended") {
      ctx.resume();
    }
    return ctx;
  }

  function tone(freq, duration, type, gainValue, when = 0) {
    const audio = getCtx();
    if (!audio || !enabled) return;

    const t0 = audio.currentTime + when;
    const osc = audio.createOscillator();
    const gain = audio.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(gainValue, t0 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  }

  function playCorrect() {
    tone(523.25, 0.12, "sine", 0.18, 0);
    tone(659.25, 0.14, "sine", 0.16, 0.1);
    tone(783.99, 0.22, "triangle", 0.14, 0.2);
  }

  function playIncorrect() {
    tone(220, 0.18, "square", 0.08, 0);
    tone(165, 0.28, "sawtooth", 0.06, 0.12);
  }

  function setEnabled(value) {
    enabled = Boolean(value);
    if (enabled) getCtx();
  }

  function isEnabled() {
    return enabled;
  }

  return { playCorrect, playIncorrect, setEnabled, isEnabled, unlock: getCtx };
})();
