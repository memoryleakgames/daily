/* Then vs Now – screens and game flow. Needs daily.js, sprites.js, items.js, schedule.js and audio.js first.
   Screens: start, round, end, archive. ?p=N opens archive puzzle N; ?date=YYYY-MM-DD pretends it's that day.
   Console helpers: TVN.debug.reset() forgets this device's results; TVN.debug.puzzle(n) plays puzzle n. */
(function () {
  "use strict";
  const D = window.Daily, T = window.TVN;
  const GAME = "then-vs-now";
  const LAUNCH = D.LAUNCH[GAME]; // puzzle #1's date, set in shared/daily.js
  const URL_SHARE = "https://memoryleakgames.com/daily/then-vs-now/";
  const ROUNDS = 5;
  const RANKS = ["Paid in exposure", "Thinks a pound of coffee is $3", "Still quotes 1999 prices",
    "Knows what a stamp costs", "Coupon clipper", "Fed chair material"];
  const PROGRESS = "mld." + GAME + ".progress";

  const $ = function (id) { return document.getElementById(id); };
  const cpi = T.DATA.cpi;
  const byId = {};
  T.DATA.items.forEach(function (it) { byId[it.id] = it; });

  const today = D.today();
  let todayN = D.puzzleNumber(LAUNCH, today);
  const preview = todayN < 1;
  if (preview) todayN = 1;
  const lastN = Math.min(todayN, T.SCHEDULE.length);

  let state = null; // { n, rounds, picks, i, revealed }

  /* ---- Rounds ---- */
  function makeRound(key) {
    const parts = key.split("@"), it = byId[parts[0]], year = parts[1];
    const then = it.then[year], nowYear = it.now[0], now = it.now[1];
    const infl = then * cpi[nowYear] / cpi[year];
    const ans = infl === 0 ? "more" : now === 0 ? "less" : now > infl ? "more" : "less";
    return { item: it, year: +year, then: then, nowYear: nowYear, now: now, infl: infl, ans: ans };
  }
  function puzzle(n) { return (T.SCHEDULE[n - 1] || []).map(makeRound); }

  /* ---- Money ---- */
  function hasFraction(x) { return Math.abs(x * 100 - Math.round(x * 100)) > 1e-6; }
  // Show tenths of a cent only for items priced that finely (electricity, storage); whole dollars stay whole.
  function money(p, round) {
    if (p === 0) return "Free";
    const it = round.item;
    const fine = [it.now[1]].concat(Object.values(it.then)).some(function (v) { return v < 1 && hasFraction(v); });
    if (p < 1) {
      const c = p * 100;
      return (fine ? (c < 10 ? c.toFixed(1) : c.toFixed(1).replace(/\.0$/, "")) : String(Math.round(c))) + "¢";
    }
    if (p >= 100) return "$" + Math.round(p).toLocaleString("en-US");
    return "$" + (Math.abs(p - Math.round(p)) < 0.005 && !hasFraction(p) ? String(Math.round(p)) : p.toFixed(2));
  }
  function gapText(r) {
    if (r.infl === 0) return "It was free in " + r.year + ".";
    if (r.now === 0) return "That's 100% less than inflation alone.";
    const pct = Math.round(Math.abs(r.now / r.infl - 1) * 100);
    return pct + "% " + (r.ans === "more" ? "more" : "less") + " than inflation alone.";
  }

  /* ---- Saved results ---- */
  // Is n today's puzzle, with the game launched? Only these plays count toward a streak.
  function isLive(n) { return n === todayN && !preview; }
  function getResult(n) { return D.result(GAME, n, isLive(n)); }

  /* ---- Saved progress (so a reload mid-puzzle doesn't give a second go) ---- */
  function getProgress() { try { return JSON.parse(localStorage.getItem(PROGRESS) || "null"); } catch (e) { return null; } }
  function setProgress(p) { try { if (p) localStorage.setItem(PROGRESS, JSON.stringify(p)); else localStorage.removeItem(PROGRESS); } catch (e) { /* ignore */ } }

  // Picks so far for puzzle n. Today's live puzzle never carries on from picks made in the pre-launch preview.
  function picksSoFar(n) {
    const p = getProgress();
    return p && p.n === n && (p.on || !isLive(n)) ? p.r.slice(0, ROUNDS) : [];
  }

  /* ---- Screens ---- */
  function show(id) {
    ["start", "round", "end", "archive"].forEach(function (s) { $(s).hidden = s !== id; });
    document.body.classList.toggle("in-shop", id === "round"); // the round is a full-screen shop; menus stay studio
    window.scrollTo(0, 0);
  }

  // A tab left open overnight: load the new day's puzzle, unless a round is open (that one still counts for its own day).
  function newDay() {
    if (D.today() === today || !$("round").hidden) return false;
    location.replace(location.pathname); // without ?p=N, which would reopen an archive puzzle
    return true;
  }

  function startScreen() {
    $("round").hidden = true;
    if (newDay()) return;
    const done = getResult(todayN);
    $("s-kicker").textContent = "Puzzle #" + todayN + " · " + D.prettyDate(preview ? today : D.puzzleDate(LAUNCH, todayN)) + (preview ? " · Preview" : "");
    $("head-num").textContent = "MemoryLeak Daily · #" + todayN;
    const st = D.stats(GAME, todayN, ROUNDS);
    const notes = [];
    if (todayN > T.SCHEDULE.length) {
      $("play-btn").hidden = true;
      notes.push("We're printing new price tags. Today's puzzle isn't ready yet; the archive is.");
    } else {
      $("play-btn").hidden = false;
      $("play-btn").textContent = done ? "See today's result ▶" : (picksSoFar(todayN).length ? "Keep going ▶" : "Play today's puzzle ▶");
    }
    if (st.current > 1) notes.push("Streak: " + st.current + " days in a row.");
    if (preview) notes.push("Preview: puzzle #1 goes live on " + D.prettyDate(LAUNCH) + ".");
    $("s-note").textContent = notes.join(" ");
    show("start");
    ctl.land($("start"));
  }

  function begin(n) {
    const saved = getResult(n);
    if (saved) return endScreen(n, saved.r);
    const rounds = puzzle(n);
    if (rounds.length !== ROUNDS) return startScreen();
    const picks = picksSoFar(n);
    state = { n: n, rounds: rounds, picks: picks, i: picks.length, revealed: false };
    $("head-num").textContent = "MemoryLeak Daily · #" + n;
    if (state.i >= ROUNDS) return finish();
    showRound();
  }

  function showRound() {
    const r = state.rounds[state.i];
    state.revealed = false; state.ready = false;
    $("r-num").textContent = "Round " + (state.i + 1) + " of " + ROUNDS;
    pips();
    const art = $("product"); art.innerHTML = "";
    art.appendChild(D.spriteCanvas(r.item.cat, 1, D.CATEGORY_NAMES[r.item.cat])); // CSS scales it up in whole steps
    art.style.setProperty("--gap", spriteGap(r.item.cat)); // so the product stands on the shelf
    art.classList.remove("drop"); void art.offsetWidth; art.classList.add("drop");
    $("item-name").textContent = r.item.name;
    $("sticker").hidden = true; $("sticker").classList.remove("slap");
    $("then-label").textContent = "Then (" + r.year + ")";
    $("then-price").textContent = money(r.then, r);
    $("infl-label").textContent = "With inflation alone (" + r.nowYear + ")";
    $("infl-price").textContent = r.infl === 0 ? "Still free" : money(r.infl, r);
    $("ask").textContent = "In " + r.nowYear + " it really costs…";
    // Fill the shelf talker now (still hidden) so it reserves its space and the shelf stays put on the reveal.
    fillReveal(r, r.ans === "more" ? "Right! It's more." : "Nope. It's less.");
    $("choose").hidden = false; $("reveal").hidden = true;
    $("round").classList.remove("was-right", "was-wrong");
    show("round");
    T.shop.fit();
    T.shop.restock(state.n * 10 + state.i + 1); // new stock on the shelves each round
    $("item-name").focus({ preventScroll: true });
  }

  function fillReveal(r, verdict) {
    $("verdict").textContent = verdict;
    $("real").innerHTML = "";
    const b = document.createElement("b");
    b.textContent = r.now === 0 ? "Free" : money(r.now, r);
    $("real").append("Today: ", b, " · " + gapText(r));
    $("joke").textContent = r.item[r.ans] || "";
    $("next-btn").textContent = state.i + 1 < ROUNDS ? "Next ▶" : "See my score ▶";
  }

  // Empty art-pixel rows under a sprite, so it can stand on the shelf.
  function spriteGap(id) {
    let bottom = 0;
    (D.SPRITES[id] || []).forEach(function (op) {
      bottom = Math.max(bottom, op[0] === "l" ? Math.max(op[2], op[4]) + 1 : op[2] + op[4]);
    });
    return Math.max(0, 32 - bottom);
  }

  function pips() {
    const el = $("pips"); el.innerHTML = "";
    for (let k = 0; k < ROUNDS; k++) {
      const s = document.createElement("span");
      if (k < state.picks.length) s.className = state.picks[k] ? "right" : "wrong";
      else if (k === state.i) s.className = "now";
      el.appendChild(s);
    }
  }

  function guess(pick) {
    if (!state || state.revealed || $("round").hidden) return;
    const r = state.rounds[state.i];
    const ok = pick === r.ans;
    state.revealed = true;
    state.picks.push(ok ? 1 : 0);
    setProgress({ n: state.n, r: state.picks, on: isLive(state.n) });
    $("choose").hidden = true;
    const today = r.now === 0 ? "Free" : money(r.now, r);
    $("sticker-price").textContent = today;
    // The pricing gun swoops in and stickers today's price over the ticket, then the shelf talker shows the verdict.
    T.gunAt($("sticker"), function () {
      T.sound.gun();
      const st = $("sticker"); st.hidden = false; st.classList.remove("slap"); void st.offsetWidth; st.classList.add("slap");
      setTimeout(function () { if (ok) T.sound.right(); else T.sound.wrong(); }, 120);
    }, function () { reveal(r, ok); });
  }

  function reveal(r, ok) {
    if (!state || state.ready) return;
    pips();
    $("round").classList.add(ok ? "was-right" : "was-wrong");
    fillReveal(r, (ok ? "Right! " : "Nope. ") + "It's " + r.ans + ".");
    $("reveal").hidden = false;
    state.ready = true;
    T.shop.draw();
    $("next-btn").focus({ preventScroll: true });
  }

  function next() {
    if (!state || !state.ready) return;
    T.sound.click();
    state.i++;
    if (state.i < ROUNDS) showRound(); else finish();
  }

  function finish() {
    const n = state.n, score = state.picks.reduce(function (a, b) { return a + b; }, 0);
    D.saveResult(GAME, n, score, state.picks, isLive(n));
    setProgress(null);
    T.sound.done();
    endScreen(n, state.picks, true);
  }

  function shareText(n, picks) {
    const score = picks.reduce(function (a, b) { return a + b; }, 0);
    return "MemoryLeak Daily · Then vs Now #" + n + "\n" +
      picks.map(function (p) { return p ? "🟩" : "🟥"; }).join("") + "  " + score + "/" + ROUNDS + "\n" +
      "Rank: " + RANKS[score] + "\n" + URL_SHARE;
  }

  function endScreen(n, picks, fresh) {
    const rounds = puzzle(n);
    const score = picks.reduce(function (a, b) { return a + b; }, 0);
    state = { n: n, rounds: rounds, picks: picks, i: ROUNDS, revealed: false };
    $("head-num").textContent = "MemoryLeak Daily · #" + n;
    $("e-kicker").textContent = "Puzzle #" + n + (n === todayN ? " · Today" : " · " + D.prettyDate(D.puzzleDate(LAUNCH, n)));
    $("e-score").textContent = score;
    $("e-rank").textContent = RANKS[score];
    $("e-grid").textContent = picks.map(function (p) { return p ? "🟩" : "🟥"; }).join("");
    $("share-status").textContent = "";

    // Recap of the five rounds.
    const list = $("recap"); list.innerHTML = "";
    rounds.forEach(function (r, k) {
      const li = document.createElement("li");
      li.className = picks[k] ? "right" : "wrong";
      li.appendChild(D.spriteCanvas(r.item.cat, 1));
      const t = document.createElement("span");
      const name = document.createElement("b"); name.textContent = r.item.name + " (" + r.year + ")";
      const line = document.createElement("small");
      line.textContent = money(r.then, r) + " then · " + (r.now === 0 ? "free" : money(r.now, r)) + " now: " + r.ans + " than inflation";
      t.append(name, line);
      const mark = document.createElement("i"); mark.textContent = picks[k] ? "✓" : "✗";
      mark.setAttribute("aria-label", picks[k] ? "You got it right" : "You got it wrong");
      li.append(t, mark);
      list.appendChild(li);
    });

    // Stats and a note. No countdowns, no "don't lose your streak": the studio's no-guilt rule.
    const st = D.stats(GAME, todayN, ROUNDS);
    const notes = [];
    if (n === todayN && !preview) {
      if (fresh && st.current === 1 && st.best > 1) notes.push("Your streak has been archived, like your old blog. Day 1 starts now.");
      else if (st.current > 1) notes.push("That's " + st.current + " days in a row.");
      notes.push("New puzzle tomorrow.");
    } else if (n !== todayN) {
      notes.push("Archive puzzle: saved, but it doesn't change your streak.");
    }
    $("e-note").textContent = notes.join(" ");
    const cells = [["Played", st.played], ["Streak", st.current], ["Best streak", st.best],
      ["Average", st.played ? st.average.toFixed(1) : "–"]];
    $("stats").innerHTML = "";
    cells.forEach(function (c) {
      const d = document.createElement("div"), dt = document.createElement("dt"), dd = document.createElement("dd");
      dt.textContent = c[0]; dd.textContent = c[1]; d.append(dt, dd); $("stats").appendChild(d);
    });
    const most = Math.max.apply(null, st.spread.concat([1]));
    $("spread").innerHTML = "";
    for (let s = ROUNDS; s >= 0; s--) {
      const row = document.createElement("div"); if (s === score) row.className = "mine";
      const k = document.createElement("b"); k.textContent = s;
      const bar = document.createElement("span"); bar.textContent = st.spread[s];
      bar.style.width = Math.max(8, (st.spread[s] / most) * 100) + "%";
      row.append(k, bar); $("spread").appendChild(row);
    }
    show("end");
    ctl.land($("end"));
  }

  function archiveScreen() {
    const list = $("a-list"); list.innerHTML = "";
    for (let n = lastN; n >= 1; n--) {
      const res = getResult(n);
      const li = document.createElement("li");
      const b = document.createElement("button"); b.type = "button"; b.className = "a-item" + (res ? " done" : "");
      const t = document.createElement("span");
      t.innerHTML = "<b>#" + n + "</b> " + (n === todayN ? "Today" : D.prettyDate(D.puzzleDate(LAUNCH, n)));
      const s = document.createElement("span"); s.className = "a-score";
      s.textContent = res ? res.s + "/" + ROUNDS : "Play ▶";
      b.append(t, s);
      b.addEventListener("click", function () { T.sound.click(); begin(n); });
      li.appendChild(b); list.appendChild(li);
    }
    show("archive");
    ctl.land($("a-list"));
  }

  function share() {
    const text = shareText(state.n, state.picks);
    $("share-text").hidden = true;
    D.share(text, function (how) {
      $("share-status").textContent = how === "copied" ? "Copied. Paste it in the group chat." :
        how === "shared" ? "Shared." : how === "failed" ? "Couldn't copy automatically. Here it is to copy:" : "";
      if (how === "failed") {
        const box = $("share-text");
        box.value = text; box.hidden = false; box.focus(); box.select();
      }
    });
  }

  /* ---- Wiring ---- */
  function tap(id, fn) {
    $(id).addEventListener("click", function () { T.sound.unlock(); fn(); });
  }
  tap("play-btn", function () { T.sound.click(); if (!newDay()) begin(todayN); });
  tap("s-archive-btn", function () { T.sound.click(); archiveScreen(); });
  tap("e-archive-btn", function () { T.sound.click(); archiveScreen(); });
  tap("a-back-btn", function () { T.sound.click(); startScreen(); });
  tap("more-btn", function () { guess("more"); });
  tap("less-btn", function () { guess("less"); });
  tap("next-btn", next);
  tap("share-btn", share);

  /* ---- Keyboard and controllers (../shared/controls.js): up is more, down is less, straight from the shelf ---- */
  const inRound = function () { return !$("round").hidden; };
  const ctl = D.controls({
    actions: {
      up: { keys: ["ArrowUp", "KeyW"], pad: [12], axis: [1, -1], label: "It costs more", touch: "More" },
      down: { keys: ["ArrowDown", "KeyS"], pad: [13], axis: [1, 1], label: "It costs less", touch: "Less" },
      confirm: { keys: ["Enter", "Space"], pad: [0], label: "Next", touch: "Next" }
    },
    help: "<p>Five prices from back then. Did they beat inflation?</p><ul>" +
      "<li>You see something's price in an old year, and what it <b>would</b> cost today if it had only kept up with inflation.</li>" +
      "<li>Guess: does it <b>really</b> cost more or less than that today?</li>" +
      "<li>Five rounds, about a minute. A new puzzle every day at midnight.</li></ul>",
    table: ["up", "down", "confirm", "pause", "help", "mute"],
    sound: T.sound,
    play: function () { return inRound() ? $("round") : null; },
    free: true,
    quit: startScreen, // picks so far are saved, so "Keep going" carries on
    back: function () { if ($("start").hidden) startScreen(); },
    apply: function () { if (inRound()) T.shop.fit(); },
    tick: function (io) {
      if (!inRound()) return;
      if (io.hit("back")) ctl.pause();
      else if (state.ready) { if (io.hit("confirm") || io.hit("right")) next(); }
      else if (io.hit("up")) guess("more");
      else if (io.hit("down")) guess("less");
    }
  });
  $("menu-btn").addEventListener("click", function () { T.sound.click(); ctl.pause(); });

  document.addEventListener("keydown", function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || !inRound() || ctl.open()) return;
    if (!state.revealed && (e.code === "ArrowUp" || e.code === "KeyW")) { e.preventDefault(); guess("more"); }
    else if (!state.revealed && (e.code === "ArrowDown" || e.code === "KeyS")) { e.preventDefault(); guess("less"); }
    else if (state.ready && (e.code === "ArrowRight" || e.code === "KeyD")) { e.preventDefault(); next(); } // Enter/Space press the focused Next button
  });

  document.addEventListener("visibilitychange", function () { if (!document.hidden) newDay(); });
  window.addEventListener("focus", newDay);
  window.addEventListener("pageshow", newDay);

  T.shop.init();
  if (/[?&]motion(=|&|$)/.test(location.search)) document.body.classList.add("motion"); // test: animate despite reduced motion
  const icon = D.spriteCanvas("tag", 1); $("head-icon").appendChild(icon);

  T.debug = {
    reset: function () { try { localStorage.removeItem("mld." + GAME); localStorage.removeItem(PROGRESS); } catch (e) { /* ignore */ } location.reload(); },
    puzzle: function (n) { begin(n); }
  };

  // Open: ?p=N goes straight to an archive puzzle; otherwise the start screen.
  const p = parseInt(new URLSearchParams(location.search).get("p"), 10);
  if (p >= 1 && p <= lastN) begin(p); else startScreen();
})();
