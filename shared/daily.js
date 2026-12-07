/* MemoryLeak Daily – code shared by every Daily game and the hub.
   Classic script: everything hangs off window.Daily.

   Puzzle numbers come from the player's own local calendar date: puzzle #1 is the game's launch date, and a new
   puzzle starts at local midnight. Saved data is browser-only (localStorage), one key per game:
     "mld.<game>" = { v: 1, days: { "<puzzle #>": { s: score, r: [1,0,…], on: true if played on its own day } } }
   Streak = puzzles in a row played on their own day, ending today or yesterday. Archive plays never count.
   There are no reminders, timers or warnings on purpose: the studio's no-guilt rule. */
(function () {
  "use strict";
  const D = (window.Daily = window.Daily || {});
  const DAY = 86400000;

  // Each game's puzzle #1 date. Then vs Now's is PROVISIONAL: set the real launch day before going live
  // (before it, the game plays #1 as a preview and nothing counts toward a streak).
  D.LAUNCH = { "then-vs-now": "2026-12-14" };

  function store(key, val) {
    try {
      if (val === undefined) return JSON.parse(localStorage.getItem(key) || "null");
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) { return null; } // private mode or blocked storage: the game still plays, it just won't remember
    return val;
  }

  /* ---- Dates ---- */
  // "YYYY-MM-DD" for a Date in the player's local time zone.
  D.dateKey = function (d) {
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  };
  // Whole days between two "YYYY-MM-DD" keys (counted in UTC so daylight saving can't shift it).
  D.daysBetween = function (a, b) {
    const pa = a.split("-").map(Number), pb = b.split("-").map(Number);
    return Math.round((Date.UTC(pb[0], pb[1] - 1, pb[2]) - Date.UTC(pa[0], pa[1] - 1, pa[2])) / DAY);
  };
  D.addDays = function (key, n) {
    const p = key.split("-").map(Number);
    const d = new Date(Date.UTC(p[0], p[1] - 1, p[2]) + n * DAY);
    return d.getUTCFullYear() + "-" + String(d.getUTCMonth() + 1).padStart(2, "0") + "-" + String(d.getUTCDate()).padStart(2, "0");
  };
  // Today's key. ?date=YYYY-MM-DD in the address pretends it's another day (for testing).
  D.today = function () {
    const q = new URLSearchParams(location.search).get("date");
    return q && /^\d{4}-\d{2}-\d{2}$/.test(q) ? q : D.dateKey(new Date());
  };
  // Puzzle number for a date (1 on launch day; 0 or less before it).
  D.puzzleNumber = function (launch, key) { return D.daysBetween(launch, key || D.today()) + 1; };
  D.puzzleDate = function (launch, n) { return D.addDays(launch, n - 1); };
  D.prettyDate = function (key) {
    const p = key.split("-").map(Number);
    return new Date(p[0], p[1] - 1, p[2]).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short", year: "numeric" });
  };

  /* ---- Saved results ---- */
  D.load = function (game) {
    const s = store("mld." + game);
    return s && s.v === 1 && s.days ? s : { v: 1, days: {} };
  };
  D.saveResult = function (game, n, score, rounds, onDay) {
    const s = D.load(game);
    // The first play of a puzzle is the one that counts, except that a play on the day replaces a pre-launch preview.
    const old = s.days[n];
    if (!old || (onDay && !old.on)) s.days[n] = { s: score, r: rounds, on: !!onDay };
    store("mld." + game, s);
    return s;
  };
  // `live`: true when n is today's puzzle and the game has launched. A preview play (on: false) is then ignored,
  // so people who tried the preview can still play puzzle #1 on launch day.
  D.result = function (game, n, live) {
    const r = D.load(game).days[n];
    return r && (r.on || !live) ? r : null;
  };

  // Stats for a game, as of puzzle number `today`.
  D.stats = function (game, today, maxScore) {
    const days = D.load(game).days;
    const nums = Object.keys(days).map(Number);
    const spread = [];
    for (let i = 0; i <= maxScore; i++) spread.push(0);
    let total = 0;
    nums.forEach(function (n) { spread[days[n].s] = (spread[days[n].s] || 0) + 1; total += days[n].s; });
    const onDay = function (n) { return days[n] && days[n].on; };
    // Current streak: back from today (or from yesterday if today isn't played yet).
    let cur = 0, n = onDay(today) ? today : today - 1;
    while (onDay(n)) { cur++; n--; }
    // Best streak over all on-the-day plays.
    let best = 0, run = 0;
    nums.filter(onDay).sort(function (a, b) { return a - b; }).forEach(function (m, i, arr) {
      run = i > 0 && arr[i - 1] === m - 1 ? run + 1 : 1;
      best = Math.max(best, run);
    });
    return { played: nums.length, current: cur, best: best, spread: spread, average: nums.length ? total / nums.length : 0 };
  };

  /* ---- Sharing ---- */
  // Phones get the share sheet; everything else copies the text. `done(how)` gets "shared", "copied" or "failed".
  D.share = function (text, done) {
    done = done || function () {};
    const copy = function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { done("copied"); }, legacy);
      } else legacy();
    };
    const legacy = function () {
      const t = document.createElement("textarea");
      t.value = text; t.setAttribute("readonly", ""); t.style.position = "fixed"; t.style.opacity = "0";
      document.body.appendChild(t); t.select();
      let ok = false;
      try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      t.remove();
      done(ok ? "copied" : "failed");
    };
    const touch = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
    if (navigator.share && touch) {
      navigator.share({ text: text }).then(function () { done("shared"); }, function (e) {
        if (e && e.name === "AbortError") done("cancelled"); else copy();
      });
    } else copy();
  };

  /* ---- Sound setting shared by all Daily games ---- */
  D.muted = function (m) {
    if (m === undefined) return store("mld.muted") === true;
    store("mld.muted", !!m);
    return !!m;
  };
})();
