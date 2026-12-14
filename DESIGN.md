# MemoryLeak Daily: Then vs Now – design (approved 4 Dec 2026)

Full design doc: https://claude.ai/artifact/WJwJzTb2rX3C5Fp6xhacqh. This is the short version kept with the code.

*Five prices a day. Did they beat inflation?*

## Shape
- Repo `daily` → memoryleakgames.com/daily/ is a small hub; Then vs Now lives at /daily/then-vs-now/ from day one, so
  links never move when What Year Is This Room? joins. Shared streak/stats/share code for all Daily games.
- A round: item and year, its old price, and what it would cost now with inflation alone. Guess: does it really
  cost **more** or **less** today? Reveal the real price, the % gap and a joke.
- 5 rounds a day, 1 point each; a rank title per score (0–5). Easy to hard; both answers every day; no round within
  10% of the inflation price.

## Daily puzzle
- Puzzle number from the player's local date; new puzzle at local midnight. The schedule ships in a JS file, built by
  a script from the item list. Launch with 90 days; after that they start again from #1 unless more are added.

## Content
- US dollars, US sources and American English. About 75–100 items, each priced in several years (mostly 1985–2010) so an
  item can return with a different year. Claude drafts items, prices, sources and jokes; the owner reviews all writing;
  every price is fact-checked against its source before launch.

## Streaks, sharing, archive
- Streak, best streak, played, average and score spread, in localStorage only. No nagging of any kind; a broken
  streak gets a joke. Archive plays are saved but never change the streak.
- Share: plain text, no spoilers (🟩/🟥 only), puzzle number, score, rank title and link. Share sheet on phones,
  clipboard on desktop. One fixed 1200x630 preview for the game and one for the hub.
- Archive: every past puzzle, newest first, with your score.

## Look, sound, devices, analytics
- Studio frame with sunny (start, end, archive, hub, share cards); glow for right, coral for wrong.
  12 code-drawn 32x32 category sprites.
- Refit (6 Dec 2026, owner's picks): the round is a world of its own, a 90s corner shop drawn as a pixel scene on a
  canvas: pegboard gondola shelving restocked with generic packaging each round, a flickering strip light, lino floor.
  The round's item stands on the middle shelf with a shelf-edge ticket (then price, inflation price). On a pick, a
  pricing gun swoops in and stickers today's price over the ticket's corner ("ka-chunk"), then a yellow shelf talker
  shows the verdict, today's price and the joke. Only the round changed; menus, hub and rules are as before.
- Synthesized cash-register ding / receipt buzz / pricing-gun ka-chunk, shared mute.
- Touch, mouse and keyboard; installable; main buttons visible at 700x260.
- Cloudflare page views only.

## Not in the first version
Global stats, leaderboards, accounts, cross-device streaks, the second Daily game.

# MemoryLeak Daily: What Year Is This Room? – design (approved 6 Dec 2026)

Full design doc: https://claude.ai/artifact/8YeqLf1gM6Su5oTirVedni. This is the short version kept with the code.

*One old photo. The date stamp is smudged. What year is it?*

- The photo was taken the year the **newest thing** in it came out. Older things can be in any room. Years 1980 to 2015;
  bedrooms, living rooms, kitchens and offices. Only things you can tap count, and names never give a year.
- Drag, pinch or scroll to look around; tap a thing for its name. Set the orange date stamp and stamp it. 4 tries, no clock.
- A miss says earlier or later and how close, and puts a year on one older thing: an old one first, then nearer the
  answer (the last clue is the second newest). At the end everything gets its year and the newest is circled, with a joke.
- Things go by their real product names and look close to the real thing, with no logos (owner's call, 6 Dec 2026).
- 🟩 right year, 🟨 1–2 out, 🟧 3–5 out, 🟥 6+ out. Share text never gives the year or the room.
- Room #1 is Fri 1 Jan 2027, with its own numbers. Nothing is playable before then: no preview. 60 rooms at launch.
- Playing that day counts for the streak, right or wrong. Archive plays never change it. No reminders.
- Look: the room is a full-screen flash snapshot (modelled and rendered in Blender, then faded and grained). Menus,
  results and archive keep the studio look with date-stamp orange #FF8A2B.
- Hub: two equal cards with their own streaks, the one not played today first, and a small joke when both are done.
