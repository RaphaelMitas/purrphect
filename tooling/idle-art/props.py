import numpy as np

from canvas import BASE, LIT, OUTLINE, SHADOW, Sprite, bezier, mirror

PAW = """
.#..#.
.#..#.
#.##.#
#.##.#
.####.
.####."""
FISH = """
..####...#
.######.##
##.#######
##########
.######.##
..####...#"""


def cardboard_box():
    s = Sprite(76, 40)
    s.part(s.poly([(-24, 20), (24, 20), (22, 26), (-22, 26)], 0), "card", tone=SHADOW)
    for side in (-1, 1):
        s.part(
            s.poly([(side * 24, 21), (side * 32, 14), (side * 35, 17), (side * 25, 25)], 0),
            "card",
            tone=LIT if side < 0 else SHADOW,
        )
    front = s.part(s.poly([(-24, 0), (24, 0), (25, 21), (-25, 21)], 0), "card", tone=BASE)
    s.tone[front & (s.x > 16)] = SHADOW
    s.tone[front & (s.y >= 20)] = LIT
    s.tone[front & (s.y <= 2)] = SHADOW
    tape = front & (np.abs(s.x + 1) < 3) & (s.y >= 12)
    s.tone[tape] = LIT
    s.tone[tape & (s.y == 12)] = SHADOW
    s.grid(PAW, -19, 11, {"#": ("card", OUTLINE)})
    for x in (9, 14):
        for y in range(4, 11):
            s.dot(x, y, "card", OUTLINE)
        s.dot(x - 1, 9, "card", OUTLINE)
        s.dot(x + 1, 9, "card", OUTLINE)
    for x in range(7, 17):
        s.dot(x, 2, "card", OUTLINE)
    return s.frame()


def dustbin():
    s = Sprite(34, 40, 2)
    s.part(s.poly([(-9, 0), (9, 0), (11, 22), (-11, 22)], 0), "steel", radius=8)
    for x in (-5, 0, 5):
        for y in range(3, 19):
            s.dot(x, y, "steel", SHADOW)
    s.part(s.poly([(-13, 22), (13, 22), (11, 26), (-11, 26)], 0), "steel", radius=4)
    s.part(s.tube([(-3, 28), (3, 28)], [0.9]), "steel", tone=BASE)
    return s.frame()


def crate(width=24, height=17):
    s = Sprite(width + 8, height + 6, 2)
    s.part(s.poly([(-width / 2, 0), (width / 2, 0), (width / 2, height), (-width / 2, height)], 0), "brown", tone=BASE)
    for y in range(5, height, 6):
        for x in range(-width // 2, width // 2):
            s.dot(x, y, "brown", OUTLINE)
    for y in range(height):
        s.dot(3 - width // 2, y, "brown", LIT)
        s.dot(width // 2 - 4, y, "brown", SHADOW)
    return s.frame()


def rubbish_bag():
    s = Sprite(32, 28, 2)
    s.part(s.poly([(-10, 0), (10, 0), (12, 6), (8, 14), (2, 17), (-2, 17), (-9, 13), (-12, 6)]), "plum", radius=9)
    s.part(s.poly([(-4, 21), (0, 17), (4, 21), (1, 22), (-1, 22)], 1), "plum", radius=3)
    return s.frame()


def flowerpot():
    s = Sprite(32, 40, 2)
    for x, y in ((-7, 16), (7, 17), (0, 23), (-4, 25), (5, 25)):
        s.part(s.poly([(0, 10), (x - 3, y - 2), (x, y + 5), (x + 3, y - 1)], 2), "mint", radius=4)
    s.part(s.poly([(-6, 0), (6, 0), (8, 11), (-8, 11)], 0), "toast", radius=5)
    s.part(s.poly([(-9, 10), (9, 10), (9, 13), (-9, 13)], 0), "toast", radius=3)
    return s.frame()


def cushion(width, height, ramp="pink", tassels=True):
    s = Sprite(width + 24, height + 8, 2)
    half = width / 2
    s.part(
        s.poly(mirror([(0, 0), (half - 5, 0), (half + 1, height * 0.45), (half - 4, height), (0, height + 1)])),
        ramp,
        radius=7,
    )
    for side in (-1, 1) if tassels else ():
        s.part(s.oval(side * (half + 1), height * 0.42, 2.6, 2.6), "butter", radius=3)
    for x in range(-int(half) + 7, int(half) - 5, 7):
        s.dot(x, round(height * 0.45), "butter", LIT)
    return s.frame()


def sofa():
    s = Sprite(130, 60, 2)
    s.part(s.poly([(-52, 6), (52, 6), (54, 44), (46, 48), (-46, 48), (-54, 44)]), "mint", radius=14)
    for x in (-24, 24):
        s.part(s.poly([(x - 24, 8), (x + 24, 8), (x + 24, 22), (x - 24, 22)], 1), "mint", radius=8, line="full")
    for side in (-1, 1):
        s.part(
            s.poly([(side * 46, 2), (side * 60, 2), (side * 61, 28), (side * 54, 32), (side * 46, 28)]),
            "mint",
            radius=8,
            line="full",
        )
        s.part(s.poly([(side * 50, 0), (side * 56, 0), (side * 55, 3), (side * 51, 3)], 0), "brown", tone=BASE)
    return s.frame()


def floor_lamp():
    s = Sprite(44, 104, 2)
    s.part(s.tube([(0, 3), (0, 74)], [0.9]), "brown", tone=BASE)
    s.part(s.oval(0, 2, 9, 2.2), "brown", radius=3)
    s.part(s.poly([(-15, 74), (15, 74), (9, 96), (-9, 96)], 0), "butter", radius=10)
    return s.frame()


def house_plant(ramp="cream"):
    s = Sprite(60, 74, 2)
    for tip, bend in (
        ((-20, 46), (-6, 40)),
        ((20, 48), (6, 42)),
        ((-10, 62), (-3, 40)),
        ((11, 60), (3, 40)),
        ((0, 68), (0, 40)),
        ((-22, 28), (-12, 34)),
        ((22, 30), (12, 34)),
    ):
        s.part(s.tube(bezier([(0, 16), bend, tip]), [1.2, 4.4, 1]), "mint", radius=4)
    s.part(s.poly([(-9, 0), (9, 0), (12, 18), (-12, 18)], 0), ramp, radius=8)
    s.paint((s.y > 7) & (s.y < 11), "pink")
    return s.frame()


def yarn_ball(ramp="pink", radius=9):
    s = Sprite(radius * 2 + 22, radius * 2 + 6, 2)
    ball = s.part(s.oval(0, radius, radius, radius), ramp, radius=radius)
    for shift in (-5, 0, 5):
        s.paint(
            s.tube(bezier([(-radius, radius + shift), (0, radius + shift + 5), (radius, radius + shift - 4)]), [0.5])
            & ball,
            ramp,
            SHADOW,
        )
    s.part(s.tube(bezier([(radius - 2, 1), (radius + 4, -1), (radius + 7, 2)]), [0.6]), ramp, line="none", tone=BASE)
    return s.frame()


def chimney(width=22, height=34):
    s = Sprite(width + 12, height + 12, 2)
    half = width / 2
    s.part(s.poly([(-half, 0), (half, 0), (half, height), (-half, height)], 0), "brown", radius=5)
    for y in range(4, height, 5):
        for x in range(-int(half), int(half)):
            if (x + (y // 5 % 2) * 4) % 8 != 0:
                s.dot(x, y, "brown", SHADOW)
    s.part(
        s.poly([(-half - 3, height - 1), (half + 3, height - 1), (half + 3, height + 4), (-half - 3, height + 4)], 0),
        "brown",
        radius=3,
    )
    return s.frame()


def lantern(ramp="butter"):
    s = Sprite(30, 40, 2)
    s.part(s.oval(0, 13, 10, 11), ramp, radius=9)
    for x in (-5, 0, 5):
        s.paint(s.tube([(x, 3), (x * 1.3, 13), (x, 23)], [0.5]), ramp, SHADOW)
    for y in (2, 24):
        s.part(s.poly([(-5, y - 1), (5, y - 1), (5, y + 2), (-5, y + 2)], 0), "brown", tone=BASE)
    return s.frame()


def moon_rock(width=40):
    s = Sprite(width + 8, 30, 2)
    half = width / 2
    s.part(
        s.poly(
            [
                (-half, 0),
                (half, 0),
                (half - 3, 9),
                (half * 0.4, 17),
                (-half * 0.2, 14),
                (-half * 0.7, 20),
                (-half + 2, 9),
            ]
        ),
        "steel",
        radius=9,
    )
    for x, y in ((-6, 6), (7, 8)):
        s.paint(s.oval(x, y, 2.6, 1.8), "steel", SHADOW)
    return s.frame()


def asteroid(width=96, height=30):
    s = Sprite(width + 8, height + 8, height + 2)
    half = width / 2
    s.part(
        s.poly(
            [
                (-half, -4),
                (-half * 0.8, 1),
                (half * 0.8, 1),
                (half, -5),
                (half * 0.6, -height * 0.7),
                (half * 0.1, -height),
                (-half * 0.5, -height * 0.75),
            ]
        ),
        "lavender",
        radius=13,
    )
    for x, y, r in ((-24, -10, 4), (10, -14, 5), (30, -8, 3)):
        s.paint(s.oval(x, y, r, r * 0.7), "lavender", SHADOW)
    return s.frame()
