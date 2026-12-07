"""Shared bits for the prop files: materials, buttons, keyboards, game pads, plush toys."""
import math

from kit import Prop, mat

UP = (90, 0, 0)  # points a cylinder's top at the camera
BUILD = {}       # prop id -> function that models it


def prop(f):
    BUILD[f.__name__] = f
    return f


def metal(c="#C4C8CC", r=0.25):
    return mat(c, r, 0.9)


def plastic(c, r=0.35):
    return mat(c, r)


def lit(c, g=0.8):
    return mat(c, 0.2, glow=g)


BEIGE, BEIGE2 = "#CFC3A2", "#B0A381"
DARK, GLASS = "#17181B", "#0B1410"


def disc(p, r, at, m, d=0.004):
    """Round button or dial on the front face."""
    return p.cyl(r, d, at, m, UP, bevel=0.0008)


def tip(p, ang, lift=0.0):
    """Tip something flat up so the camera sees its face. ang = degrees up from lying flat."""
    return p.place((0, 0, lift), 0, ang)


def keys(p, rows, cols, at, pitch, size, m, tilt=4):
    x0, y0, z0 = at
    for r in range(rows):
        for c in range(cols):
            p.box(size, (x0 + (c - (cols - 1) / 2) * pitch[0], y0 + r * pitch[1], z0 + r * pitch[1] * math.tan(math.radians(tilt))),
                  m, 0.002, (tilt, 0, 0), 2)


def pad(p, at, c, w=0.12, d=0.05, buttons=("#B03030", "#B03030"), horns=False):
    """A game controller lying in front of its console."""
    x, y, z = at
    m = plastic(c)
    p.box((w, d, 0.018), (x, y, z), m, 0.008, (8, 0, 0), 4)
    if horns:
        for s in (-1, 1):
            p.box((0.03, 0.065, 0.02), (x + s * w * 0.42, y - d * 0.55, z), m, 0.0099, (8, 0, -s * 16), 4)
    p.box((0.024, 0.008, 0.006), (x - w * 0.28, y, z + 0.017), DARK, 0.001)
    p.box((0.008, 0.024, 0.006), (x - w * 0.28, y, z + 0.017), DARK, 0.001)
    for i, b in enumerate(buttons):
        a = i * 2 * math.pi / max(1, len(buttons)) + 0.4
        p.cyl(0.0055, 0.006, (x + w * 0.28 + 0.011 * math.cos(a), y + 0.011 * math.sin(a), z + 0.017), b)
    p.wire([(x, y + d / 2, z + 0.01), (x + 0.03, y + d, z + 0.004), (x + 0.02, y + d * 1.6, z + 0.005), (x, y + d * 2, z + 0.01)], 0.0025, DARK)


def monitor(p, at, w, h, d, shell):
    x, y, z = at
    p.box((w, 0.06, h), (x, y, z), plastic(shell, .45), 0.014)
    p.box((w * .88, d, h * .85), (x, y + d / 2, z + h * .07), plastic(shell, .45), 0.04)
    p.box((w * .8, .012, h * .68), (x, y - .03, z + h * .2), mat(GLASS, .08), 0.005)


def plush(name, body, belly, face, ears="round", h=.26, eyes=.018):
    p = Prop(name)
    f, g = mat(body, .95, pattern="fabric", col2=belly, scale=45), mat(belly, .95)
    p.ball(h * .27, (0, 0, h * .3), f, (1, .85, 1.05))
    p.ball(h * .25, (0, -.01, h * .74), f, (1.05, .9, .95))
    p.ball(h * .2, (0, -h * .1, h * .3), g, (.9, .75, .95))
    for s in (-1, 1):
        p.ball(h * .115, (s * h * .2, -h * .2, h * .1), f, (.9, 1.4, .9))
        p.ball(h * .085, (s * h * .3, -h * .06, h * .4), f, (.85, 1, 1.7), (0, s * -28, 0))
        p.ball(eyes, (s * h * .085, -h * .235, h * .8), "#FFFFFF")
        p.ball(eyes * .5, (s * h * .085, -h * .235 - eyes * .75, h * .8), mat("#111111", .05))
        if ears == "round":
            p.ball(h * .085, (s * h * .19, 0, h * .95), f, (1, .5, 1))
        else:
            p.ball(h * .075, (s * h * .17, 0, h * 1.02), f, (.7, .4, 2.1), (0, s * 18, 0))
    p.ball(h * .085, (0, -h * .225, h * .68), face, (1.25, .8, .8))
    p.ball(h * .03, (0, -h * .3, h * .705), mat("#1B1414", .2), (1.3, .8, 1))
    return p
