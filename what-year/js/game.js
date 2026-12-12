/* What Year Is This Room? – screens and game flow. Needs daily.js, sprites.js, launch.js, props.js, rooms.js, audio.js, photo.js.
   Screens: start, room, end, archive. Before launch there is nothing to play, only the date.
   ?p=N opens room N (past rooms only); ?date=YYYY-MM-DD pretends it's that day. Console: WYR.debug.reset(). */
(function () {
  "use strict";
  const D = window.Daily, W = window.WYR, GAME = W.GAME, TRIES = W.TRIES;
  const MIN = 1980, MAX = 2015;
  const URL_SHARE = "https://memoryleakgames.com/daily/what-year/";
  const PROGRESS = "mld." + GAME + ".progress";
  const $ = function (id) { return document.getElementById(id); };
  const props = {}, names = {};
  W.PROPS.forEach(function (p) { props[p.id] = p; names[p.id] = p.name; });

  const today = D.today(), todayN = D.puzzleNumber(W.LAUNCH, today);
  const launched = todayN >= 1, ready = launched && todayN <= W.ROOMS.length;
  const lastN = Math.min(todayN, W.ROOMS.length);
  let state = null; // { n, things (oldest first), hero, guesses, seen, over }

  /* ---- Scoring ---- */
  const off = function (g, year) { return Math.abs(g - year); };
  const square = function (d) { return d === 0 ? "🟩" : d <= 2 ? "🟨" : d <= 5 ? "🟧" : "🟥"; };
  const years = function (d) { return d + (d === 1 ? " year" : " years"); };
  function closest(guesses, year) { return Math.min.apply(null, guesses.map(function (g) { return off(g, year); })); }
  function headline(guesses, year) {
    return guesses[guesses.length - 1] === year ? "Got it in " + guesses.length : years(closest(guesses, year)) + " out";
  }
  function rank(guesses, year) {
    if (guesses[guesses.length - 1] === year) return ["Carbon-dated it", "Keeper of the attic", "Garage sale regular", "Got there before the batteries died"][guesses.length - 1];
    const d = closest(guesses, year);
    return d <= 2 ? "Close enough for a photo album" : d <= 5 ? "Right decade, wrong haircut" : "Time traveler without a map";
  }

  /* ---- Rooms ---- */
  function load(n) {
    const things = W.ROOMS[n - 1].spots.map(function (s) { return props[s[0]]; }).sort(function (a, b) { return a.year - b.year; });
    return { n: n, things: things, hero: things[things.length - 1], year: things[things.length - 1].year };
  }
  // After a miss, one older thing gets its year: an old one first, then nearer and nearer to the answer.
  function clue(s, miss) {
    const older = s.things.slice(0, -1);
    return older[[Math.floor(older.length / 3), Math.floor(older.length * 2 / 3), older.length - 1][miss]];
  }

  /* ---- Saved progress (so a reload doesn't give the tries back) ---- */
  function isLive(n) { return launched && n === todayN; }
  function getResult(n) { return D.result(GAME, n, isLive(n)); }
  // One list of guesses per unfinished room, so a go in the archive doesn't disturb today's.
  function allProgress() {
    try { return JSON.parse(localStorage.getItem(PROGRESS) || "null") || {}; } catch (e) { return {}; }
  }
  function progress(n, guesses) {
    const all = allProgress();
    if (guesses) all[n] = guesses; else delete all[n];
    try { localStorage.setItem(PROGRESS, JSON.stringify(all)); } catch (e) { /* private mode: plays fine, doesn't remember */ }
  }
  function guessesSoFar(n) { const r = allProgress()[n]; return Array.isArray(r) ? r.slice(0, TRIES) : []; }

  /* ---- Screens ---- */
  function show(id) {
    ["start", "room", "end", "archive"].forEach(function (s) { $(s).hidden = s !== id; });
    document.body.classList.toggle("in-room", id === "room");
    window.scrollTo(0, 0);
  }

  function startScreen() {
    const notes = [];
    $("play-btn").hidden = !ready; $("s-archive-btn").hidden = !launched; $("hub-btn").hidden = ready;
    $("how").hidden = !launched;
    if (!launched) {
      $("s-kicker").textContent = "Coming soon";
      notes.push("The film is being developed. The first room arrives on " + D.prettyDate(W.LAUNCH) + ".");
    } else {
      $("s-kicker").textContent = "Room #" + todayN + " · " + D.prettyDate(today);
      $("play-btn").textContent = ready && getResult(todayN) ? "See today's result ▶" : guessesSoFar(todayN).length ? "Keep going ▶" : "Open today's photo ▶";
      const st = D.stats(GAME, todayN, TRIES);
      if (!ready) notes.push("We've used up the film. New rooms are on their way; the archive is open.");
      if (st.current > 1) notes.push("Streak: " + st.current + " days in a row.");
    }
    $("s-note").textContent = notes.join(" ");
    show("start");
    ctl.land($("start"));
  }

  function begin(n) {
    const saved = getResult(n);
    if (saved) return endScreen(n, saved.r);
    state = load(n);
    state.guesses = guessesSoFar(n); state.seen = {}; state.over = false;
    if (state.guesses.length >= TRIES || state.guesses.indexOf(state.year) >= 0) return finish();
    show("room");
    $("r-num").textContent = "#" + n;
    $("year").value = 1998; state.set = false;
    W.photo.open(n, W.ROOMS[n - 1], names);
    $("room").classList.remove("over"); $("ask").hidden = false; $("reveal").hidden = true;
    state.guesses.forEach(function (g, i) { const c = clue(state, i); see(c.id); W.photo.tag(c.id, c.year, "dated"); });
    limits(); hud(); pick();
    say(state.guesses.length ? "Pick up where you left off." : "The newest thing in here gives the year. " + how());
    W.sound.shutter();
    W.photo.resize();
    const first = W.photo.middle(), d = ctl.input.device();
    first.setAttribute("data-ml-default", "");
    if (d === "keyboard" || d === "pad") first.focus({ preventScroll: true });
  }

  // Narrow the slider to the years still possible from "earlier" and "later".
  function limits() {
    let lo = MIN, hi = MAX;
    state.guesses.forEach(function (g) { if (g < state.year) lo = Math.max(lo, g + 1); else hi = Math.min(hi, g - 1); });
    const r = $("year"); r.min = lo; r.max = hi;
    r.value = Math.min(hi, Math.max(lo, +r.value));
    $("lo").textContent = lo; $("hi").textContent = hi;
  }
  function pick() {
    const y = +$("year").value;
    $("year").setAttribute("aria-valuetext", String(y));
    $("down").disabled = y <= +$("year").min; $("up").disabled = y >= +$("year").max;
    $("stamp-btn").textContent = "Stamp " + y;
    W.photo.stamp(state.set ? y : null);
  }
  function step(d) {
    const r = $("year"), y = +r.value + d;
    if (state.over || y < +r.min || y > +r.max) return;
    state.set = true; r.value = y; W.sound.tick(); pick();
  }

  function hud() {
    $("r-try").textContent = state.over ? "" : "Try " + (state.guesses.length + 1) + " of " + TRIES;
    $("r-seen").textContent = Object.keys(state.seen).length + " of " + state.things.length + " found";
    const list = $("guesses"); list.innerHTML = "";
    state.guesses.forEach(function (g) {
      const li = document.createElement("li"), d = off(g, state.year);
      const word = document.createElement("span");
      word.textContent = d ? g < state.year ? " later" : " earlier" : "";
      li.append(square(d) + " " + g + (d ? g < state.year ? " ▲" : " ▼" : " ✓"), word);
      list.appendChild(li);
    });
  }
  function see(id) { state.seen[id] = true; W.photo.spot(id).classList.add("seen"); }
  function how() {
    const d = ctl.input.device();
    if (d === "keyboard") return "Arrow keys move around, Enter names things.";
    if (d === "pad") return "Move around with the stick, " + ctl.input.label("confirm") + " names things.";
    return "Drag to look around, tap things to name them.";
  }
  function say(t) { $("say").textContent = t; }

  function look(id) {
    const p = props[id];
    see(id); hud();
    W.photo.clearClass("looking");
    const dated = W.photo.spot(id).classList.contains("dated");
    W.photo.tag(id, dated ? p.name + ", " + p.year : p.name, "looking");
    W.photo.show(id);
    say(dated ? p.name + ": " + p.year + "." : p.name + ".");
    W.sound.click();
  }

  function guess() {
    if (!state || state.over || $("room").hidden) return;
    const g = +$("year").value, d = off(g, state.year), miss = state.guesses.length;
    state.set = true; state.guesses.push(g);
    progress(state.n, state.guesses);
    W.photo.stamp(g, "hit"); W.sound.stamp();
    if (d === 0 || state.guesses.length >= TRIES) return over(d === 0);
    const c = clue(state, miss);
    see(c.id); W.photo.clearClass("looking"); W.photo.tag(c.id, c.year, "dated"); W.photo.show(c.id);
    say(g + " is " + (g < state.year ? "too early" : "too late") + (d <= 2 ? ", but only just." : d <= 5 ? ", but you're close." : ".") +
      " Clue: " + c.name + ", " + c.year + ".");
    W.sound.wrong();
    limits(); hud();
    setTimeout(function () { if (state && !state.over) pick(); }, 700);
  }

  function over(won) {
    state.over = true;
    save();
    W.photo.clearClass("looking");
    state.things.forEach(function (p) { see(p.id); W.photo.tag(p.id, p.year, "dated"); });
    W.photo.tag(state.hero.id, state.year, "hero");
    W.photo.show(state.hero.id);
    W.photo.stamp(state.year, "hit");
    if (won) W.sound.right(); else W.sound.wrong();
    hud();
    $("verdict").textContent = won ? "Yes! " + state.year + "." : "It was " + state.year + ".";
    $("verdict").className = "verdict " + (won ? "right" : "wrong");
    $("newest").textContent = "Newest thing: " + state.hero.name + ".";
    $("joke").textContent = state.hero.joke;
    $("room").classList.add("over"); $("ask").hidden = true; $("reveal").hidden = false;
    $("next-btn").focus({ preventScroll: true });
    W.photo.resize(); W.photo.show(state.hero.id);
  }

  function save() {
    const g = state.guesses, won = g[g.length - 1] === state.year;
    D.saveResult(GAME, state.n, won ? TRIES + 1 - g.length : 0, g, isLive(state.n));
    progress(state.n);
    state.fresh = true;
  }
  function finish() { save(); endScreen(state.n, state.guesses, true); }

  function shareText(n, g, year) {
    return "MemoryLeak Daily · What Year Is This Room? #" + n + "\n" +
      g.map(function (v) { return square(off(v, year)); }).join("") + "  " + headline(g, year) + "\n" + URL_SHARE;
  }

  function endScreen(n, g, fresh) {
    const s = load(n), won = g[g.length - 1] === s.year;
    state = Object.assign(s, { guesses: g, over: true });
    $("e-kicker").textContent = "Room #" + n + (n === todayN ? " · Today" : " · " + D.prettyDate(D.puzzleDate(W.LAUNCH, n)));
    $("e-big").textContent = headline(g, s.year);
    $("e-rank").textContent = rank(g, s.year);
    $("e-grid").textContent = g.map(function (v) { return square(off(v, s.year)); }).join("");
    $("e-photo").src = "rooms/" + n + ".webp";
    $("e-year").textContent = "The year was " + s.year + ".";
    $("share-status").textContent = ""; $("share-text").hidden = true;

    const list = $("recap"); list.innerHTML = "";
    s.things.slice().reverse().forEach(function (p, i) {
      const li = document.createElement("li"), y = document.createElement("b"), t = document.createElement("span"), b = document.createElement("small");
      if (!i) li.className = "hero";
      y.textContent = p.year; b.textContent = p.basis + "."; t.append(p.name, b); li.append(y, t); list.appendChild(li);
    });

    // Stats and a note. No countdowns, no "don't lose your streak": the studio's no-guilt rule.
    const st = D.stats(GAME, todayN, TRIES), notes = [];
    if (n === todayN) {
      if (fresh && st.current === 1 && st.best > 1) notes.push("Your streak is in a shoebox under the bed. Day 1 starts now.");
      else if (st.current > 1) notes.push("That's " + st.current + " days in a row.");
      notes.push("New room tomorrow.");
    } else notes.push("Archive room: saved, but it doesn't change your streak.");
    $("e-note").textContent = notes.join(" ");
    const solved = st.played - st.spread[0];
    $("stats").innerHTML = "";
    [["Played", st.played], ["Solved", solved], ["Streak", st.current], ["Best streak", st.best]].forEach(function (c) {
      const d = document.createElement("div"), dt = document.createElement("dt"), dd = document.createElement("dd");
      dt.textContent = c[0]; dd.textContent = c[1]; d.append(dt, dd); $("stats").appendChild(d);
    });
    const most = Math.max.apply(null, st.spread.concat([1])), mine = won ? TRIES + 1 - g.length : 0;
    $("spread").innerHTML = "";
    [4, 3, 2, 1, 0].forEach(function (k) {
      const row = document.createElement("div"), b = document.createElement("b"), bar = document.createElement("span");
      if (k === mine) row.className = "mine";
      b.textContent = k ? TRIES + 1 - k : "✗"; b.setAttribute("aria-label", k ? "Got it in " + (TRIES + 1 - k) : "Ran out of tries");
      bar.textContent = st.spread[k]; bar.style.width = Math.max(8, st.spread[k] / most * 100) + "%";
      row.append(b, bar); $("spread").appendChild(row);
    });
    show("end");
    ctl.land($("end"));
  }

  function archiveScreen() {
    const list = $("a-list"); list.innerHTML = "";
    for (let n = lastN; n >= 1; n--) {
      const res = getResult(n), li = document.createElement("li"), b = document.createElement("button"), t = document.createElement("span"), s = document.createElement("span"), num = document.createElement("b");
      b.type = "button"; b.className = "a-item" + (res ? " done" : ""); s.className = "a-score";
      num.textContent = "#" + n; t.append(num, " " + (n === todayN ? "Today" : D.prettyDate(D.puzzleDate(W.LAUNCH, n))));
      s.textContent = res ? W.resultText(res) : "Open ▶";
      b.append(t, s); b.addEventListener("click", function () { W.sound.click(); begin(n); });
      li.appendChild(b); list.appendChild(li);
    }
    show("archive");
    ctl.land($("a-list"));
  }

  function share() {
    const text = shareText(state.n, state.guesses, state.year);
    $("share-text").hidden = true;
    D.share(text, function (how) {
      $("share-status").textContent = how === "copied" ? "Copied. Paste it in the group chat." :
        how === "shared" ? "Shared." : how === "failed" ? "Couldn't copy automatically. Here it is to copy:" : "";
      if (how === "failed") { const box = $("share-text"); box.value = text; box.hidden = false; box.focus(); box.select(); }
    });
  }

  /* ---- Wiring ---- */
  const tap = function (id, fn) { $(id).addEventListener("click", fn); };
  tap("play-btn", function () { begin(todayN); });
  ["s-archive-btn", "e-archive-btn"].forEach(function (b) { tap(b, function () { W.sound.click(); archiveScreen(); }); });
  tap("a-back-btn", function () { W.sound.click(); startScreen(); });
  tap("menu-btn", function () { W.sound.click(); ctl.pause(); });
  tap("down", function () { step(-1); }); tap("up", function () { step(1); });
  tap("stamp-btn", guess);
  tap("zoom-in", function () { W.photo.zoom(1.5); }); tap("zoom-out", function () { W.photo.zoom(1 / 1.5); });
  tap("next-btn", function () { W.sound.click(); endScreen(state.n, state.guesses, state.fresh); });
  tap("share-btn", share);
  $("year").addEventListener("input", function () { if (state) { state.set = true; W.sound.tick(); pick(); } });
  $("year").addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); guess(); } });

  /* ---- Keyboard and controllers (../shared/controls.js). Directions move between the things in the photo and the
     date controls; the year, the stamp and the zoom also have buttons of their own, wherever you are. ---- */
  const inRoom = function () { return !$("room").hidden; };
  let nextStep = 0;
  const ctl = D.controls({
    actions: {
      move: { keys: ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "KeyW", "KeyS", "KeyA", "KeyD"], pad: [12, 13, 14, 15], label: "Move between things", touch: "Drag to look around" },
      confirm: { keys: ["Enter", "Space"], pad: [0], label: "See what it is", touch: "Tap it" },
      prev: { keys: ["KeyQ"], pad: [4], label: "One year earlier", touch: "−" },
      next: { keys: ["KeyE"], pad: [5], label: "One year later", touch: "+" },
      stamp: { keys: ["KeyF"], pad: [3], label: "Stamp the year", touch: "Stamp" },
      zoomIn: { keys: ["Equal", "NumpadAdd"], pad: [7], label: "Zoom in", touch: "Pinch" },
      zoomOut: { keys: ["Minus", "NumpadSubtract"], pad: [6], label: "Zoom out", touch: "Pinch" }
    },
    help: "<p>You found an old photo. The date stamp is smudged.</p><ul>" +
      "<li>The photo was taken the year the <b>newest thing</b> in it came out in the US. Old stuff can be anywhere, because nobody throws anything away.</li>" +
      "<li>Look at things to see what they are, then set the date stamp. If it has no name, it doesn't count.</li>" +
      "<li>Four tries, no clock. Each miss puts a year on one thing in the room.</li>" +
      "<li>On a controller, the right stick slides the photo.</li></ul>",
    table: ["move", "confirm", "prev", "next", "stamp", "zoomIn", "zoomOut", "pause", "help", "mute"],
    sound: W.sound,
    play: function () { return inRoom() ? $("room") : null; },
    quit: startScreen, // guesses are saved, so "Keep going" carries on
    back: function () { if ($("start").hidden) startScreen(); },
    tick: function (io) {
      if (!inRoom()) return;
      const a = io.aim(), t = performance.now();
      if (a.x || a.y) W.photo.pan(a.x * 14, a.y * 14);
      if (io.held("zoomIn")) W.photo.zoom(1.03); else if (io.held("zoomOut")) W.photo.zoom(1 / 1.03);
      const by = io.held("next") ? 1 : io.held("prev") ? -1 : 0;
      if (io.hit("next") || io.hit("prev")) { step(by); nextStep = t + 400; } // then repeats while held
      else if (by && t > nextStep) { step(by); nextStep = t + 90; }
      if (io.hit("stamp") || (io.hit("confirm") && document.activeElement === $("year"))) guess();
    }
  });
  document.addEventListener("keydown", function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey || !inRoom() || ctl.open()) return;
    if (e.code === "KeyQ") step(-1);
    else if (e.code === "KeyE") step(1);
    else if (e.code === "Equal" || e.code === "NumpadAdd") W.photo.zoom(1.25);
    else if (e.code === "Minus" || e.code === "NumpadSubtract") W.photo.zoom(1 / 1.25);
    else if (e.code === "KeyF" && !e.repeat) guess();
  });

  // A tab left open overnight: move on to the new day, unless a room is open.
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden && D.today() !== today && $("room").hidden) location.reload();
  });

  $("head-icon").appendChild(D.spriteCanvas("snapshot", 1));
  W.photo.init(look);
  W.debug = { reset: function () { try { localStorage.removeItem("mld." + GAME); localStorage.removeItem(PROGRESS); } catch (e) { /* ignore */ } location.reload(); } };

  const p = parseInt(new URLSearchParams(location.search).get("p"), 10);
  if (p >= 1 && p <= lastN) begin(p); else startScreen();
})();
