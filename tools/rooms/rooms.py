"""The four room shells and where props can go. Room x runs left to right, y away from the camera, z up (metres).

SLOTS[room] = (kind, (x, y, z), turn). Kinds: s small thing, m medium, l computer, f tall thing on the floor,
g flat thing on the floor, w on the wall. Small things also fit m slots, and m things fit l slots.
Anything built in a shell is scenery: it can't be tapped and never counts toward the year."""
import random

from kit import Prop, mat
from parts import DARK, GLASS, disc, lit, metal, plastic

BACK = 1.7  # y of the back wall

SLOTS = {
    "bedroom": [("l", (-.72, 1.42, .755), 5), ("s", (-1.27, 1.3, .755), 12), ("s", (-.2, 1.2, .755), -12),
                ("s", (-1.28, 1.58, 1.4), 8), ("s", (-.95, 1.58, 1.4), 0), ("s", (-.62, 1.58, 1.4), -6), ("m", (.46, 1.42, .5), -8),
                ("m", (1.04, 1.0, .55), -16), ("w", (.42, 1.695, 1.28), 0), ("f", (.02, 1.5, 0), 8), ("g", (.2, .62, 0), 0)],
    "living": [("m", (-1.02, 1.36, .5), 8), ("m", (.8, 1.36, .5), -8), ("s", (-.6, 1.17, .5), 6), ("s", (.36, 1.17, .5), -6),
               ("m", (-.3, .38, .4), 10), ("s", (.12, .3, .4), -8), ("s", (-.68, .36, .4), 14), ("s", (1.42, 1.3, .6), -14),
               ("w", (-1.05, 1.695, 1.3), 0), ("f", (1.02, 1.02, 0), -8), ("g", (.62, .98, 0), 0)],
    "kitchen": [("m", (-1.2, 1.42, .92), 8), ("m", (-.62, 1.42, .92), 4), ("m", (.42, 1.42, .92), -8), ("s", (-.9, 1.22, .92), 8), ("s", (.1, 1.25, .92), 0),
                ("s", (.74, 1.25, .92), -12), ("s", (-.3, .52, .76), 10), ("s", (.06, .46, .76), -6), ("s", (.4, .56, .76), -14), ("w", (.88, 1.695, 1.45), 0),
                ("f", (-1.17, .98, 0), 10), ("g", (.84, .94, 0), 0)],
    "office": [("l", (-.42, 1.4, .755), 4), ("s", (-1.0, 1.32, .755), 12), ("s", (-.76, 1.16, .755), 8), ("s", (.08, 1.18, .755), -8), ("s", (.36, 1.34, .755), -12),
               ("m", (1.06, 1.4, 1.02), -12), ("s", (-1.0, 1.58, 1.46), 8), ("s", (-.66, 1.58, 1.46), 2), ("s", (-.32, 1.58, 1.46), -4),
               ("w", (.42, 1.695, 1.28), 0), ("f", (1.0, 1.0, 0), -6), ("g", (.62, 1.0, 0), 0)],
}

DECOR = {  # by decade: walls, second wall colour, floor, floor speckle, wood, wood grain, fabric, fabric 2
    1980: [("#B99A6B", "#8A5F36", "#7A5233", "#96683F", "#7B4B27", "#5C3416", "#A8552B", "#D9A441"), ("#9FAF8C", "#D9CBA0", "#6E6A44", "#8B8558", "#8A5A30", "#693F1C", "#6B4A2B", "#C98A3B")],
    1990: [("#8FA7C4", "#E9D8A0", "#6F7F6A", "#96A58B", "#A26A3A", "#80502A", "#243B7A", "#B7352F"), ("#C9A7A0", "#3F6B66", "#8C8378", "#A89E90", "#B07C48", "#8F5F33", "#2F6E6A", "#D8809A")],
    2000: [("#C7B68B", "#A8412F", "#B79E78", "#CBB48F", "#C39A62", "#A98150", "#7B2F2A", "#D9C08A"), ("#A9B9A0", "#EDE6D2", "#A08C6C", "#B8A482", "#5B3A26", "#432817", "#5F7F8C", "#D7CDB5")],
    2010: [("#A9AEB2", "#E8E6E0", "#8E7F70", "#A39485", "#D9CDB8", "#C7B99F", "#3F4A55", "#E3B23C"), ("#BFCBC8", "#F2EFE8", "#9B8C78", "#B0A18C", "#E5DED0", "#D3C8B4", "#4F8C86", "#EDE4D0")],
}


def shell(kind, year, seed):
    r = random.Random(seed)
    wall, wall2, fl, fl2, wood, grain, fab, fab2 = r.choice(DECOR[min(2010, year // 10 * 10)])
    R = Prop("shell")
    W, WD = mat(wall, .75), mat(wood, .4, pattern="wood", col2=grain, scale=9)
    R.box((4.4, .1, 2.6), (0, BACK + .05, 0), W, 0)
    for s in (-1, 1):
        R.box((.1, 5, 2.6), (s * 1.95, 0, 0), W, 0)
    R.box((4.4, 5, .1), (0, 0, 2.5), "#E8E4DA", 0)
    R.box((4.2, .02, .1), (0, BACK - .01, 0), mat("#E6E0D2", .4), .004)
    if kind == "kitchen":
        R.box((4.4, 5, .1), (0, 0, -.1), mat(fl2, .3, pattern="check", col2="#E9E2D0", scale=3.2), 0)
    else:
        R.box((4.4, 5, .1), (0, 0, -.1), mat(fl, .95, pattern="fabric", col2=fl2, scale=160), 0)
    if kind != "kitchen" and year < 2005:
        R.box((4.2, .006, .13), (0, BACK - .003, 2.02), mat(wall2, .7, pattern="stripes", col2=fab, scale=3), 0)
    {"bedroom": bedroom, "living": living, "kitchen": kitchen, "office": office}[kind](R, r, year, WD, fab, fab2, wall2)
    return R


def books(R, r, x0, x1, y, z, lean=True):
    x = x0
    while x < x1 - .05:
        w, h = r.uniform(.018, .042), r.uniform(.15, .23)
        R.box((w, .14, h), (x + w / 2, y, z), mat(r.choice(["#8C2F2B", "#2C4A6E", "#D8C9A0", "#3F6B4A", "#C98A3B", "#4A3A55", "#E5DFD0", "#1F2328"]), .6), .002)
        x += w + .002


def picture(R, r, x, z, w, h):
    R.box((w, .02, h), (x, BACK - .01, z), mat(r.choice(["#3A2A1C", "#B8935A", "#22242A"]), .3), .004)
    R.box((w - .06, .004, h - .06), (x, BACK - .021, z + .03), mat(r.choice(["#9DB6C4", "#C9B28A", "#8FA58C"]), .3), 0)
    R.ball(min(w, h) * .2, (x - w * .1, BACK - .024, z + h * .52), mat(r.choice(["#E3B23C", "#E9E2D0", "#B5523B"]), .4), (1, .01, 1))
    R.box((w - .06, .004, h * .28), (x, BACK - .0225, z + .03), mat("#4F5F4A", .4), 0)


def plant(R, r, x, y, z, s=1.0):
    R.cyl(.06 * s, .11 * s, (x, y, z), mat(r.choice(["#B5623B", "#E5DFD0", "#4F7F8C"]), .6), r2=.08 * s)
    for i in range(13):
        a = r.uniform(0, 360)
        R.ball(.085 * s, (x + r.uniform(-.06, .06) * s, y + r.uniform(-.05, .05) * s, z + r.uniform(.16, .3) * s), mat(r.choice(["#3F7A3C", "#56924A", "#2F6536"]), .5), (.34, .1, 1), (r.uniform(-35, 35), r.uniform(-45, 45), a))


def bedroom(R, r, year, WD, fab, fab2, wall2):
    R.box((1.5, .62, .035), (-.75, 1.36, .72), WD, .006)
    for s in (-1, 1):
        R.box((.035, .58, .72), (-.75 + s * .72, 1.37, 0), WD, .003)
    R.box((.4, .55, .56), (-1.25, 1.37, .16), WD, .003)
    for i in range(3):
        R.box((.36, .02, .165), (-1.25, 1.09, .175 + i * .18), WD, .006)
        R.ball(.014, (-1.25, 1.07, .26 + i * .18), metal("#D9B25A"))
    R.box((1.1, .22, .025), (-.95, 1.59, 1.375), WD, .004)
    R.box((.46, .4, .5), (.46, 1.47, 0), WD, .006)
    R.box((.4, .01, .17), (.46, 1.265, .29), WD, .006)
    R.ball(.014, (.46, 1.255, .37), metal("#D9B25A"))
    R.box((1.0, 2.1, .28), (1.3, .65, 0), WD, .01)
    R.box((.96, 2.05, .2), (1.3, .65, .28), mat("#E9E4D8", .9), .07, seg=6)
    R.box((1.04, 1.45, .13), (1.29, .33, .42), mat(fab, .9, pattern=r.choice(["check", "stripes"]), col2=fab2, scale=r.choice([5, 7])), .06, seg=6)
    R.box((.66, .4, .15), (1.3, 1.42, .46), mat("#F1ECE0", .9), .07, seg=8, rot=(12, 0, 4))
    R.box((1.06, .05, .85), (1.3, 1.67, 0), WD, .02)
    picture(R, r, 1.3, 1.25, .4, .5)


def living(R, r, year, WD, fab, fab2, wall2):
    R.box((2.5, .5, .46), (-.1, 1.42, .04), WD, .008)
    R.box((2.4, .42, .04), (-.1, 1.43, 0), DARK, 0)
    for i in range(4):
        R.box((.58, .015, .38), (-1.0 + i * .6, 1.166, .08), WD, .006)
        R.ball(.014, (-.78 + i * .6 - (i % 2) * .44, 1.15, .28), metal("#D9B25A"))
    if year < 2007:
        c = mat("#4A2E1B", .4, pattern="wood", col2="#33200F", scale=9) if year < 1990 else plastic("#1E1F23", .4)
        R.box((.72, .42, .56), (-.12, 1.47, .5), c, .02)
        R.box((.56, .02, .44), (-.18 if year < 1990 else -.12, 1.255, .57), plastic("#15161A", .3), .008)
        R.box((.5, .02, .38), (-.18 if year < 1990 else -.12, 1.247, .6), mat("#1A2320", .06), .009)
        if year < 1990:
            for z in (.93, .84):
                disc(R, .024, (.17, 1.255, z), metal(), .02)
    else:
        R.box((.3, .2, .02), (-.12, 1.45, .5), DARK, .004)
        R.box((.08, .05, .08), (-.12, 1.48, .5), DARK, 0)
        R.box((.98, .05, .58), (-.12, 1.47, .56), plastic("#121317", .15), .008)
        R.box((.93, .01, .52), (-.12, 1.442, .59), mat("#0C1014", .04), 0)
    # coffee table, rug, sofa arm, side table with lamp
    R.box((2.3, 1.5, .012), (-.2, .4, 0), mat(fab2, .95, pattern="stripes", col2=fab, scale=1.6), .004)
    R.box((1.15, .52, .035), (-.28, .36, .363), WD, .01)
    for a in (-1, 1):
        for b in (-1, 1):
            R.box((.05, .05, .36), (-.28 + a * .5, .36 + b * .2, 0), WD, .006)
    R.box((.36, .36, .03), (1.5, 1.34, .57), WD, .006)
    R.cyl(.03, .57, (1.5, 1.34, 0), WD)
    R.cyl(.14, .02, (1.5, 1.34, 0), WD)
    R.cyl(.012, 1.45, (1.62, 1.56, 0), metal("#B8935A"))
    R.cyl(.17, .22, (1.62, 1.54, 1.4), mat("#F0DDB0", .8, glow=.5), r2=.1)
    R.box((.5, .95, .42), (1.62, .42, 0), mat(fab, .95, pattern="fabric", col2=fab2, scale=30), .08, seg=6)
    R.box((.2, .95, .62), (1.32, .42, 0), mat(fab, .95), .08, seg=6)
    picture(R, r, -.15, 1.42, .62, .42)
    plant(R, r, -1.5, 1.45, .5, 1.1)


def kitchen(R, r, year, WD, fab, fab2, wall2):
    top = mat("#D8CDB4" if year < 2005 else "#4A4C50", .25)
    R.box((2.55, .58, .86), (-.4, 1.42, .03), WD, .004)
    R.box((2.6, .62, .04), (-.4, 1.4, .88), top, .006)
    for i in range(5):
        R.box((.47, .015, .52), (-1.4 + i * .5, 1.122, .1), WD, .006)
        R.box((.47, .015, .18), (-1.4 + i * .5, 1.122, .66), WD, .006)
        R.box((.12, .015, .012), (-1.4 + i * .5, 1.105, .75), metal(), .003)
    R.box((2.6, .008, .42), (-.4, BACK - .004, .92), mat("#EDE6D6", .15, pattern="check", col2=fab2, scale=9), 0)
    for i in range(5):
        R.box((.48, .32, .6), (-1.4 + i * .5, 1.54, 1.62), WD, .006)
        R.box((.4, .012, .5), (-1.4 + i * .5, 1.374, 1.67), WD, .01)
        R.ball(.014, (-1.22 + i * .5 - (i % 2) * .36, 1.36, 1.7), metal())
    fr = plastic({1980: "#B8933A", 1990: "#EDE6D2", 2000: "#F0F0EC"}.get(year // 10 * 10, "#B9BDC0"), .25) if year < 2010 else metal("#B9BDC0", .35)
    R.box((.66, .62, 1.66), (1.42, 1.38, 0), fr, .02)
    R.box((.64, .02, .02), (1.42, 1.065, 1.2), DARK, 0)
    for z, h in ((1.26, .25), (.8, .34)):
        R.box((.025, .04, h), (1.15, 1.05, z), metal(), .008)
    for i in range(7):
        R.box((.04, .006, .04), (r.uniform(1.25, 1.66), 1.067, r.uniform(1.28, 1.62)), mat(r.choice(["#D8352C", "#2B62D9", "#F2CD2C", "#3DA84A"]), .4), .006)
    R.box((.16, .004, .22), (1.45, 1.066, .9), mat("#F6F2E6", .8), 0, (0, 4, 0))
    R.ball(.04, (1.45, 1.063, 1.02), mat("#F2CD2C", .6), (1, .03, 1))
    # table in front
    R.box((1.1, .56, .035), (.05, .52, .724), WD, .012)
    for a in (-1, 1):
        for b in (-1, 1):
            R.box((.05, .05, .72), (.05 + a * .48, .52 + b * .22, 0), WD, .006)
    R.cyl(.04, .09, (-1.58, 1.3, .92), mat(fab, .4))


def office(R, r, year, WD, fab, fab2, wall2):
    R.box((1.8, .66, .035), (-.35, 1.34, .72), WD, .006)
    for s in (-1, 1):
        R.box((.4, .58, .7), (-.35 + s * .66, 1.36, .02), WD, .004)
        for i in range(3):
            R.box((.36, .015, .2), (-.35 + s * .66, 1.065, .05 + i * .22), WD, .006)
            R.box((.1, .015, .012), (-.35 + s * .66, 1.05, .17 + i * .22), metal(), .003)
    g = plastic("#8F8A78" if year < 1995 else "#A9ACAE", .4)
    R.box((.48, .56, 1.0), (1.06, 1.4, .02), g, .006)
    for i in range(3):
        R.box((.44, .02, .3), (1.06, 1.115, .05 + i * .32), g, .006)
        R.box((.12, .02, .015), (1.06, 1.095, .24 + i * .32), metal(), .003)
        R.box((.08, .006, .035), (1.06, 1.104, .28 + i * .32), "#F2EDE0", .001)
    R.box((1.2, .22, .025), (-.7, 1.59, 1.435), WD, .004)
    books(R, r, -1.5, -1.16, 1.6, 1.46)
    R.box((1.0, .3, .02), (-.7, 1.6, 1.82), WD, .004)
    books(R, r, -1.15, -.3, 1.6, 1.84)
    # wall clock, stopped at a quarter to lunch
    R.cyl(.13, .03, (1.1, BACK, 1.66), plastic("#22242A"), (90, 0, 0))
    R.cyl(.115, .004, (1.1, BACK - .03, 1.66), mat("#F6F2E6", .5), (90, 0, 0))
    R.box((.008, .003, .07), (1.1, BACK - .036, 1.66), DARK, 0, (0, -15, 0))
    R.box((.006, .003, .095), (1.1, BACK - .038, 1.66), DARK, 0, (0, -90, 0))
    # chair back and bin
    R.box((.46, .07, .4), (-.2, .62, .28), mat(fab, .95, pattern="fabric", col2=fab2, scale=30), .034, seg=6, rot=(0, 0, 14))
    R.cyl(.03, .3, (-.2, .66, 0), DARK)
    R.cyl(.11, .28, (1.5, 1.0, 0), DARK, r2=.14)
    plant(R, r, 1.62, 1.5, .0, 2.4)
