/* Then vs Now – synthesized sounds (Web Audio, no files). Mute and volume come from the shared Settings (../shared/controls.js). */
(function () {
  "use strict";
  const T = (window.TVN = window.TVN || {});
  let ac = null, out = null, muted = false, volume = 0.8;

  function ctx() {
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ac = new AC();
      out = ac.createGain(); out.gain.value = volume / 0.8; out.connect(ac.destination); // 0.8 (the default) plays as designed
    }
    // iPhone starts the context suspended until a tap; every sound comes from a tap, so resume here.
    if (ac.state === "suspended") ac.resume();
    return ac;
  }

  function tone(freq, start, dur, type, vol, slideTo) {
    const a = ctx(); if (!a) return;
    const t = a.currentTime + start;
    const o = a.createOscillator(), g = a.createGain();
    o.type = type || "square";
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.08, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(out);
    o.start(t); o.stop(t + dur + 0.02);
  }

  T.sound = {
    get muted() { return muted; },
    setMuted: function (m) { muted = !!m; },
    setVolume: function (v) { volume = v; if (out) out.gain.value = v / 0.8; },
    unlock: function () { if (!muted) tone(1, 0, 0.01, "sine", 0.0002); },
    click: function () { if (muted) return; tone(660, 0, 0.05, "square", 0.04); },
    // The pricing gun: a short noise "ka" and a low "chunk".
    gun: function () {
      if (muted) return;
      const a = ctx(); if (!a) return;
      const len = Math.floor(a.sampleRate * 0.05), buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const n = a.createBufferSource(), g = a.createGain();
      n.buffer = buf; g.gain.value = 0.12;
      n.connect(g).connect(out); n.start();
      tone(110, 0.04, 0.09, "square", 0.07, 60);
    },
    // Right: a cash-register "ka-ching".
    right: function () {
      if (muted) return;
      for (let i = 0; i < 4; i++) tone(180 + i * 40, i * 0.03, 0.03, "square", 0.03);
      tone(1568, 0.14, 0.5, "triangle", 0.09); tone(2093, 0.17, 0.45, "triangle", 0.06);
    },
    // Wrong: a sad receipt-printer buzz.
    wrong: function () {
      if (muted) return;
      for (let i = 0; i < 6; i++) tone(140, i * 0.07, 0.05, "sawtooth", 0.04);
      tone(220, 0.45, 0.3, "square", 0.04, 110);
    },
    // End of the puzzle: a little till-drawer jingle.
    done: function () {
      if (muted) return;
      [[523, 0], [659, 0.1], [784, 0.2], [1047, 0.32]].forEach(function (n) { tone(n[0], n[1], 0.16, "square", 0.05); });
    }
  };
})();
