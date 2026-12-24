// Magma Thermopile - Procedural Web Audio System
window.MagmaGame = window.MagmaGame || {};

window.MagmaGame.Audio = (function () {
  let ctx = null;
  let muted = false;
  let ambienceStarted = false;

  function ensureCtx() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, duration, type, volume, slideTo) {
    if (muted) return;
    const c = ensureCtx();
    if (!c) return;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, c.currentTime);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, c.currentTime + duration);
    }
    gain.gain.setValueAtTime(volume || 0.12, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start();
    osc.stop(c.currentTime + duration);
  }

  return {
    playCollect: function () {
      playTone(440, 0.18, "triangle", 0.14, 880);
    },
    playRotate: function () {
      playTone(260, 0.08, "square", 0.07, 320);
    },
    playTransfer: function () {
      playTone(320, 0.22, "sawtooth", 0.1, 640);
    },
    playActivate: function () {
      playTone(523, 0.25, "triangle", 0.16, 1046);
    },
    playDoorOpen: function () {
      playTone(140, 0.45, "sawtooth", 0.14, 220);
    },
    playWarning: function () {
      playTone(180, 0.16, "square", 0.1, 130);
    },
    toggleMute: function () {
      muted = !muted;
      return muted;
    },
    startAmbience: function () {
      if (ambienceStarted || muted) return;
      const c = ensureCtx();
      if (!c) return;
      ambienceStarted = true;
      // Subtle low-frequency volcanic rumble
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(52, c.currentTime);
      gain.gain.setValueAtTime(0.025, c.currentTime);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start();
    }
  };
})();
