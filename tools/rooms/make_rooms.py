"""Plan the daily rooms, then render them.

  python make_rooms.py --days 60            plan up to room 60 (keeps every room already in plan.json)
  python make_rooms.py --days 60 --rebuild  start the plan over (only before launch, 1 Jan 2027)
  python make_rooms.py --render             render rooms that have no picture yet, and write what-year/js/rooms.js
  python make_rooms.py --render 3 17        render those rooms again
  python make_rooms.py --card               render the picture-only room used by social/what-year.html
  python make_rooms.py --report             list every room with its answer

Rules: the answer is the year of the newest prop, and only one prop has that year. Props with no joke never decide an
answer. `soft` props only appear in rooms at least 2 years newer. A deciding prop comes back after 21 days at the
earliest, in another kind of room. Answers next to each other differ by 3 years or more."""
import json
import random
import subprocess
import sys
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
GAME = HERE.parent.parent / "what-year"
PLAN = HERE / "plan.json"
BLENDER = r"C:\Program Files\Blender Foundation\Blender 4.5\blender.exe"
ROOMS = {"bedroom": "b", "living": "l", "kitchen": "k", "office": "o"}
CONSOLES = {"woodconsole", "flapconsole", "blackcon", "greypurple", "greydisc", "threehandle", "tallblack", "curvywhite", "wandcon", "tabletpad", "slantblack"}
FIRST = ("pocketpet", "bedroom")  # room 1: a crowd-pleaser

src = (GAME / "js" / "props.js").read_text(encoding="utf8")
PROPS = {p["id"]: p for p in json.loads(src.split("/*PROPS*/")[1].split("/*END*/")[0])}


def slots(room):
    """Slot kinds per room, read from rooms.py without needing Blender."""
    text = (HERE / "rooms.py").read_text(encoding="utf8").split("SLOTS = ")[1].split("\nDECOR")[0]
    return [(k, i) for i, (k, _, _) in enumerate(eval(text)[room])]


def fits(size, kind):
    return size == kind or (size == "m" and kind == "l") or (size == "s" and kind == "m")


def furnish(room, hero, recent, r, big=()):
    """Pick the clutter and give everything a slot. Returns {slot index: prop id} or None."""
    year, free, out = hero["year"], slots(room), {}

    def put(p):
        opts = [s for s in free if s[0] == p["size"]] or [s for s in free if fits(p["size"], s[0])]
        if not opts:
            return False
        s = r.choice(opts)
        free.remove(s)
        out[s[1]] = p["id"]
        return True

    if not put(hero):
        return None
    pool = [p for p in PROPS.values() if ROOMS[room] in p["rooms"] and p["year"] < year and not (p.get("soft") and p["year"] > year - 2)]
    pool = [p for p in pool if p["id"] not in big]  # posters, scooters and the like don't come back for a few days
    near = [p for p in pool if p["year"] >= year - 9]
    r.shuffle(near)
    r.shuffle(pool)
    want, consoles = 9, int(hero["id"] in CONSOLES)
    near.sort(key=lambda p: p["id"] in recent)
    pool.sort(key=lambda p: p["id"] in recent)
    for p in near[:4] + pool:
        if len(out) >= want:
            break
        if p["id"] in out.values() or (p["id"] in CONSOLES and consoles >= 2):
            continue
        if put(p):
            consoles += p["id"] in CONSOLES
    return out if len(out) >= 6 else None


def plan(days, old):
    r = random.Random(1997 + len(old))
    heroes = [p for p in PROPS.values() if p.get("joke")]
    for attempt in range(20000):
        out = list(old)
        while len(out) < days:
            n = len(out)
            used = {}
            for i, d in enumerate(out):
                used.setdefault(d["hero"], []).append(i)
            count = {k: sum(d["room"] == k for d in out) for k in ROOMS}
            best = []
            for h in heroes:
                if n and abs(h["year"] - PROPS[out[-1]["hero"]]["year"]) < 3 or n > 1 and h["year"] == PROPS[out[-2]["hero"]]["year"]:
                    continue
                for room, k in ROOMS.items():
                    if k not in h["rooms"] or n and out[-1]["room"] == room:
                        continue
                    past = used.get(h["id"], [])
                    if past and (n - past[-1] < 21 or any(out[i]["room"] == room for i in past)):
                        continue
                    best.append((len(past) * 10 + count[room] * .9 + len(h["rooms"]) * .5 + r.random() * 2, h["id"], room))
            if n == 0:
                best = [(0, *FIRST)]
            if not best:
                break
            _, hid, room = min(best)
            recent = {i for d in out[-2:] for i in d["props"].values()}
            big = {i for d in out[-4:] for i in d["props"].values() if PROPS[i]["size"] in "wfg"}
            got = furnish(room, PROPS[hid], recent, r, big)
            if not got:
                break
            out.append({"room": room, "hero": hid, "year": PROPS[hid]["year"], "seed": r.randrange(10 ** 6), "props": {str(k): v for k, v in sorted(got.items())}})
        if len(out) >= days:
            return out
    sys.exit("No plan found: add props.")


def check(rooms):
    for n, d in enumerate(rooms, 1):
        ys = [PROPS[i]["year"] for i in d["props"].values()]
        assert max(ys) == d["year"] == PROPS[d["hero"]]["year"] and ys.count(d["year"]) == 1, f"room {n}: answer isn't the single newest prop"
        assert PROPS[d["hero"]].get("joke"), f"room {n}: deciding prop has no joke"
        assert len(set(d["props"].values())) == len(ys), f"room {n}: repeated prop"
        assert 1980 <= d["year"] <= 2015, f"room {n}: out of range"
        for i in d["props"].values():
            assert not PROPS[i].get("soft") or PROPS[i]["year"] <= d["year"] - 2, f"room {n}: {i} too close"


def render(rooms, which):
    from develop import develop
    (GAME / "rooms").mkdir(exist_ok=True)
    todo = which or [n for n in range(1, len(rooms) + 1) if not (GAME / "rooms" / f"{n}.webp").exists()]
    spots_file = HERE / "spots.json"
    for n in todo:
        with tempfile.TemporaryDirectory() as t:
            raw, sp = Path(t) / "raw.png", Path(t) / "spots.json"
            res = subprocess.run([BLENDER, "-b", "-P", str(HERE / "render.py"), "--", str(PLAN), str(n), str(raw), str(sp)], capture_output=True, text=True)
            if not raw.exists() or not sp.exists():
                sys.exit(f"room {n} failed\n" + res.stdout[-3000:] + res.stderr[-3000:])
            develop(raw, GAME / "rooms" / f"{n}.webp", seed=n, quality=78)
            spots = json.loads(spots_file.read_text()) if spots_file.exists() else {}
            spots[str(n)] = json.loads(sp.read_text())
            spots_file.write_text(json.dumps(spots, sort_keys=True))
        print("room", n, "done", flush=True)


def card():
    """A room for the link preview. It is not in plan.json, so the picture never spoils a puzzle."""
    from develop import develop
    r = random.Random(7)
    hero = PROPS["gumdrop"]
    got = furnish("office", hero, {i for i, p in PROPS.items() if p["size"] in "wfg"}, r)
    with tempfile.TemporaryDirectory() as t:
        p, raw = Path(t) / "plan.json", Path(t) / "raw.png"
        p.write_text(json.dumps([{"room": "office", "hero": hero["id"], "year": hero["year"], "seed": 5, "props": {str(k): v for k, v in got.items()}}]))
        subprocess.run([BLENDER, "-b", "-P", str(HERE / "render.py"), "--", str(p), "1", str(raw), str(Path(t) / "spots.json")], capture_output=True)
        develop(raw, HERE.parent.parent / "social" / "what-year-room.webp", seed=1, quality=85)


def write_js(rooms):
    spots = json.loads((HERE / "spots.json").read_text())
    lines = [json.dumps({"room": d["room"], "spots": spots[str(n)]}, separators=(",", ":")) for n, d in enumerate(rooms, 1) if str(n) in spots]
    (GAME / "js" / "rooms.js").write_text(
        "/* Generated by tools/rooms/make_rooms.py. Never edit by hand, and never change a room once its day has come.\n"
        "   One entry per room, room #1 first: spots = [prop id, left, top, width, height] as fractions of the photo. */\n"
        "window.WYR = window.WYR || {};\nWYR.ROOMS = [\n" + ",\n".join(lines) + "\n];\n", encoding="utf8")


if __name__ == "__main__":
    a = sys.argv[1:]
    rooms = json.loads(PLAN.read_text()) if PLAN.exists() and "--rebuild" not in a else []
    if "--days" in a:
        rooms = plan(int(a[a.index("--days") + 1]), rooms)
        PLAN.write_text("[\n" + ",\n".join(json.dumps(d) for d in rooms) + "\n]\n")
    check(rooms)
    if "--report" in a:
        for n, d in enumerate(rooms, 1):
            print(n, d["room"], d["year"], d["hero"], "|", " ".join(f"{i}:{PROPS[i]['year']}" for i in d["props"].values() if i != d["hero"]))
    if "--card" in a:
        card()
    if "--render" in a:
        render(rooms, [int(x) for x in a[a.index("--render") + 1:] if x.isdigit()])
        write_js(rooms)
