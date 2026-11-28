#!/usr/bin/env python3
"""
Build `frontend/public/mascot/sakto.riv`: Sakto, the living-resume mascot, as a
real Rive file (format v7) with a state machine, generated from code.

Why code: the Rive editor isn't available in this environment, but the .riv
binary format is open (rive-app/rive-runtime, include/rive/generated/*). This
script writes the same character as frontend/src/components/brand/Mascot.tsx.

Contract (must match Mascot.tsx):
  Artboard      "Sakto"  210 x 224
  State machine "Mascot"
    input  state : number  0 idle, 1 wave, 2 reading, 3 scanning, 4 thinking, 5 celebrating
    input  dark  : bool    outline/limb colours flip for dark theme

A designer can replace this file with a richer one made in the Rive editor as
long as the artboard, state machine and input names above stay the same
(see scripts/rive/README.md).

Usage: python3 scripts/rive/build_sakto_riv.py
"""
import math
import os
import struct

OUT = os.path.join(os.path.dirname(__file__), "..", "..", "frontend", "public", "mascot", "sakto.riv")
FPS = 60

# ---------------------------------------------------------------- wire format
# Field backing types used in the header table of contents.
UINT, STRING, DOUBLE, COLOR = 0, 1, 2, 3

# property name -> (key, backing type, encoder)
P = {
    "name": (4, STRING), "parentId": (5, UINT),
    "width": (7, DOUBLE), "height": (8, DOUBLE),
    "x": (13, DOUBLE), "y": (14, DOUBLE), "rotation": (15, DOUBLE),
    "scaleX": (16, DOUBLE), "scaleY": (17, DOUBLE), "opacity": (18, DOUBLE),
    "pw": (20, DOUBLE), "ph": (21, DOUBLE),                 # ParametricPath width/height
    "vx": (24, DOUBLE), "vy": (25, DOUBLE), "radius": (26, DOUBLE),
    "cornerTL": (31, DOUBLE), "isClosed": (32, UINT),        # bool is one byte, ToC type 0
    "colorValue": (37, COLOR), "fillRule": (40, UINT),
    "thickness": (47, DOUBLE), "cap": (48, UINT), "join": (49, UINT),
    "objectId": (51, UINT), "propertyKey": (53, UINT),
    "animName": (55, STRING), "fps": (56, UINT), "duration": (57, UINT), "loopValue": (59, UINT),
    "frame": (67, UINT), "interpolationType": (68, UINT),
    "kfValue": (70, DOUBLE), "inRotation": (84, DOUBLE), "inDistance": (85, DOUBLE),
    "outRotation": (86, DOUBLE), "outDistance": (87, DOUBLE), "kfColor": (88, COLOR),
    "smName": (138, STRING), "numValue": (140, DOUBLE), "boolValue": (141, UINT),
    "animationId": (149, UINT), "stateToId": (151, UINT), "flags": (152, UINT),
    "inputId": (155, UINT), "opValue": (156, UINT), "condValue": (157, DOUBLE),
    "transDuration": (158, UINT), "linkCorner": (164, UINT),
}
BOOL_PROPS = {"isClosed", "boolValue", "linkCorner"}

T = {  # type keys
    "Backboard": 23, "Artboard": 1, "Node": 2, "Shape": 3, "Ellipse": 4, "Rectangle": 7,
    "PointsPath": 16, "StraightVertex": 5, "CubicDetachedVertex": 6,
    "Fill": 20, "Stroke": 24, "SolidColor": 18,
    "LinearAnimation": 31, "KeyedObject": 25, "KeyedProperty": 26,
    "KeyFrameDouble": 30, "KeyFrameColor": 37,
    "StateMachine": 53, "StateMachineNumber": 56, "StateMachineBool": 59, "StateMachineLayer": 57,
    "EntryState": 63, "AnyState": 62, "ExitState": 64, "AnimationState": 61,
    "StateTransition": 65, "TransitionNumberCondition": 70, "TransitionBoolCondition": 71,
}

# Property keys as Rive's runtime knows them (for KeyedProperty).
KEY = {"x": 13, "y": 14, "rotation": 15, "scaleX": 16, "scaleY": 17, "opacity": 18, "colorValue": 37}


def varuint(n):
    out = bytearray()
    while True:
        b = n & 0x7F
        n >>= 7
        if n:
            out.append(b | 0x80)
        else:
            out.append(b)
            return bytes(out)


def encode(name, value):
    key, kind = P[name]
    if name in BOOL_PROPS:
        data = bytes([1 if value else 0])
    elif kind == UINT:
        data = varuint(int(value))
    elif kind == DOUBLE:
        data = struct.pack("<f", float(value))
    elif kind == COLOR:
        data = struct.pack("<I", value & 0xFFFFFFFF)
    elif kind == STRING:
        raw = value.encode("utf-8")
        data = varuint(len(raw)) + raw
    else:
        raise ValueError(name)
    return varuint(key) + data


class Writer:
    def __init__(self):
        self.chunks = []
        self.used = set()

    def obj(self, type_name, **props):
        out = bytearray(varuint(T[type_name]))
        for name, value in props.items():
            if value is None:
                continue
            self.used.add(name)
            out += encode(name, value)
        out += varuint(0)
        self.chunks.append(bytes(out))

    def bytes(self):
        keys = sorted({P[n][0]: P[n][1] for n in self.used}.items())
        head = bytearray(b"RIVE") + varuint(7) + varuint(0) + varuint(0)
        for k, _ in keys:
            head += varuint(k)
        head += varuint(0)
        word, bit = 0, 0
        for _, kind in keys:
            word |= (kind & 3) << bit
            bit += 2
            if bit == 8:
                head += struct.pack("<I", word)
                word, bit = 0, 0
        if bit:
            head += struct.pack("<I", word)
        return bytes(head) + b"".join(self.chunks)


# ------------------------------------------------------------------- palette
def argb(hex6, alpha=1.0):
    return (round(alpha * 255) << 24) | int(hex6, 16)

INK = argb("10211B")            # face: always dark on the white sheet
LINE_LIGHT = argb("10211B")     # outline + limbs in light theme
LINE_DARK = argb("D1E6DB")      # hsl(148 30% 86%) in dark theme
MUTED_LIGHT = argb("54635C")    # thinking dots
MUTED_DARK = argb("A8BDB3")
WHITE = argb("FFFFFF")
FOLD = argb("E7F0E9")
CALA = argb("7DC242")
MANGO = argb("FFB627")
MELON = argb("F2545B")
GREY_LINE = argb("D2DDD4")


# ------------------------------------------------------------------ geometry
class Handle:
    """An artboard object; `idx` is assigned when the tree is written."""

    def __init__(self, type_name, props):
        self.type_name = type_name
        self.props = props
        self.children = []
        self.idx = None


class Scene:
    """Builds the artboard as a tree, then writes it in file order.

    Rive draws sibling drawables in reverse file order (the first sibling ends
    up on top), so children of groups are written front-to-back. The parts of
    a single shape (path, vertices, paints) keep their natural order.
    """

    GROUPS = {"Node"}

    def __init__(self, w):
        self.w = w
        self.root = Handle("Artboard", {})
        self.root.idx = 0
        self.count = 0
        self.line_colors = []
        self.muted_colors = []

    def add(self, type_name, parent, **props):
        parent = parent if parent is not None else self.root
        h = Handle(type_name, props)
        parent.children.append(h)
        return h

    def emit(self):
        def walk(h):
            kids = h.children
            if h.type_name in self.GROUPS or h is self.root:
                kids = list(reversed(kids))
            for c in kids:
                self.count += 1
                c.idx = self.count
                self.w.obj(c.type_name, parentId=h.idx, **c.props)
                walk(c)
        walk(self.root)

    def node(self, parent, name, x=0, y=0, **kw):
        return self.add("Node", parent, name=name, x=x, y=y, **kw)

    def paint(self, shape, color, stroke=None, cap=1, join=1):
        if stroke is None:
            p = self.add("Fill", shape, fillRule=0)
        else:
            p = self.add("Stroke", shape, thickness=stroke, cap=cap, join=join)
        return self.add("SolidColor", p, colorValue=color)

    def ellipse(self, parent, name, cx, cy, w, h, fill=None, stroke=None, stroke_w=0):
        s = self.add("Shape", parent, name=name, x=cx, y=cy)
        self.add("Ellipse", s, pw=w, ph=h)
        cf = self.paint(s, fill) if fill is not None else None
        cs = self.paint(s, stroke, stroke=stroke_w) if stroke is not None else None
        return s, cf, cs

    def rect(self, parent, name, x, y, w, h, r, fill):
        s = self.add("Shape", parent, name=name, x=x + w / 2, y=y + h / 2)
        self.add("Rectangle", s, pw=w, ph=h, cornerTL=r, linkCorner=True)
        self.paint(s, fill)
        return s

    def poly(self, parent, name, pts, closed, fill=None, stroke=None, stroke_w=0, cap=1):
        """pts: list of (x, y, radius) straight vertices, absolute coords."""
        s = self.add("Shape", parent, name=name)
        path = self.add("PointsPath", s, isClosed=closed)
        for (x, y, r) in pts:
            self.add("StraightVertex", path, vx=x, vy=y, radius=r)
        cf = self.paint(s, fill) if fill is not None else None
        cs = self.paint(s, stroke, stroke=stroke_w, cap=cap) if stroke is not None else None
        return s, cf, cs

    def quad(self, parent, name, p0, q, p2, closed=False, fill=None, stroke=None, stroke_w=0):
        """A quadratic curve (as in the SVG) rebuilt as one cubic segment."""
        c1 = (p0[0] + 2 / 3 * (q[0] - p0[0]), p0[1] + 2 / 3 * (q[1] - p0[1]))
        c2 = (p2[0] + 2 / 3 * (q[0] - p2[0]), p2[1] + 2 / 3 * (q[1] - p2[1]))
        s = self.add("Shape", parent, name=name)
        path = self.add("PointsPath", s, isClosed=closed)

        def ang(a, b):
            return math.atan2(b[1] - a[1], b[0] - a[0])

        def dist(a, b):
            return math.hypot(b[0] - a[0], b[1] - a[1])

        # start: tangent out toward c1; end: tangent in from c2
        self.add("CubicDetachedVertex", path, vx=p0[0], vy=p0[1],
                 inRotation=ang(p0, c1) + math.pi, inDistance=0.0,
                 outRotation=ang(p0, c1), outDistance=dist(p0, c1))
        self.add("CubicDetachedVertex", path, vx=p2[0], vy=p2[1],
                 inRotation=ang(p2, c2), inDistance=dist(p2, c2),
                 outRotation=ang(p2, c2) + math.pi, outDistance=0.0)
        cf = self.paint(s, fill) if fill is not None else None
        cs = self.paint(s, stroke, stroke=stroke_w) if stroke is not None else None
        return s, cf, cs


def build():
    w = Writer()
    w.obj("Backboard")
    w.obj("Artboard", name="Sakto", width=210, height=224)
    sc = Scene(w)
    ART = sc.root
    ids = {}

    # Drawn back to front in this order.
    ids["shadow"], _, _ = sc.ellipse(ART, "shadow", 101, 214, 108, 14, fill=argb("10211B", 0.12))

    dots = sc.node(ART, "dots")
    ids["dots"] = dots
    ids["dot"] = []
    for i, (cx, cy, r) in enumerate([(168, 40, 4.5), (182, 26, 5.5), (197, 10, 6.5)]):
        s, cf, _ = sc.ellipse(dots, f"dot{i}", cx, cy, 2 * r, 2 * r, fill=MUTED_LIGHT)
        ids["dot"].append(s)
        sc.muted_colors.append(cf)

    confetti = sc.node(ART, "confetti")
    ids["confetti"] = confetti
    ids["bits"] = []
    for i, (kind, x, y, a, b, color) in enumerate([
        ("rect", 30, 6, 9, 5, MANGO), ("dot", 62, 2, 8, 8, MELON), ("rect", 150, 2, 9, 5, CALA),
        ("dot", 180, 14, 8, 8, MANGO), ("rect", 12, 34, 8, 5, CALA), ("dot", 196, 48, 7, 7, MELON),
    ]):
        if kind == "rect":
            s = sc.rect(confetti, f"bit{i}", x, y, a, b, 2, color)
            ids["bits"].append((s, x + a / 2, y + b / 2))
        else:
            s, _, _ = sc.ellipse(confetti, f"bit{i}", x, y, a, b, fill=color)
            ids["bits"].append((s, x, y))

    # Body: pivot at the feet so the hop squashes from the ground.
    body = sc.node(ART, "body", 101, 210)
    ids["body"] = body
    inner = sc.node(body, "bodyInner", -101, -210)

    for i, fx in enumerate([80, 122]):
        _, cf, _ = sc.ellipse(inner, f"foot{i}", fx, 204, 26, 13, fill=LINE_LIGHT)
        sc.line_colors.append(cf)

    _, _, cs = sc.quad(inner, "armLeft", (46, 122), (24, 132), (19, 155), stroke=LINE_LIGHT, stroke_w=7)
    sc.line_colors.append(cs)

    _, _, cs = sc.poly(inner, "sheet",
                       [(44, 14, 12), (124, 14, 0), (158, 48, 0), (158, 196, 12), (44, 196, 12)],
                       closed=True, fill=WHITE, stroke=LINE_LIGHT, stroke_w=5)
    sc.line_colors.append(cs)
    _, _, cs = sc.poly(inner, "fold", [(124, 14, 0), (124, 48, 12), (158, 48, 0)],
                       closed=True, fill=FOLD, stroke=LINE_LIGHT, stroke_w=5)
    sc.line_colors.append(cs)

    sc.ellipse(inner, "cheekL", 70, 106, 14, 14, fill=argb("F2545B", 0.45))
    sc.ellipse(inner, "cheekR", 134, 106, 14, 14, fill=argb("F2545B", 0.45))

    eyes = sc.node(inner, "eyes", 102, 86)
    ids["eyes"] = eyes
    eyes_inner = sc.node(eyes, "eyesInner", -102, -86)
    pupils = sc.node(eyes_inner, "pupils")
    ids["pupils"] = pupils
    sc.ellipse(pupils, "eyeL", 84, 86, 17, 17, fill=INK)
    sc.ellipse(pupils, "eyeR", 120, 86, 17, 17, fill=INK)
    sc.ellipse(pupils, "glintL", 87, 83, 5.6, 5.6, fill=WHITE)
    sc.ellipse(pupils, "glintR", 123, 83, 5.6, 5.6, fill=WHITE)

    ids["smile"], _, _ = sc.quad(inner, "mouthSmile", (90, 106), (102, 119), (114, 106), stroke=INK, stroke_w=5)
    mouth_open = sc.node(inner, "mouthOpen")
    ids["open"] = mouth_open
    sc.quad(mouth_open, "mouth", (88, 104), (102, 128), (116, 104), closed=True, fill=INK)
    sc.quad(mouth_open, "tongue", (95, 112), (102, 118), (109, 112), closed=True, fill=MELON)
    ids["think"], _, _ = sc.ellipse(inner, "mouthThink", 108, 110, 9, 9, stroke=INK, stroke_w=4)
    ids["flat"], _, _ = sc.poly(inner, "mouthFlat", [(92, 110, 0), (112, 110, 0)], closed=False,
                                stroke=INK, stroke_w=5)

    sc.rect(inner, "line1", 64, 134, 76, 8, 4, CALA)
    sc.rect(inner, "line2", 64, 150, 56, 8, 4, GREY_LINE)
    sc.rect(inner, "line3", 64, 166, 66, 8, 4, GREY_LINE)

    arm = sc.node(inner, "armRight", 156, 118)
    ids["arm"] = arm
    arm_inner = sc.node(arm, "armRightInner", -156, -118)
    ids["armDown"], _, cs = sc.quad(arm_inner, "armDown", (156, 122), (178, 132), (183, 155), stroke=LINE_LIGHT, stroke_w=7)
    sc.line_colors.append(cs)
    ids["armUp"], _, cs = sc.quad(arm_inner, "armUp", (156, 114), (180, 100), (178, 72), stroke=LINE_LIGHT, stroke_w=7)
    sc.line_colors.append(cs)

    lens = sc.node(inner, "lens", 100, 150)
    ids["lens"] = lens
    lens_inner = sc.node(lens, "lensInner", -100, -150)
    sc.ellipse(lens_inner, "glass", 100, 150, 42, 42, fill=argb("FFB627", 0.28), stroke=INK, stroke_w=6)
    sc.poly(lens_inner, "handle", [(115, 165, 0), (132, 182, 0)], closed=False, stroke=INK, stroke_w=9)

    sc.emit()
    return w, sc, ids


# ---------------------------------------------------------------- animation
def ease_in_out(t):
    return 0.5 - 0.5 * math.cos(math.pi * t)


def sampled(points, step=4):
    """points: [(frame, value)] with ease-in-out between them, sampled for smooth linear playback."""
    out = []
    for (f0, v0), (f1, v1) in zip(points, points[1:]):
        f = f0
        while f < f1:
            t = (f - f0) / (f1 - f0)
            out.append((f, v0 + (v1 - v0) * ease_in_out(t)))
            f += step
    out.append(points[-1])
    return out


def write_animation(w, name, duration, tracks, loop=1):
    """tracks: {(objectId, prop): [(frame, value, interp)]}"""
    w.obj("LinearAnimation", animName=name, fps=FPS, duration=duration, loopValue=loop)
    by_obj = {}
    for (h, prop), frames in tracks.items():
        by_obj.setdefault(h.idx, []).append((prop, frames))
    for oid in sorted(by_obj):
        w.obj("KeyedObject", objectId=oid)
        for prop, frames in by_obj[oid]:
            w.obj("KeyedProperty", propertyKey=KEY[prop])
            # one keyframe per frame (a later entry on the same frame wins)
            dedup = {}
            for (frame, value, interp) in frames:
                dedup[int(round(frame))] = (value, interp)
            for frame, (value, interp) in sorted(dedup.items()):
                if prop == "colorValue":
                    w.obj("KeyFrameColor", frame=frame, interpolationType=interp, kfColor=value)
                else:
                    w.obj("KeyFrameDouble", frame=frame, interpolationType=interp, kfValue=value)


def pose_animations(ids):
    HOLD, LIN = 0, 1

    def held(v):
        return [(0, v, HOLD)]

    def smooth(points, step=4):
        return [(f, v, LIN) for f, v in sampled(points, step)]

    # Everything any pose touches, at rest. Each pose overrides what it moves,
    # so switching states never leaves a part stranded.
    def base():
        t = {
            (ids["body"], "y"): held(210), (ids["body"], "scaleX"): held(1), (ids["body"], "scaleY"): held(1),
            (ids["eyes"], "scaleY"): held(1), (ids["pupils"], "x"): held(0),
            (ids["arm"], "rotation"): held(0),
            (ids["lens"], "x"): held(100), (ids["lens"], "y"): held(150),
            (ids["lens"], "opacity"): held(0), (ids["dots"], "opacity"): held(0),
            (ids["confetti"], "opacity"): held(0),
            (ids["armUp"], "opacity"): held(0), (ids["armDown"], "opacity"): held(1),
            (ids["smile"], "opacity"): held(1), (ids["open"], "opacity"): held(0),
            (ids["think"], "opacity"): held(0), (ids["flat"], "opacity"): held(0),
        }
        for d in ids["dot"]:
            t[(d, "opacity")] = held(1)
        for (b, bx, by) in ids["bits"]:
            t[(b, "y")] = held(by)
            t[(b, "rotation")] = held(0)
            t[(b, "opacity")] = held(1)
        return t

    def blink(t, dur):
        a = dur - 16
        t[(ids["eyes"], "scaleY")] = [(0, 1, LIN), (a, 1, LIN), (a + 5, 0.1, LIN), (a + 10, 1, LIN), (dur, 1, LIN)]

    def bob(t, dur, amp=4):
        t[(ids["body"], "y")] = smooth([(0, 210), (dur // 2, 210 - amp), (dur, 210)])

    anims = []

    t = base(); bob(t, 192); blink(t, 192)
    anims.append(("idle", 192, t))

    t = base(); bob(t, 168); blink(t, 168)
    t[(ids["armUp"], "opacity")] = held(1); t[(ids["armDown"], "opacity")] = held(0)
    rad = math.radians
    t[(ids["arm"], "rotation")] = smooth([(0, 0), (21, rad(-18)), (63, rad(10)), (84, 0),
                                          (105, rad(-18)), (147, rad(10)), (168, 0)], step=3)
    anims.append(("wave", 168, t))

    t = base(); blink(t, 132)
    t[(ids["pupils"], "x")] = smooth([(0, -3), (33, 3), (66, -3), (99, 3), (132, -3)], step=3)
    anims.append(("reading", 132, t))

    t = base()
    t[(ids["lens"], "opacity")] = held(1); t[(ids["smile"], "opacity")] = held(0); t[(ids["flat"], "opacity")] = held(1)
    path = [(0, -14, 10), (48, 10, -6), (96, -4, 22), (144, -14, 10)]
    t[(ids["lens"], "x")] = smooth([(f, 100 + dx) for f, dx, _ in path])
    t[(ids["lens"], "y")] = smooth([(f, 150 + dy) for f, _, dy in path])
    t[(ids["pupils"], "x")] = smooth([(0, -3), (36, 3), (72, -3), (108, 3), (144, -3)], step=3)
    anims.append(("scanning", 144, t))

    t = base(); bob(t, 144, amp=3); blink(t, 144)
    t[(ids["dots"], "opacity")] = held(1); t[(ids["smile"], "opacity")] = held(0); t[(ids["think"], "opacity")] = held(1)
    for i, d in enumerate(ids["dot"]):
        o = i * 12
        t[(d, "opacity")] = smooth([(0, 0.25), (36 + o if 36 + o < 72 else 71, 1), (72, 0.25),
                                    (108 + o if 108 + o < 144 else 143, 1), (144, 0.25)], step=3)
    anims.append(("thinking", 144, t))

    t = base()
    t[(ids["confetti"], "opacity")] = held(1); t[(ids["armUp"], "opacity")] = held(1); t[(ids["armDown"], "opacity")] = held(0)
    t[(ids["smile"], "opacity")] = held(0); t[(ids["open"], "opacity")] = held(1)
    hop = []
    sx, sy = [], []
    for k in (0, 54):
        hop += [(k, 210), (k + 16, 210), (k + 30, 194), (k + 43, 210)]
        sx += [(k, 1), (k + 16, 1.06), (k + 30, 0.96), (k + 43, 1.04)]
        sy += [(k, 1), (k + 16, 0.92), (k + 30, 1.05), (k + 43, 0.96)]
    hop.append((108, 210)); sx.append((108, 1)); sy.append((108, 1))
    t[(ids["body"], "y")] = smooth(hop, step=2)
    t[(ids["body"], "scaleX")] = smooth(sx, step=2)
    t[(ids["body"], "scaleY")] = smooth(sy, step=2)
    for i, (b, bx, by) in enumerate(ids["bits"]):
        start = (i % 3) * 18
        t[(b, "y")] = [(0, by, HOLD), (start, by, LIN), (start + 78 if start + 78 <= 108 else 108, by + 46, HOLD)]
        t[(b, "rotation")] = [(0, 0, HOLD), (start, 0, LIN), (min(start + 78, 108), rad(220), HOLD)]
        t[(b, "opacity")] = [(0, 1, HOLD), (start, 1, LIN), (min(start + 78, 108), 0, HOLD)]
    anims.append(("celebrating", 108, t))
    return anims


def theme_animations(sc):
    HOLD = 0
    light, dark = {}, {}
    for c in sc.line_colors:
        light[(c, "colorValue")] = [(0, LINE_LIGHT, HOLD)]
        dark[(c, "colorValue")] = [(0, LINE_DARK, HOLD)]
    for c in sc.muted_colors:
        light[(c, "colorValue")] = [(0, MUTED_LIGHT, HOLD)]
        dark[(c, "colorValue")] = [(0, MUTED_DARK, HOLD)]
    return [("themeLight", 1, light), ("themeDark", 1, dark)]


def state_machine(w, pose_count):
    w.obj("StateMachine", animName="Mascot")
    w.obj("StateMachineNumber", smName="state", numValue=0)  # input 0
    w.obj("StateMachineBool", smName="dark", boolValue=False)  # input 1

    # Layer 1: pose. states 0 entry, 1 any, 2 exit, 3.. poses
    w.obj("StateMachineLayer", smName="pose")
    w.obj("EntryState")
    w.obj("StateTransition", stateToId=3, flags=0, transDuration=0)
    w.obj("AnyState")
    w.obj("ExitState")
    for i in range(pose_count):
        w.obj("AnimationState", animationId=i)
        for j in range(pose_count):
            if j == i:
                continue
            w.obj("StateTransition", stateToId=3 + j, flags=0, transDuration=160)
            w.obj("TransitionNumberCondition", inputId=0, opValue=0, condValue=j)

    # Layer 2: theme. states 0 entry, 1 any, 2 exit, 3 light, 4 dark
    w.obj("StateMachineLayer", smName="theme")
    w.obj("EntryState")
    w.obj("StateTransition", stateToId=3, flags=0, transDuration=0)
    w.obj("AnyState")
    w.obj("ExitState")
    w.obj("AnimationState", animationId=pose_count)
    w.obj("StateTransition", stateToId=4, flags=0, transDuration=0)
    w.obj("TransitionBoolCondition", inputId=1, opValue=0)   # dark == true
    w.obj("AnimationState", animationId=pose_count + 1)
    w.obj("StateTransition", stateToId=3, flags=0, transDuration=0)
    w.obj("TransitionBoolCondition", inputId=1, opValue=1)   # dark == false


def main():
    w, sc, ids = build()
    poses = pose_animations(ids)
    for name, dur, tracks in poses:
        write_animation(w, name, dur, tracks)
    for name, dur, tracks in theme_animations(sc):
        write_animation(w, name, dur, tracks, loop=0)
    state_machine(w, len(poses))
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    data = w.bytes()
    with open(OUT, "wb") as f:
        f.write(data)
    print(f"wrote {os.path.normpath(OUT)} ({len(data)} bytes, {sc.count + 1} artboard objects)")


if __name__ == "__main__":
    main()
