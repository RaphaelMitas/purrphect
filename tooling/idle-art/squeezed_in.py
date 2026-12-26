import numpy as np

from canvas import BASE, LIT, OUTLINE, SHADOW, SHINE, Frame, Sprite, bezier, spikes
from finds_kit import dots, ellipse, rect, stroke
from forms import NEBULA, NIGHT, TIGER, TOAST
from room_kit import HEIGHT, WIDTH

FACE_MS = (2600, 140)
PAW_MS = (1900, 220)
MIDDLE = 36
BIG_EYE = """
.oIIIIIIIIIo..
oIIKKKKwwwIIo.
oIIKKKKwwwIIIo
oIIKKKKwwwIIIo
oIIKKKKKKKIIIo
oIIKKKKKKKIIIo
oIIIKKKKKIIIIo
.oIIIKKKIIIIo.
.oSSIIIIIISSo.
..oSSSSSSSSo..
...ooSSSSoo..."""
BIG_NOSE = """
nnnnnn
nnnnnn
.nnnn.
..nn.."""
BIG_MOON = """
...bbb.
.bbb...
bbb....
bbb....
bbb....
bbbb...
.bbbbbb
...bbb."""


class Inside(Sprite):
    def __init__(self):
        super().__init__(WIDTH, HEIGHT, HEIGHT)
        ys, xs = np.mgrid[0:HEIGHT, 0:WIDTH]
        self.cx, self.ground = 0, 0
        self.x, self.y = xs, ys

    def pixels(self, points):
        return points

    def pixel(self, x, y, material, tone, only_inside=False):
        super().pixel(x, -y, material, tone, only_inside)

    def grid(self, art, x, y, legend):
        for down, row in enumerate(art.strip("\n").split("\n")):
            for across, key in enumerate(row):
                if key in legend:
                    self.dot(x + across, y + down, *legend[key])

    def framed(self, colors):
        return Frame(self.frame(colors).image, (0, 0))


def eye(s, side, top, lid, glowing=False, slant=0, upside_down=False):
    rows = BIG_EYE.strip("\n").split("\n")
    left = MIDDLE + side * 14 - 7
    white = ("iris", BASE) if glowing else ("white", LIT)
    legend = {
        "o": white,
        "w": ("white", SHINE),
        "K": ("iris", OUTLINE),
        "I": ("iris", SHADOW),
        "S": ("iris", BASE if not glowing else LIT),
    }
    for down, row in enumerate(rows):
        for across, key in enumerate(row):
            inner = across if side < 0 else 13 - across
            closed = down < lid + slant * inner / 13
            y = top + (len(rows) - 1 - down if upside_down else down)
            if closed and key != ".":
                s.dot(left + across, y, "line", OUTLINE)
            elif key in legend:
                s.dot(left + across, y, *legend[key])


def shut_eye(s, side, top, upside_down=False):
    x = MIDDLE + side * 14
    dip = -4 if upside_down else 4
    curve = bezier([(x - 7, top), (x - 4, top + dip * 1.7), (x + 4, top + dip * 1.7), (x + 7, top)])
    s.part(s.tube(curve, [1]), "line", tone=OUTLINE, line="none")


def blushes(s, y):
    for side in (-1, 1):
        s.paint(ellipse(s, MIDDLE + side * 22, y, 5, 2.3), "blush", LIT)


def muzzle(s, y, up=False):
    rows = BIG_NOSE.strip("\n").split("\n")
    s.grid("\n".join(rows[::-1] if up else rows), MIDDLE - 3, y, {"n": ("nose", BASE)})
    s.dot(MIDDLE - 2, y + (3 if up else 0), "nose", LIT)
    step = -1 if up else 1
    start = y - 1 if up else y + 4
    for i in range(3):
        s.dot(MIDDLE, start + i * step, "line", OUTLINE)
        s.dot(MIDDLE - 1, start + i * step, "line", OUTLINE)
    for side in (-1, 1):
        for i in range(5):
            s.dot(MIDDLE - (side < 0) + side * (i + 1), start + 3 * step, "line", OUTLINE)


def bent_ear(s, side, ramp="body", tuft=False):
    base = MIDDLE + side * 27
    ear = [
        (base - side * 13, 6),
        (base - side * 4, 0),
        (base + side * 9, 0),
        (base + side * 15, 4),
        (base + side * 8, 12),
    ]
    s.part(s.poly(ear, 1), ramp, radius=6, line="full")
    s.paint(
        s.poly([(base - side * 5, 4), (base, 1), (base + side * 8, 1), (base + side * 9, 5), (base + side * 5, 8)], 0),
        "inner",
        BASE,
    )
    if tuft:
        s.part(s.tube([(base + side * 8, 6), (base + side * 11, 13)], [1.8, 0.7]), "stripe", tone=OUTLINE)


def whole_head(s, low=80):
    outline = [
        (-4, 6),
        (6, 3),
        (66, 3),
        (76, 6),
        (81, 20),
        (82, 44),
        (76, 62),
        (60, low),
        (12, low),
        (-4, 62),
        (-9, 44),
        (-8, 20),
    ]
    return s.part(s.poly(outline), "body", radius=22, line="full")


def household_face(blink):
    s = Inside()
    skull = whole_head(s)
    for side in (-1, 1):
        bent_ear(s, side, "mark")
    cap = s.y < 21 - 5 * np.abs(np.sin((s.x - MIDDLE) / 9))
    s.paint(cap & skull, "mark")
    for row in range(3, 9, 5):
        along = (s.x + (row // 5 % 2) * 5) % 10 - 5
        s.paint(cap & skull & (s.y == row + np.maximum(0, 3 - np.abs(along))), "mark", SHADOW)
    lamp = "plum" if blink else "butter"
    s.part(ellipse(s, MIDDLE, 7, 5, 5), lamp, tone=BASE if blink else LIT, line="full")
    for i in range(-5, 5):
        s.dot(MIDDLE + i, 7, "brown", OUTLINE)
        s.dot(MIDDLE, 7 + i, "brown", OUTLINE)
    for side in (-1, 1):
        shut_eye(s, side, 15) if blink else eye(s, side, 9, 3)
    blushes(s, 24)
    muzzle(s, 24)
    return s.framed(TOAST)


def lynx_face(blink):
    s = Inside()
    skull = whole_head(s)
    for side in (-1, 1):
        for y in (14, 24, 34):
            edge = MIDDLE + side * 46
            wedge = [(edge, y - 3), (MIDDLE + side * 28, y), (edge, y + 3)]
            s.paint(s.poly(wedge, 0) & skull, "stripe", SHADOW)
        bent_ear(s, side, tuft=True)
    s.paint(ellipse(s, MIDDLE, 32, 17, 12) & skull, "belly")
    s.part(rect(s, 0, 1, WIDTH - 1, 2), "butter", tone=BASE, line="full")
    cloth = [(18, 3), (56, 3), (55, 9), (50, 7), (47, 12), (43, 7), (39, 10), (35, 6), (31, 12), (27, 7), (22, 10)]
    s.part(s.poly(cloth, 0), "pink", radius=3, line="full")
    for x in (24, 33, 41, 50):
        stroke(s, [(x, 3), (x - 1, 8)], "pink", SHADOW, 0.6)
    for x in (20, 29, 37, 46, 54):
        s.part(ellipse(s, x, 2, 1.6, 1.6), "butter", tone=LIT, line="full")
    for side in (-1, 1):
        shut_eye(s, side, 16) if blink else eye(s, side, 10, 2, slant=4)
    blushes(s, 25)
    muzzle(s, 25)
    return s.framed(TIGER)


def firemane_face(blink):
    s = Inside()
    s.part(rect(s, -2, -2, WIDTH + 2, HEIGHT + 2), "mane", tone=SHADOW)
    for count, wide, tall, length, tone in ((17, 43, 38, 12, BASE), (15, 34, 28, 10, LIT)):
        s.part(s.poly(spikes(MIDDLE + 2, 32, wide, tall, count, length), 0), "mane", tone=tone, line="full")
    skull = s.part(
        s.poly([(10, 12), (18, 8), (54, 8), (62, 12), (66, 24), (64, 42), (54, 54), (18, 54), (8, 42), (6, 24)]),
        "body",
        radius=16,
        line="full",
        cast=0,
    )
    for side in (-1, 1):
        ear = [(MIDDLE + side * 12, 9), (MIDDLE + side * 21, 1), (MIDDLE + side * 27, 3), (MIDDLE + side * 27, 14)]
        s.part(s.poly(ear, 1), "body", radius=4, line="full")
        s.paint(s.poly([(MIDDLE + side * 17, 8), (MIDDLE + side * 22, 4), (MIDDLE + side * 25, 11)], 0), "inner", BASE)
        for y in (24, 32):
            wedge = [(MIDDLE + side * 34, y - 2), (MIDDLE + side * 22, y), (MIDDLE + side * 34, y + 2)]
            s.paint(s.poly(wedge, 0) & skull, "stripe", SHADOW)
    s.paint(ellipse(s, MIDDLE, 32, 15, 11) & skull, "belly")
    for side in (-1, 1):
        shut_eye(s, side, 17) if blink else eye(s, side, 11, 3, slant=3)
    blushes(s, 26)
    muzzle(s, 26)
    s.part(ellipse(s, MIDDLE, 1, 8, 4), "cream", tone=BASE, line="full")
    s.part(rect(s, MIDDLE - 1, 2, MIDDLE, 3), "pink", tone=SHINE if blink else SHADOW, line="none")
    if blink:
        for side in (-1, 1):
            for reach in (11, 14):
                dots(
                    s,
                    "pink",
                    BASE,
                    (MIDDLE + side * reach, 2),
                    (MIDDLE + side * reach, 3),
                    (MIDDLE + side * (reach - 1), 4),
                )
    return s.framed(TIGER)


def comet_face(blink):
    s = Inside()
    whole = [(8, -8), (64, -8), (78, 4), (83, 22), (80, 42), (72, 50), (0, 50), (-8, 42), (-11, 22), (-6, 4)]
    skull = s.part(s.poly(whole), "body", radius=20, line="full")
    for side in (-1, 1):
        ear = [(MIDDLE + side * 12, 48), (MIDDLE + side * 34, 44), (MIDDLE + side * 32, 66), (MIDDLE + side * 28, 67)]
        s.part(s.poly(ear, 1), "body", radius=8, line="soft")
        s.paint(
            s.poly([(MIDDLE + side * 19, 49), (MIDDLE + side * 31, 47), (MIDDLE + side * 29, 61)], 0), "inner", BASE
        )
    for side in (-1, 1):
        shut_eye(s, side, 16, upside_down=True) if blink else eye(s, side, 9, 3, glowing=True, upside_down=True)
    s.paint(ellipse(s, 14, 5, 4, 2) | ellipse(s, 58, 5, 4, 2), "blush", LIT)
    muzzle(s, 3, up=True)
    s.grid("\n".join(BIG_MOON.strip("\n").split("\n")[::-1]), MIDDLE - 3, 24, {"b": ("butter", LIT)})
    s.paint(s.poly([(66, 0), (84, 0), (84, 68), (70, 50)], 1) & skull, "veil")
    for x, y in ((74, 8), (78, 20), (75, 34), (71, 27)):
        s.dot(x, y, "butter", LIT + blink)
    return s.framed(NEBULA)


def eclipse_face(blink):
    s = Inside()
    s.part(rect(s, -2, -2, WIDTH + 2, HEIGHT + 2), "body", tone=OUTLINE)
    rng = np.random.default_rng(17)
    for i in range(46):
        x, y = int(rng.integers(1, WIDTH - 1)), int(rng.integers(1, HEIGHT - 1))
        s.dot(x, y, "lavender" if i % 3 else "butter", SHADOW if i % 2 else LIT)
    inner = s.poly([(4, 10), (18, 4), (54, 4), (68, 10), (74, 26), (70, 48), (52, 62), (20, 62), (2, 48), (-2, 26)])
    s.part(inner, "body", tone=SHADOW, line="none")
    s.tone[(s.material == "body") & (s.tone == OUTLINE) & inner] = SHADOW
    for side in (-1, 1):
        bent_ear(s, side)
    for x, y in ((8, 30), (64, 34), (15, 44), (57, 47), (30, 40), (44, 43)):
        s.dot(x, y, "lavender" if x % 2 else "butter", LIT)
    s.grid(BIG_MOON, MIDDLE - 3, 0, {"b": ("butter", LIT)})
    for side in (-1, 1):
        shut_eye(s, side, 16) if blink else eye(s, side, 9, 3, glowing=True)
    if not blink:
        blushes(s, 24)
        muzzle(s, 24)
    return s.framed(NIGHT | {"line": "plum"})


def big_toes(s, x, y, spread, size=4.4):
    for i in (-1.5, -0.5, 0.5, 1.5):
        s.part(
            ellipse(s, x + i * (size * 1.5 + spread), y - abs(i) * 1.6, size, size * 0.95), "paw", radius=5, line="full"
        )


def thread(s, points, ramp="plum", tone=OUTLINE):
    for (x0, y0), (x1, y1) in zip(points, points[1:]):
        steps = max(abs(x1 - x0), abs(y1 - y0), 1)
        for i in range(steps + 1):
            s.dot(round(x0 + (x1 - x0) * i / steps), round(y0 + (y1 - y0) * i / steps), ramp, tone)


def household_paw(twitch):
    s = Inside()
    broken = [(13, -3), (67, -3), (63, 5), (58, 3), (55, 9), (46, 6), (38, 10), (30, 6), (24, 9), (21, 4), (16, 6)]
    s.part(s.poly(broken, 0), "card", tone=LIT, line="full")
    s.part(
        s.poly([(18, -3), (62, -3), (57, 3), (53, 6), (38, 7), (26, 6), (22, 2)], 0), "plum", tone=OUTLINE, line="none"
    )
    s.part(s.poly([(26, -4), (54, -4), (55, 9), (50, 17), (30, 17), (25, 9)]), "body", radius=12, line="full")
    big_toes(s, 40, 19, 0.7 * twitch)
    s.part(ellipse(s, 40, 11, 6, 3.6), "inner", radius=4, line="soft")
    for i in (-1, 0, 1):
        s.part(ellipse(s, 40 + i * 7, 18.5, 1.9, 1.7), "inner", tone=BASE, line="none")
    thread(s, [(20, 0), (14, 4), (11, 2), (6, 7)])
    thread(s, [(59, 0), (64, 5), (68, 3), (73, 6)])
    for x, y in ((22, 14), (60, 12), (18, 24), (63, 25)):
        fallen = y + 6 * twitch
        s.part(rect(s, x, fallen, x + 1 + x % 2, fallen + 1), "card", tone=LIT, line="full")
    return s.framed(TOAST)


def lynx_paw(twitch):
    s = Inside()
    reach = 4 * twitch
    for i in range(4):
        thread(s, [(49 + i * 4, 3 + i * 3), (42 + i * 4, 19 + i * 3)])
    s.part(
        s.poly([(-6, 4), (18 + reach, 6), (27 + reach, 9), (29 + reach, 16), (24 + reach, 22), (14, 21), (-6, 22)]),
        "body",
        radius=9,
        line="full",
    )
    for x in (3, 11):
        s.paint(s.poly([(x, 3), (x + 4, 3), (x + 2, 14)], 0), "stripe", SHADOW)
    fist = s.part(ellipse(s, 25 + reach, 15, 8, 8.4), "paw", radius=7, line="full")
    for y in (10, 14.6, 19):
        stroke(s, [(29 + reach, y), (33 + reach, y + 0.4)], "paw", SHADOW, 0.5, fist)
    for y in (8, 12.4, 17, 21):
        s.part(
            s.poly([(31 + reach, y - 1.4), (37 + reach + 2 * twitch, y + 1.6), (31 + reach, y + 1.6)], 0),
            "steel",
            tone=LIT,
            line="full",
        )
    return s.framed(TIGER)


def firemane_paw(twitch):
    s = Inside()
    curve = bezier([(-4, 22), (14, 26), (24, 25), (26, 14)])
    s.part(s.tube(curve, [4, 3.6, 3]), "body", radius=5, line="full")
    s.paint(s.bands(curve, (0.25, 0.45, 0.65), 7, 1.2), "stripe", SHADOW)
    s.part(s.poly([(17, 15), (35, 15), (32, 19), (20, 19)], 0), "butter", radius=3, line="full")
    s.part(rect(s, 23, 9, 29, 15), "cream", tone=BASE, line="full")
    dots(s, "cream", SHINE, (24, 10), (24, 11), (24, 12))
    s.part(s.tube([(29, 10), (30, 13)], [0.8]), "cream", tone=LIT, line="soft")
    sway = 2 * twitch
    flame = [(21, 7), (22, 1), (25 + sway, -3 + sway), (29, 2), (31, 6), (28, 10), (24, 10)]
    s.part(s.poly(flame), "flame", radius=4, line="full")
    s.part(s.poly([(24, 8), (25 + sway / 2, 3), (28, 7), (27, 9)]), "flame", tone=SHINE, line="none")
    return s.framed(TIGER)


def comet_paw(twitch):
    s = Inside()
    s.part(s.poly([(33, -5), (52, -5), (54, 4), (49, 10), (38, 10), (32, 4)]), "body", radius=8, line="full")
    fist = s.part(ellipse(s, 43, 10, 7.4, 6), "paw", radius=6, line="full")
    for x in (40, 43.4, 47):
        stroke(s, [(x, 12), (x, 16)], "paw", SHADOW, 0.5, fist)
    s.part(s.tube([(26, 12), (52, 9)], [0.8]), "brown", tone=LIT, line="full")
    bob = 3 * twitch
    thread(s, [(26, 12), (26, 19 + bob)], "cream", LIT)
    points = [
        (26, 18),
        (28, 22.4),
        (33, 23),
        (29.4, 26),
        (30.4, 31),
        (26, 28.6),
        (21.6, 31),
        (22.6, 26),
        (19, 23),
        (24, 22.4),
    ]
    s.part(s.poly([(x, y + bob) for x, y in points], 0), "butter", radius=4, line="full")
    dots(s, "butter", OUTLINE, (24, 25 + bob), (28, 25 + bob))
    dots(s, "pink", LIT, (23, 26 + bob), (29, 26 + bob))
    for x, y in ((16, 16), (35, 27), (17, 30)):
        if (x + twitch) % 2:
            dots(s, "butter", LIT, (x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1))
        s.dot(x, y, "butter", SHINE)
    return s.framed(NEBULA)


def eclipse_paw(twitch):
    s = Inside()
    pull = 3 * twitch
    s.part(s.tube([(24, -2), (24, 5)], [0.6]), "steel", tone=SHADOW)
    ball = ellipse(s, 24, 13, 9, 9) & ~ellipse(s, 28, 10.6, 7.6, 7.6)
    s.part(ball, "plum" if twitch else "butter", radius=4, line="full", tone=LIT if twitch else None)
    thread(s, [(40, -2), (40, 22 + pull)], "cream", LIT)
    s.part(ellipse(s, 40, 25 + pull, 2.2, 2.4), "pink", radius=2, line="full")
    arm = bezier([(60, -6), (62, 14), (54, 24 + pull), (43, 20 + pull)])
    s.part(s.tube(arm, [6, 5, 4.6]), "body", radius=7, line="full")
    paw = s.part(ellipse(s, 43, 20 + pull, 6, 5.2), "paw", radius=5, line="full")
    for y in (18, 21.4):
        stroke(s, [(37, y + pull), (41, y + pull)], "paw", SHADOW, 0.5, paw)
    for x, y in ((59, 4), (60, 11), (57, 17), (52, 21)):
        s.dot(x, y, "butter", LIT)
    return s.framed(NIGHT)


PAWS = {
    "household": household_paw,
    "lynx": lynx_paw,
    "firemane": firemane_paw,
    "comet": comet_paw,
    "eclipse": eclipse_paw,
}
FACES = {
    "household": household_face,
    "lynx": lynx_face,
    "firemane": firemane_face,
    "comet": comet_face,
    "eclipse": eclipse_face,
}
