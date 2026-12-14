"""Build Then vs Now's daily schedule.   python tools/make_schedule.py [--days N] [--rebuild] [--report]

Reads the items from then-vs-now/js/items.js and writes then-vs-now/js/schedule.js: one list of 5 rounds per
puzzle, puzzle #1 first. Each round is "item-id@year".

Past days never change: the script keeps every day already in schedule.js and only adds days until there are N
(default 90). --rebuild throws the old schedule away; only do that before launch, or the archive changes.

After the last day the game starts again from puzzle #1 (game.js), so it never runs out. Adding days later first
writes in the repeats people have already played, up to two days from now, and puts new puzzles after them.

Rules for a day (relaxed step by step only when the item list can't meet them):
  - every round is a fair call: today's real price is more than 10% above or below the inflation-only price;
  - both answers appear, and never all five the same (at least 2 of each where possible);
  - at most 2 rounds from one category (3 from groceries, which holds about half the items);
  - an item isn't used again within 10 days, and the same item + year not within 60 days;
  - rounds run from the most obvious (biggest gap) to the closest call.
--report prints every item + year with its answer and gap, and any that are left out.
"""
import datetime
import json
import math
import random
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
ITEMS = ROOT / "then-vs-now" / "js" / "items.js"
OUT = ROOT / "then-vs-now" / "js" / "schedule.js"
FAIR = 0.10           # leave out rounds within 10% of the inflation price
ITEM_GAP, COMBO_GAP = 10, 60


def load():
    src = ITEMS.read_text(encoding="utf-8")
    m = re.search(r"/\*ITEMS\*/(.*?)/\*ITEMS\*/", src, re.S)
    if not m:
        sys.exit("items.js: ITEMS markers not found")
    data = json.loads(m.group(1))
    cpi = {int(k): v for k, v in data["cpi"].items()}
    rounds, left_out, ids, missing = [], [], set(), []
    for it in data["items"]:
        if it["id"] in ids:
            sys.exit(f"duplicate item id {it['id']}")
        ids.add(it["id"])
        ny, now = it["now"]
        for y, then in it["then"].items():
            y = int(y)
            if y not in cpi or ny not in cpi:
                sys.exit(f"{it['id']}: no CPI for {y} or {ny}")
            infl = then * cpi[ny] / cpi[y]
            if infl == 0:
                ans, gap = "more", 3.0
            elif now == 0:
                ans, gap = "less", 3.0
            else:
                r = now / infl
                ans, gap = ("more" if r > 1 else "less"), abs(math.log(r))
            row = {"key": f"{it['id']}@{y}", "id": it["id"], "cat": it["cat"], "ans": ans, "gap": gap,
                   "infl": infl, "now": now}
            fair = gap > math.log(1 + FAIR)
            if fair and ans not in it:
                missing.append(f"{row['key']} is a '{ans}' round but the item has no '{ans}' joke")
            (rounds if fair else left_out).append(row)
    if missing:
        sys.exit("\n".join(missing))
    return rounds, left_out


def existing():
    if not OUT.exists() or "--rebuild" in sys.argv:
        return []
    m = re.search(r"TVN\.SCHEDULE = (\[.*?\]);", OUT.read_text(encoding="utf-8"), re.S)
    return json.loads(m.group(1)) if m else []


def shown_days():
    """How many puzzles could have been played by now, plus two days for time zones and publishing."""
    src = (ROOT / "shared" / "daily.js").read_text(encoding="utf-8")
    launch = re.search(r'"then-vs-now": "(\d{4}-\d{2}-\d{2})"', src).group(1)
    return (datetime.date.today() - datetime.date.fromisoformat(launch)).days + 3


def pick_day(pool, history, rng):
    """Pick 5 rounds for the next day, relaxing the rules only if needed."""
    for item_gap, combo_gap, min_each, max_cat in [(ITEM_GAP, COMBO_GAP, 2, 2), (7, 45, 2, 2), (5, 30, 1, 2),
                                                    (3, 14, 1, 3), (1, 1, 1, 5)]:
        recent_items = {k.split("@")[0] for day in history[-item_gap:] for k in day}
        recent_combos = {k for day in history[-combo_gap:] for k in day}
        ok = [r for r in pool if r["id"] not in recent_items and r["key"] not in recent_combos]
        for _ in range(200):
            rng.shuffle(ok)
            n_less = rng.choice([2, 3]) if min_each == 2 else rng.choice([1, 2, 3, 4])
            want = {"less": n_less, "more": 5 - n_less}
            day, ids, cats = [], set(), {}
            # One obvious opener and one closer call, then fill.
            easy = [r for r in ok if r["gap"] > math.log(2)]
            hard = [r for r in ok if r["gap"] <= math.log(1.35)]
            for r in (easy[:1] + hard[:1] + ok):
                if len(day) == 5:
                    break
                if r["id"] in ids or want[r["ans"]] == 0 or cats.get(r["cat"], 0) >= max_cat + (r["cat"] == "groceries"):
                    continue
                day.append(r); ids.add(r["id"]); cats[r["cat"]] = cats.get(r["cat"], 0) + 1; want[r["ans"]] -= 1
            if len(day) == 5:
                day.sort(key=lambda r: -r["gap"])
                return [r["key"] for r in day]
    sys.exit(f"Couldn't build day {len(history) + 1}: add more items")


def main():
    days = 90
    if "--days" in sys.argv:
        days = int(sys.argv[sys.argv.index("--days") + 1])
    pool, left_out = load()
    if "--report" in sys.argv:
        for r in sorted(pool, key=lambda r: (r["ans"], -r["gap"])):
            print(f"  {r['ans']:4}  x{math.exp(r['gap']):6.2f}  {r['key']:28} infl {r['infl']:.2f}  now {r['now']}")
        for r in left_out:
            print(f"  LEFT OUT (within {int(FAIR*100)}%): {r['key']}  infl {r['infl']:.2f}  now {r['now']}")
    sched = existing()
    kept = len(sched)
    known = {r["key"] for r in pool} | {r["key"] for r in left_out}
    for i, day in enumerate(sched):
        for k in day:
            if k not in known:
                print(f"  warning: puzzle #{i + 1} uses {k}, which is no longer in items.js")
    if 0 < kept < days:
        shown = shown_days()
        if shown > kept and days < shown:
            sys.exit(f"Puzzles up to #{shown} may already have been played as repeats. Use --days {shown + 1} or more.")
        while len(sched) < shown:
            sched.append(sched[len(sched) % kept])
        if len(sched) > kept:
            print(f"Wrote in {len(sched) - kept} repeated days that were already shown.")
    rng = random.Random(20261204 + kept)
    while len(sched) < days:
        sched.append(pick_day(pool, sched, rng))
    lines = ",\n".join("    " + json.dumps(d) for d in sched)
    OUT.write_text(
        "/* Then vs Now – the daily schedule. Made by tools/make_schedule.py; don't edit by hand.\n"
        "   Puzzle #1 first; each round is \"item-id@year\" from items.js. */\n"
        "(function () {\n  \"use strict\";\n  const TVN = (window.TVN = window.TVN || {});\n"
        f"  TVN.SCHEDULE = [\n{lines}\n  ];\n}})();\n", encoding="utf-8", newline="\n")
    more = sum(1 for r in pool if r["ans"] == "more")
    use = {}
    for d in sched:
        for k in d:
            use[k.split("@")[0]] = use.get(k.split("@")[0], 0) + 1
    print(f"{len(pool)} fair rounds ({more} more, {len(pool) - more} less), {len(left_out)} left out.")
    print(f"Schedule: {len(sched)} days ({kept} kept, {len(sched) - kept} new). "
          f"Items used {min(use.values())}–{max(use.values())} times; {len(use)} of "
          f"{len({r['id'] for r in pool})} items used.")


if __name__ == "__main__":
    main()
