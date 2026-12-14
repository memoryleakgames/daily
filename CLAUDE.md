# MemoryLeak Daily (launching with Then vs Now)

Studio-wide rules (stack, look, palette, tone, git) are in `../CLAUDE.md`. This file adds Daily-specific detail.
Repo `memoryleakgames/daily`, served at https://memoryleakgames.com/daily/ (live; puzzle #1 = 14 Dec 2026, so
before that date the game plays #1 as a preview).
`DESIGN.md` holds the design the owner approved on 4 Dec 2026 (full doc: https://claude.ai/artifact/WJwJzTb2rX3C5Fp6xhacqh);
change it when the rules change. `CONTENT.md` tracks the price fact-check. Writing and prices review doc (all
player-facing copy and every price, generated from items.js on 4 Dec 2026): https://claude.ai/artifact/JBhX9WgxPmVbzAcZtru5Gm

## Layout
- `index.html` – the hub (/daily/): one card per Daily game with today's state and streak.
- `shared/` – used by the hub and every Daily game (classic scripts on `window.Daily`):
  - `daily.js` – `Daily.LAUNCH` (each game's puzzle #1 date), local-date puzzle numbers, saved results, streak/stats,
    share (share sheet on touch phones, clipboard elsewhere), shared mute.
  - `sprites.js` – 32x32 sprites as shape lists (`b` outlined box, `r` rect, `l` line) with the `PAL` colour letters;
    the 12 Then vs Now categories plus `tag` (the icon). `Daily.spriteCanvas(id, scale)` draws at whole scales.
  - `daily.css` – studio look, header, buttons, stats.
- `then-vs-now/` – the first game (/daily/then-vs-now/). Classic scripts on `window.TVN`; load order
  daily, sprites, items, schedule, audio, shop, game.
  - `js/items.js` – ALL content: the CPI table and every item (prices by year, now price, source, jokes). The block
    between the `/*ITEMS*/` markers must stay strict JSON (the schedule script parses it).
  - `js/schedule.js` – generated: 5 rounds ("item@year") per puzzle, puzzle #1 first. Never edit by hand.
  - `js/game.js` – screens (start, round, end, archive), keyboard (↑/M more, ↓/L less, Enter next).
  - `js/shop.js` – the round's world (refit 6 Dec 2026): a 90s corner shop drawn on `#shop-bg` around the round's
    HTML. The HTML lays out the product, the shelf ticket and the buttons; shop.js measures them (layout offsets, so
    animations don't count) and draws pegboard, shelves, stock (seeded per round), strip light and floor; plus the
    pricing gun (`TVN.gunAt`). Whole-step pixel scales: `--s` (shop) and `--p` (product), set by `TVN.shop.fit()`.
    The round is full-screen (`body.in-shop` hides the footer); every other screen keeps the studio look.
- `what-year/` – the second game (/daily/what-year/). Classic scripts on `window.WYR`; load order daily, sprites, launch,
  props, rooms, audio, photo, game. `js/launch.js` has its own launch date (1 Jan 2027; also used by the hub), no preview.
  - `js/props.js` – ALL content: every prop's name, year, source and joke. Strict JSON between the `/*PROPS*/` markers.
  - `js/rooms.js` and `rooms/N.webp` – generated. The answer is the newest prop's year. Never change a room once its day
    has come, and never change a prop's year without checking every room it is in (`make_rooms.py --report`).
  - `js/photo.js` – the pan-and-zoom photo, tap spots and date stamp. Console: `WYR.debug.reset()`.
- `tools/rooms/` – plans and renders the rooms (Blender 4.5). CONTENT.md has the steps for adding more.
- `social/what-year.html` – its link preview and home picture (`python tools/make_images.py --what-year`).
- `tools/make_schedule.py` – builds/extends the schedule. Keeps every existing day; `--days N` extends to N;
  `--report` lists every round with its answer and gap; `--rebuild` starts over (only before launch).
- `tools/make_images.py` – renders the link previews (`images/*-card.png`), the home page card (`images/home-card.png`,
  1200x675) and `icons/` with headless Edge from `social/card.html` and `tools/icon.html`. Then vs Now's two pictures
  draw the real shop with shop.js. The hub picture (`daily-card.png`) was kept as it was in the refit.

## Rules worth knowing
- Puzzle number = days since `Daily.LAUNCH[game]` by the player's local date, +1. New puzzle at local midnight.
  Before launch the game plays #1 as a "preview" that doesn't count for streaks.
- **Never change a scheduled day after launch** (the archive and shared numbers depend on it). Never change an item's
  `id` once scheduled. Fixing a price is fine; if the fix flips the answer, check that day still has both answers.
- Inflation = then × CPI[now year] / CPI[then year] (CPI-U annual averages in items.js). Rounds within 10% of the
  inflation price are left out by the script (coin-flips). Each round needs the joke for the answer it produces.
- After the last scheduled day the puzzles start again from #1 while the number keeps counting (`puzzle()` in game.js), so
  it never runs out (90 days at first: #91 repeats #1 on 14 Mar 2027). Adding days is optional. The script first writes in
  the repeats already shown, so run it on the day you publish.
- No guilt: no countdowns, reminders or "save your streak" warnings. A broken streak gets a joke.
- Saved data: `localStorage` `mld.<game>` (results by puzzle number), `mld.<game>.progress` (mid-puzzle picks, so a
  reload doesn't give a second go), `mld.muted`.
- Testing: `?date=YYYY-MM-DD` pretends it's that day; `?p=N` opens archive puzzle N; console `TVN.debug.reset()`;
  `?motion` plays the gun and other animations even when the device asks for reduced motion (the in-app browser does).
  Clipboard copy needs a real click (not a scripted one).
- Short screens: every screen's main button must show at 700x260 under the arcade bar (start uses a one-line intro
  there; in the round the ticket stands on the shelf beside the product, with More/Less and the shelf talker on the right).
- Local server: launch config `daily` (port 8160) in `memoryleakgames/.claude/launch.json` serves the studio folder,
  so the hub is at http://localhost:8160/daily/ and the game at http://localhost:8160/daily/then-vs-now/.
