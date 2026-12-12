/* MemoryLeak Daily – keyboard, controllers, How to play, Settings and the pause menu, shared by the hub and every
   Daily game. Load after daily.js, ../js/input.js and ../js/menus.js (studio-wide copies: never edit those here).

   const ctl = Daily.controls({
     actions: {},             // input.js actions, over the standard ones
     help: "<p>…</p>", table: ["move", …],   // How to play: the rules, and the actions to list
     sound: T.sound,          // needs setMuted(bool) and setVolume(0..1)
     play: function () {},    // the open puzzle's element, or null on the other screens
     free: true,              // in the puzzle, directions are the game's own (default: they move between its buttons)
     quit: function () {},    // "Quit to title" in the pause menu
     back: function () {},    // Back on a screen that isn't the puzzle
     apply: function () {},   // settings changed
     tick: function (io) {}   // every frame with no dialog open: io.hit(a), io.held(a), io.aim() – controllers only
   });
   ctl.land(section) marks the screen's main button, and puts keyboard and controller players on it.
   The puzzles have no clock, so nothing pauses by itself when the window loses focus. */
(function () {
  "use strict";
  const D = (window.Daily = window.Daily || {}), ML = window.ML;

  D.controls = function (o) {
    const settings = ML.input.settings, play = o.play || function () { return null; };

    // The Daily's own mute setting, from before the shared Settings: carried over once.
    try {
      const shared = JSON.parse(localStorage.getItem("ml.settings") || "{}") || {};
      if (!("sound" in shared) && localStorage.getItem("mld.muted") === "true") settings.set({ sound: false });
    } catch (e) { /* private mode */ }

    const input = ML.input.create({
      actions: Object.assign({
        move: { keys: ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "KeyW", "KeyS", "KeyA", "KeyD"], pad: [12, 13, 14, 15], label: "Move around", touch: "Tap" },
        confirm: { keys: ["Enter", "Space"], pad: [0], label: "Press a button", touch: "Tap" },
        back: { keys: ["Escape", "Backspace"], pad: [1], label: "Back" },
        pause: { keys: ["Escape", "KeyP"], pad: [9], label: o.play ? "Pause" : "Settings", touch: o.play ? "☰" : "Settings button" },
        help: { keys: ["KeyH", "Slash"], pad: [8], label: "How to play", touch: "How to play button" },
        mute: { keys: ["KeyM"], pad: [], label: "Sound on or off", touch: "Sound button" }
      }, o.actions),
      onPauseKey: function () {
        if (menus.top()) return;
        if (pause.open) pause.close(); else if (play()) pauseMenu(); else menus.settings();
      },
      onMenuBack: function () { if (play()) pauseMenu(); else if (o.back) o.back(); }
    });

    /* ---- Pause menu ---- */
    const pause = document.createElement("dialog");
    pause.className = "ml-dlg daily-pause";
    pause.setAttribute("aria-label", "Paused");
    pause.innerHTML = '<header><h2>Paused</h2></header><div class="ml-dlg-body">' +
      '<button type="button" class="ml-dbtn" data-ml-back data-ml-default>Resume</button>' +
      '<button type="button" class="ml-dbtn" data-ml-help>How to play</button>' +
      '<button type="button" class="ml-dbtn" data-ml-settings>Settings</button>' +
      '<button type="button" class="ml-dbtn" id="quit-btn">Quit to title</button></div>';
    document.body.appendChild(pause);
    pause.querySelector("[data-ml-back]").onclick = function () { pause.close(); };
    pause.querySelector("#quit-btn").onclick = function () { pause.close(); o.quit(); };
    function pauseMenu() { if (!pause.open) { pause.showModal(); pause.querySelector("[data-ml-default]").focus(); } }

    const menus = ML.menus({
      input: input,
      screen: function () { return pause.open ? pause : !play() ? document.body : o.free ? null : play(); },
      help: o.help, table: o.table,
      rows: ["sound", "volume", "text", "motion", "swap"],
      apply: function (s, zoom) {
        if (o.sound) { o.sound.setMuted(!s.sound); o.sound.setVolume(s.volume); }
        document.querySelectorAll(".mute").forEach(function (b) {
          b.textContent = s.sound ? "🔊" : "🔇";
          b.setAttribute("aria-pressed", String(!s.sound));
          b.setAttribute("aria-label", s.sound ? "Sound on" : "Sound off");
        });
        if (o.apply) o.apply(s, zoom);
      }
    });
    document.querySelectorAll(".mute").forEach(function (b) {
      b.addEventListener("click", function () { menus.mute(); if (o.sound) o.sound.click(); });
    });
    const open = function () { return !!(menus.top() || pause.open); };

    // WASD moves between buttons too (input.js only does that for the arrow keys).
    document.addEventListener("keydown", function (e) {
      const to = { KeyW: "ArrowUp", KeyS: "ArrowDown", KeyA: "ArrowLeft", KeyD: "ArrowRight" }[e.code];
      if (!to || e.ctrlKey || e.metaKey || e.altKey || (o.free && play() && !open())) return;
      ["keydown", "keyup"].forEach(function (t) { window.dispatchEvent(new KeyboardEvent(t, { code: to })); });
    });

    const pads = function () { return input.sources().filter(function (s) { return s !== "kb"; }); };
    const io = {
      hit: function (a) { return pads().some(function (s) { return input.pressed(a, s); }); },
      held: function (a) { return pads().some(function (s) { return input.down(a, s); }); },
      aim: function () { return pads().length ? input.aim() : { x: 0, y: 0 }; }
    };
    let was = false;
    (function loop() {
      requestAnimationFrame(loop);
      const busy = open();
      if (!busy && !was) { // not on the frame a dialog closes, so its last press doesn't also act here
        if (!play()) { const y = io.aim().y; if (y) window.scrollBy(0, y * 14); } // the right stick scrolls long pages
        if (o.tick) o.tick(io);
      }
      was = busy;
    })();

    return {
      input: input, menus: menus, pause: pauseMenu, open: open,
      land: function (section) {
        const old = document.body.querySelector("main [data-ml-default]"), b = section.querySelector(".btn.primary:not([hidden])") || section.querySelector("button");
        if (old) old.removeAttribute("data-ml-default");
        if (!b) return;
        b.setAttribute("data-ml-default", "");
        const d = input.device();
        if (d === "keyboard" || d === "pad") b.focus({ preventScroll: true });
      }
    };
  };
})();
