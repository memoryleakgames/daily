"""Props from 2002 to 2015. Generic shapes only: no brands, logos or characters."""
import math

from kit import Prop, mat
from parts import DARK, GLASS, UP, disc, keys, lit, metal, plastic, prop, tip


@prop
def robovac():
    p = Prop("robovac"); p.cyl(.165, .07, (0, 0, .01), plastic("#B9BCC2", .3)); p.cyl(.12, .006, (0, 0, .08), "#8E929A"); p.cyl(.16, .02, (0, 0, 0), DARK); p.cyl(.022, .012, (0, -.06, .082), lit("#3CD05A", .8)); p.ball(.018, (0, -.12, .088), mat("#15161A", .05)); p.ring(.163, .009, (0, 0, .04), "#3A3C42")
    for s in (-1, 1): p.cyl(.014, .01, (s * .05, -.04, .082), "#E8E8E8")
    return p


@prop
def domelamp():
    p = Prop("domelamp"); w = plastic("#F7F8F8", .12); p.ball(.135, (0, .02, .005), w, (1, 1, .85)); p.wire([(0, .02, .11), (0, .03, .2), (0, .0, .28), (0, -.05, .3)], .009, metal("#E8EAEC", .08)); p.box((.36, .02, .27), (0, -.07, .165), mat("#E9EEF0", .08), .008); p.box((.315, .006, .22), (0, -.08, .19), mat("#2C5FA8", .1, glow=.5), .001); p.box((.315, .0065, .01), (0, -.0803, .4), "#E8E8EC", 0)
    p.box((.36, .11, .014), (0, -.25, 0), w, .006, (4, 0, 0)); keys(p, 4, 15, (0, -.283, .012), (.022, .022), (.019, .0185, .008), plastic("#D9DCDE", .3))
    return p


@prop
def eyecam():
    p = Prop("eyecam"); p.box((.1, .06, .012), (0, 0, 0), DARK, .005); p.cyl(.008, .03, (0, 0, .01), DARK); p.box((.06, .05, .075), (0, 0, .035), plastic("#2A2C33", .3), .012); disc(p, .02, (0, -.025, .082), metal("#8C9096"), .012); disc(p, .013, (0, -.036, .082), mat(GLASS, .08), .004); disc(p, .003, (-.016, -.025, .05), lit("#3C6BFF", 4)); disc(p, .003, (.016, -.025, .05), lit("#FF2A1A", 4))
    p.wire([(0, .025, .05), (.03, .06, .02), (.08, .03, .003), (.1, -.03, .003)], .0025, DARK)
    return p


@prop
def foldhand():
    p = Prop("foldhand"); m, g = metal("#B9BEC8", .3), "#5E636C"; p.box((.082, .084, .013), (0, -.02, 0), m, .004); p.box((.082, .012, .084), (0, .024, .008), m, .004, (-14, 0, 0)); p.box((.064, .003, .046), (0, .0226, .03), mat("#86C8F0", .15, glow=1), .001, (-14, 0, 0))
    for i, c in enumerate(["#3DA84A", "#8A5A2E", "#F2CD2C"]): p.box((.02, .001, .008), (-.018 + i * .018, .0215 + i * .0017, .034 + i * .007), lit(c, .8), 0, (-14, 0, 0))
    p.box((.02, .007, .004), (-.024, -.015, .012), g, .001); p.box((.007, .02, .004), (-.024, -.015, .012), g, .001); p.cyl(.006, .004, (.018, -.02, .012), g); p.cyl(.006, .004, (.031, -.012, .012), g)
    return p


@prop
def wristband():
    p = Prop("wristband"); y = mat("#FFD91A", .45)
    for k in range(40): t = k / 40 * 2 * math.pi; p.box((.0055, .0025, .0135), (.0315 * math.sin(t), -.0315 * math.cos(t), 0), y, .0003, (0, 0, math.degrees(t)))
    for k, ch in enumerate("CARELOUD"): t = (k - 3.5) * .2; p.text(ch, .0085, (.0332 * math.sin(t), -.0332 * math.cos(t), .0065), "#7A5C00", (90, 0, math.degrees(t)))
    return tip(p, 18, .01)


@prop
def twoscreen():
    p = Prop("twoscreen"); m = metal("#AEB3BA", .35); p.box((.148, .084, .017), (0, -.025, 0), m, .005); p.box((.148, .014, .08), (0, .022, .012), m, .005, (-16, 0, 0)); p.box((.062, .003, .046), (0, .0192, .03), mat("#8AD0F2", .15, glow=.9), .001, (-16, 0, 0)); p.box((.062, .046, .003), (0, -.022, .0165), mat("#F2E6B0", .15, glow=.8), .001); p.cyl(.0025, .08, (.015, -.05, .022), DARK, (78, 0, 50))
    p.box((.02, .007, .004), (-.054, -.02, .016), "#5E636C", .001); p.box((.007, .02, .004), (-.054, -.02, .016), "#5E636C", .001)
    for a, b in ((0, 1), (0, -1), (1, 0), (-1, 0)): p.cyl(.004, .004, (.054 + a * .009, -.02 + b * .009, .016), "#5E636C")
    return p


@prop
def podmaker():
    p = Prop("podmaker"); b = plastic("#15161A", .2); p.box((.2, .26, .03), (0, 0, 0), b, .01); p.box((.2, .12, .3), (0, .07, 0), b, .03); p.box((.17, .22, .1), (0, -.01, .23), metal("#B4B8BC"), .04, seg=6); p.box((.05, .14, .28), (-.12, .06, .01), mat("#BFE0EE", .05, alpha=.4), .015); p.cyl(.038, .085, (0, -.06, .03), mat("#EFEAE0", .3), r2=.042)
    for i in range(4): x, y = .14 + (i % 2) * .05, -.08 + i * .03; p.cyl(.018, .035, (x, y, 0), "#F4F2EC", r2=.023); p.cyl(.024, .002, (x, y, .035), ["#B5302A", "#2E7A45", "#C98A2E"][i % 3])
    return p


@prop
def curvywhite():
    p = Prop("curvywhite"); w = plastic("#ECEBE4", .35); o = p.box((.084, .24, .3), (0, 0, 0), w, 0)
    for m in list(o.modifiers): o.modifiers.remove(m)
    import bmesh
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=12, use_grid_fill=True)
    for v in bm.verts: v.co.x *= .78 + .22 * abs(v.co.z / .15 - 1) ** 1.6; v.co.y *= .95 + .05 * abs(v.co.z / .15 - 1) ** 2
    bm.to_mesh(o.data); bm.free()
    for f in o.data.polygons: f.use_smooth = False
    p.box((.014, .008, .17), (-.014, -.115, .09), metal(), .002); disc(p, .014, (.012, -.113, .06), metal("#E5E7E8"), .008); p.ring(.016, .002, (.012, -.121, .06), lit("#5CFF3C", 3), UP); p.box((.13, .06, .03), (.15, -.1, 0), w, .0145)
    for s in (-1, 1): p.box((.038, .075, .032), (.15 + s * .05, -.135, 0), w, .0155, (0, 0, -s * 18)); p.cyl(.009, .012, (.15 + s * .028, -.1 - (s > 0) * .016, .028), "#8E8F92")
    for (a, b), c in zip(((0, 1), (0, -1), (1, 0), (-1, 0)), ["#F2CD2C", "#3DA84A", "#D83A2E", "#2B62D9"]): p.cyl(.0045, .006, (.2 + a * .01, -.092 + b * .01, .028), c)
    return p


@prop
def plasticguitar():
    p = Prop("plasticguitar"); k = plastic("#15161A", .2)
    pts = [(.13 * math.cos(t) * (1 - .22 * math.exp(-((math.sin(t) - .15) / .3) ** 2)) * (1.1 if math.sin(t) < 0 else .95), .155 * math.sin(t)) for t in [i / 48 * 2 * math.pi for i in range(48)]]
    p.flat(pts, (0, .02, .16), plastic("#B51E22", .15), depth=.045); p.flat([(x * .6, y * .75) for x, y in pts], (0, -.025, .16), mat("#F2EFE6", .2), depth=.003); p.box((.046, .025, .48), (0, -.008, .28), k, .004); p.box((.07, .025, .11), (0, -.005, .75), k, .012)
    for i, c in enumerate(["#22B14C", "#E0322B", "#F2CD2C", "#2B62D9", "#F0801E"]): p.box((.04, .012, .032), (0, -.024, .71 - i * .042), lit(c, .35), .004)
    p.box((.016, .012, .06), (0, -.034, .13), k, .003); p.cyl(.004, .08, (.05, -.034, .07), metal(), (0, 50, 0))
    return p.place((0, 0, 0), 0, -10)


@prop
def wandcon():
    p = Prop("wandcon"); w, g = plastic("#F7F8F8", .15), "#9CA3AC"; p.box((.044, .21, .155), (0, 0, .02), w, .003); p.box((.062, .2, .02), (0, 0, 0), plastic("#9CA0A6"), .004); p.box((.008, .004, .125), (.004, -.1055, .035), lit("#49C8FF", 2.5), .001); p.box((.036, .15, .022), (.1, -.09, 0), w, .006, (0, 0, -22)); p.cyl(.008, .004, (.1, -.09, .022), g); p.box((.018, .006, .003), (.083, -.135, .022), g, .001, (0, 0, -22)); p.box((.006, .018, .003), (.0815, -.0445, .022), g, .001, (0, 0, -22))
    p.wire([(.07, -.16, .01), (.06, -.2, .004), (.0, -.19, .004), (.02, -.15, .004)], .002, "#E4E6E8")
    return p


@prop
def glassphone():
    p = Prop("glassphone"); cs = ["#3DA84A", "#2B8CE0", "#F2CD2C", "#E0672B", "#9A9DA4", "#C2417C", "#4FC0D8", "#E8E8E8"]; p.box((.061, .0116, .115), (0, 0, 0), metal("#C8CBCE", .15), .0055); p.box((.056, .002, .11), (0, -.0055, .0025), mat("#08090B", .05), .001); disc(p, .0055, (0, -.0063, .0115), "#3A3C40", .0012)
    for r in range(4):
        for c in range(4): p.box((.009, .0012, .009), (-.0174 + c * .0116, -.0068, .036 + r * .0142), lit(cs[(r * 3 + c) % 8], .9), .0005)
    for c in range(4): p.box((.009, .0012, .009), (-.0174 + c * .0116, -.0068, .022), lit(cs[c * 2 % 8], .9), .0005)
    return p.place((0, 0, 0), 0, -14)


@prop
def ereader():
    p = Prop("ereader"); p.box((.135, .018, .19), (0, 0, 0), plastic("#EFEDE6", .4), .006); p.box((.092, .003, .122), (0, -.0085, .058), mat("#B5B6AE", .6), .001)
    for i in range(11): p.box((.078 - (i % 4 == 0) * .03, .001, .0032), (-(i % 4 == 0) * .015, -.0108, .07 + i * .0095), "#3A3A36", 0)
    for r in range(4):
        for c in range(10): p.box((.009, .003, .006), (-.0525 + c * .0115 + (c > 4) * .002, -.0095, .008 + r * .011), "#B9B5A8", .001)
    return p.place((0, 0, 0), 0, -14)


@prop
def stepclip():
    p = Prop("stepclip"); p.box((.022, .016, .06), (0, 0, 0), plastic("#2A2C34", .2), .007); p.box((.0235, .006, .055), (0, -.007, .003), plastic("#23242B", .12), .003); p.text("9,998", .0085, (0, -.0108, .038), lit("#5CC8FF", 4)); p.text("steps", .006, (0, -.0108, .029), lit("#5CC8FF", 3)); p.box((.016, .004, .003), (0, -.0105, .015), lit("#E0408A", 2), .001); p.box((.045, .045, .012), (.045, 0, 0), plastic("#5A5D66"), .004)
    p.wire([(.045, .02, .006), (.07, .05, .003), (.1, .03, .003), (.1, -.02, .003)], .0015, DARK)
    return p


@prop
def hamster():
    p = Prop("hamster"); f = mat("#C98A48", .95, pattern="fabric", col2="#F0D2A0", scale=70); p.ball(.05, (0, 0, .042), f, (1.35, .9, .85)); p.ball(.034, (-.05, -.008, .05), f); p.ball(.02, (-.078, -.012, .042), mat("#FBF1DE", .9)); p.ball(.005, (-.097, -.013, .047), "#E86A8A")
    for s in (-1, 1): p.ball(.0065, (-.066, -.008 + s * .026, .062), mat("#080808", .05)); p.ball(.012, (-.036, s * .022, .082), mat("#F0A8A0", .8), (.6, 1, 1)); p.cyl(.013, .012, (s * .03, -.035, .012), DARK, UP)
    p.ring(.095, .006, (.06, .075, .1), plastic("#2BB7E0", .2), UP)
    for i in range(4): t = i * math.pi / 4; p.box((.19, .004, .005), (.06, .075, .1), plastic("#FF5AA0"), .001, (0, math.degrees(t), 0))
    return p


@prop
def slate():
    p = Prop("slate"); cs = ["#F2F2F2", "#F2CD2C", "#3DA84A", "#E0672B", "#C2417C", "#4FC0D8"]; p.box((.19, .0134, .243), (0, 0, 0), metal("#C2C5C8", .25), .006); p.box((.184, .002, .237), (0, -.0062, .003), mat("#070809", .05), .001); p.box((.148, .001, .197), (0, -.0075, .023), mat("#3A78B8", .05, glow=.55), 0); disc(p, .006, (0, -.0072, .0125), "#303236", .001)
    for r in range(4):
        for c in range(4): p.box((.019, .001, .019), (-.052 + c * .0347, -.0085, .065 + r * .037), lit(cs[(r * 5 + c) % 6], .8), .0004)
    return p.place((0, 0, 0), 0, -16)


@prop
def bodysensor():
    p = Prop("bodysensor"); b = plastic("#1C1D22", .12); p.box((.08, .07, .018), (0, 0, 0), b, .006); p.cyl(.014, .02, (0, 0, .015), b); p.box((.28, .06, .045), (0, 0, .032), b, .014, seg=5); disc(p, .003, (-.075, -.0298, .054), lit("#4CFF50", 4), .001)
    for x in (-.045, .015, .045): disc(p, .012, (x, -.0295, .054), metal("#5E6A74", .1), .003); disc(p, .007, (x, -.032, .054), mat(GLASS, .08), .001)
    return p


@prop
def multipot():
    p = Prop("multipot"); p.cyl(.15, .04, (0, 0, 0), DARK); p.cyl(.148, .15, (0, 0, .04), metal("#C9CCCE", .28)); p.cyl(.158, .035, (0, 0, .19), DARK); p.ball(.15, (0, 0, .22), mat("#1B1C20", .25), (1, 1, .3)); p.box((.12, .04, .03), (0, 0, .258), DARK, .012); p.cyl(.009, .03, (.07, .05, .25), DARK); p.box((.14, .02, .12), (0, -.146, .05), plastic("#17181C"), .008); p.box((.05, .004, .022), (0, -.156, .128), "#2A0808", .001); p.text("SOON", .015, (0, -.1595, .139), lit("#FF4A2A", 3))
    for r in range(4):
        for c in range(2): p.box((.028, .003, .012), (-.04 + c * .08, -.156, .062 + r * .016), "#8A8E94", .002)
    for q in (-1, 1): p.box((.04, .07, .03), (q * .165, 0, .18), DARK, .01)
    return p


@prop
def smartstat():
    p = Prop("smartstat"); p.box((.15, .004, .11), (0, 0, 0), plastic("#F4F4F2"), .002); p.cyl(.042, .03, (0, 0, .055), metal("#D5D8DA", .12), UP); p.cyl(.036, .003, (0, -.0295, .055), mat("#08090B", .05), UP); p.cyl(.03, .001, (0, -.032, .055), lit("#E86A1A", 1.2), UP); p.text("68", .03, (0, -.0335, .055), lit("#FFFFFF", 2))
    return p


@prop
def colourbulb():
    p = Prop("colourbulb"); p.cyl(.065, .015, (0, 0, 0), DARK); p.cyl(.007, .15, (0, 0, .01), DARK); p.cyl(.018, .035, (0, 0, .15), metal()); p.cyl(.017, .04, (0, 0, .185), "#EDEDED", r2=.03); p.ball(.034, (0, 0, .238), lit("#E33CFF", 3.5)); p.box((.09, .09, .025), (.13, 0, 0), plastic("#F4F5F5"), .008); p.cyl(.02, .002, (.13, 0, .025), lit("#49A8FF", 1))
    return p


@prop
def tabletpad():
    p = Prop("tabletpad"); p.box((.17, .26, .045), (.0, .12, 0), plastic("#15161A", .12), .016); t = Prop("t"); t.box((.255, .02, .135), (0, 0, 0), plastic("#F4F5F5", .12), .0095); t.box((.15, .003, .09), (0, -.0105, .025), mat("#4FB0E8", .1, glow=.8), .001); t.box((.06, .001, .02), (-.02, -.0125, .03), lit("#3DA84A", .8), 0)
    for s in (-1, 1): disc(t, .013, (s * .102, -.01, .1), "#2C2D32", .012); t.box((.022, .004, .007), (s * .102, -.0105, .055), "#2C2D32", .001); t.box((.007, .004, .022), (s * .102, -.0105, .0475), "#2C2D32", .001)
    t.place((0, -.1, .003), 0, -18); p.parts += t.parts
    return p


@prop
def streamstick():
    p = Prop("streamstick"); k = plastic("#17181C", .25); p.box((.03, .012, .058), (0, 0, 0), k, .0055); p.box((.014, .0055, .013), (0, 0, .058), metal("#C9A850"), .0005); disc(p, .003, (0, -.006, .014), lit("#F4F8FF", 3), .001); p.wire([(0, 0, .002), (.02, -.02, .002), (.06, -.01, .002), (.07, .02, .002)], .0018, k)
    p.box((.09, .028, .09), (-.07, .01, 0), mat("#F6F6F4", .5), .002); p.box((.056, .001, .036), (-.07, -.0045, .03), lit("#2B8CE0", .4), 0); p.flat([(-.008, -.009), (.01, 0), (-.008, .009)], (-.07, -.0052, .048), "#FFFFFF", depth=.0005)
    return p


@prop
def slantblack():
    p = Prop("slantblack"); k = plastic("#1B1C22", .35)
    for z, m in ((0, k), (.029, plastic("#26272E", .08))):
        o = p.box((.275, .29, .025), (0, z * .9, z), m, .001)
        for v in o.data.vertices: v.co.y += v.co.z * .9
    p.box((.004, .27, .002), (-.05, .05, .054), lit("#3C7BFF", 4), 0); p.box((.13, .055, .03), (0, -.21, 0), k, .0145); p.box((.055, .03, .004), (0, -.2, .028), "#3A3B44", .002); p.box((.05, .004, .008), (0, -.239, .012), lit("#3C7BFF", 4), .001)
    for s in (-1, 1): p.box((.036, .085, .032), (s * .06, -.24, 0), k, .0155, (0, 0, -s * 14)); p.cyl(.011, .012, (s * .027, -.226, .028), "#3C3D45")
    return p


@prop
def smartwatch():
    """Strap looped behind an upright square face."""
    p = Prop("smartwatch"); s = mat("#E6E7E8", .6); n = 26
    for k in range(n):
        t = math.radians(-58 + k * 296 / (n - 1)); p.box((.024, .0032, .0085), (0, .026 * math.sin(t + math.pi / 2), .036 + .034 * math.cos(t + math.pi / 2)), s, .0008, (math.degrees(-t), 0, 0))
    p.box((.034, .0105, .039), (0, -.03, .0165), metal("#D2D5D7", .1), .005); p.box((.031, .002, .036), (0, -.0345, .018), mat("#060708", .04), .0009); p.cyl(.0035, .003, (.017, -.03, .043), metal(), (0, 90, 0))
    for r, c in ((.0115, "#FF2A55"), (.0083, "#9BFF2A"), (.0051, "#2AE8F0")): p.ring(r, .0012, (0, -.0368, .036), lit(c, 2.5), UP)
    return p
