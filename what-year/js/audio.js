/* What Year Is This Room? – synthesized sounds (Web Audio, no files). Mute and volume come from the shared Settings (../shared/controls.js). */
(function () {
  "use strict";
  const W = (window.WYR = window.WYR || {});
  let ac = null, out = null, muted = false, volume = 0.8;

  function ctx() {
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ac = new AC();
      out = ac.createGain(); out.gain.value = volume / 0.8; out.connect(ac.destination); // 0.8 (the default) plays as designed
    }
    if (ac.state === "suspended") ac.resume(); // every sound comes from a tap, so iPhone allows this
    return ac;
  }
  function tone(freq, start, dur, type, vol, slideTo) {
    const a = ctx(); if (!a) return;
    const t = a.currentTime + start, o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(out); o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(start, dur, vol) {
    const a = ctx(); if (!a) return;
    const len = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
    const n = a.createBufferSource(), g = a.createGain();
    n.buffer = buf; g.gain.value = vol;
    n.connect(g).connect(out); n.start(a.currentTime + start);
  }
  const on = function (f) { return function () { if (!muted) f(); }; };

  W.sound = {
    get muted() { return muted; },
    setMuted: function (m) { muted = !!m; },
    setVolume: function (v) { volume = v; if (out) out.gain.value = v / 0.8; },
    click: on(function () { tone(520, 0, 0.04, "square", 0.03); }),
    tick: on(function () { tone(1400, 0, 0.015, "square", 0.012); }),
    // Opening a room: shutter, then the flash charging back up.
    shutter: on(function () { noise(0, 0.04, 0.16); noise(0.09, 0.06, 0.12); tone(2200, 0.2, 0.9, "sine", 0.012, 7000); }),
    stamp: on(function () { noise(0, 0.05, 0.14); tone(120, 0.01, 0.1, "square", 0.07, 55); }),
    wrong: on(function () { tone(233, 0.16, 0.12, "triangle", 0.07); tone(196, 0.3, 0.2, "triangle", 0.07); }),
    right: on(function () { [[659, 0.14], [831, 0.24], [988, 0.34], [1319, 0.46]].forEach(function (n) { tone(n[0], n[1], 0.28, "triangle", 0.07); }); })
  };
})();
