import numpy as np

from canvas import BASE, LIT, OUTLINE, SHADOW, SHINE, bezier, mirror
from finds_kit import beat, block, dots, ellipse, rect, stamp, stroke, tag
from little import little_mouse


def button(s):
    s.part(ellipse(s, 0, 15, 13.4, 13.4), "pink", radius=6)
    s.part(ellipse(s, 0, 15, 9, 9), "pink", line="soft", radius=4)
    for x in (-3, 3):
        for y in (12, 18):
            s.part(ellipse(s, x, y, 1.5, 1.5), "pink", tone=OUTLINE, line="none")
    for x in (-3, 3):
        stroke(s, [(x, 12), (x, 18)], "cream", LIT, 0.6)
    s.part(s.tube(bezier([(4, 12), (14, 12), (12, 2), (21, 6)]), [0.6]), "cream", tone=BASE)


def crumb(s):
    s.part(s.poly(mirror([(0, 1), (13, 1), (17, 6), (13, 11), (0, 12)])), "lavender", radius=7)
    for side in (-1, 1):
        s.part(ellipse(s, side * 17, 3, 2.2, 2.2), "butter", radius=3)
    stroke(s, bezier([(-13, 8), (0, 4), (13, 8)]), "lavender", SHADOW)
    s.part(s.poly([(-4, 11), (4, 10), (5, 14), (2, 18), (-3, 17), (-5, 14)], 1), "toast", radius=4, cast=1)
    dots(s, "toast", SHADOW, (0, 13), (2, 15), (-2, 15))
    for x, y in ((-11, 20), (11, 19), (0, 25)):
        dots(s, "butter", BASE, (x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1))
        s.dot(x, y, "butter", SHINE)


def thimble(s):
    s.part(s.poly([(-11, 3), (11, 3), (8, 20), (5, 26), (-5, 26), (-8, 20)], 1), "steel", radius=11)
    s.part(rect(s, -12, 1, 11, 4), "steel", radius=2, line="full")
    for row, y in enumerate(range(9, 25, 3)):
        reach = (8, 8, 7, 6, 5, 3)[row]
        for x in range(-reach + row % 2 * 2, reach, 4):
            dots(s, "steel", OUTLINE, (x, y))
            dots(s, "steel", SHINE, (x + 1, y - 1))
    for x in range(-10, 11, 4):
        s.dot(x, 2, "butter", BASE)
        s.dot(x + 1, 3, "butter", BASE)


def cork(s):
    s.part(s.poly([(-7, 1), (7, 1), (5, 14), (-5, 14)], 0), "card", radius=7)
    s.part(s.poly([(-6, 14), (6, 14), (10, 18), (9, 25), (4, 28), (-4, 28), (-9, 25), (-10, 18)]), "card", radius=8)
    dots(s, "card", SHADOW, (-3, 5), (-2, 9), (2, 7), (1, 3), (-5, 20), (0, 23), (4, 19), (-1, 18), (5, 24))
    s.part(rect(s, -6, 13, 5, 14), "butter", tone=BASE, line="full")


def tiny_umbrella(s):
    s.part(s.tube([(-7, 1), (1, 25)], [0.8]), "card", tone=LIT)
    canopy = s.part(
        s.poly([(-18, 20), (-12, 29), (-1, 35), (8, 32), (16, 24), (19, 13), (11, 16), (7, 15), (1, 19), (-6, 18)], 0),
        "pink",
        radius=9,
    )
    panels = s.poly([(-12, 18), (-6, 17), (3, 34), (1, 34)], 0) | s.poly([(1, 19), (8, 14), (6, 33), (3, 34)], 0)
    s.paint(panels & canopy, "cream")
    for end in ((-6, 18), (1, 19), (8, 15)):
        stroke(s, [(3, 34), end], "pink", SHADOW, 0.5, canopy)
    s.part(ellipse(s, 3, 36, 1.6, 1.6), "butter", tone=BASE)


def key_to_nothing(s):
    bow = ellipse(s, -9, 25, 8.4, 8.4) & ~ellipse(s, -9, 25, 4, 4)
    shaft = s.tube([(-4, 20), (13, 3)], [1.7])
    bits = s.tube([(8, 8), (13, 13)], [1.5]) | s.tube([(12, 4), (18, 10)], [1.5])
    s.part(bow | shaft | bits, "butter", radius=4)
    tag(s, -14, 11)
    s.part(s.tube([(-14, 11), (-14, 19)], [0.5]), "pink", tone=BASE, line="none")


def dolls_armchair(s):
    for x in (-13, 12):
        s.part(s.poly([(x - 2, 0), (x + 1, 0), (x + 3, 6), (x - 3, 6)], 0), "brown", tone=BASE)
    back = s.poly(mirror([(0, 12), (14, 12), (16, 30), (12, 38), (6, 38), (0, 42)]))
    s.part(back, "pink", radius=11)
    for x, y in ((-7, 32), (0, 34), (7, 32), (-4, 26), (4, 26)):
        s.dot(x, y, "butter", LIT)
        s.dot(x, y - 1, "pink", OUTLINE)
        dots(s, "pink", SHADOW, (x - 1, y + 1), (x + 1, y + 1))
    s.part(rect(s, -13, 5, 12, 11), "pink", radius=4, line="full")
    s.part(s.poly([(-12, 12), (12, 12), (13, 15), (11, 19), (-11, 19), (-13, 15)], 1), "pink", radius=5, line="full")
    for side in (-1, 1):
        s.part(
            s.poly(
                [(side * 11, 5), (side * 17, 5), (side * 19, 18), (side * 17, 23), (side * 12, 23), (side * 11, 18)]
            ),
            "pink",
            radius=6,
            line="full",
            cast=1,
        )
        s.part(ellipse(s, side * 15, 19, 2, 2), "butter", radius=3, line="soft")
    stamp(s, ".#.\n###\n.#.", -1, 9, "butter", BASE)


def wheel(s, gap=None):
    top = ellipse(s, 0, 21, 20, 9)
    side = rect(s, -20, 9, 20, 21) | ellipse(s, 0, 9, 20, 7)
    cut = np.zeros_like(top) if gap is None else gap
    s.part((side | top) & ~cut, "pink", radius=8)
    s.part(top & ~cut, "butter", radius=5, line="soft")
    s.tone[(s.material == "butter") & (s.tone == SHADOW)] = BASE
    return top & ~cut


def holes(s, *spots):
    for x, y, rx, ry in spots:
        s.paint(ellipse(s, x, y, rx, ry), "butter", SHADOW)
        s.paint(
            ellipse(s, x, y + 0.9, rx, ry) & ellipse(s, x, y, rx, ry) & ~ellipse(s, x, y - 0.8, rx, ry),
            "butter",
            OUTLINE,
        )


def cheese_board(s):
    block(s, -23, 0, 23, 2, "brown")


def flag(s, x, y):
    s.part(s.tube([(x, y), (x, y + 13)], [0.5]), "brown", tone=BASE)
    s.part(s.poly([(x + 1, y + 13), (x + 11, y + 10 + beat(s, 0, 2, 0, -2)), (x + 1, y + 6)], 0), "mint", radius=3)


def cut_face(s):
    s.part(s.poly([(0, 21), (0, 4), (15, 9), (15, 15)], 0), "butter", tone=BASE, line="soft")
    s.part(s.poly([(0, 21), (0, 4), (-9, 3), (-9, 14)], 0), "butter", tone=LIT, line="soft")


def whole_cheese(s):
    cheese_board(s)
    wheel(s)
    holes(s, (-9, 23, 3, 1.6), (3, 18, 3.4, 1.8), (10, 23, 2.4, 1.2), (-4, 27, 2, 1))
    s.part(rect(s, -5, 6, 5, 13), "cream", line="full", tone=BASE)
    stamp(s, "#...#\n##.##\n#####\n#.#.#\n.###.", -2, 12, "pink", SHADOW)
    flag(s, 9, 24)


def notched_cheese(s):
    cheese_board(s)
    notch = s.poly([(0, 22), (-9, 12), (-10, 0), (16, 0), (16, 14)], 0)
    wheel(s, notch)
    s.part(s.poly([(0, 22), (-9, 13), (-9, 4), (0, 11)], 0), "butter", tone=BASE, line="soft")
    s.part(s.poly([(1, 22), (16, 15), (16, 6), (1, 11)], 0), "butter", tone=SHADOW, line="soft")
    s.paint(s.poly([(0, 11), (-9, 4), (16, 6)], 0), "brown", SHADOW)
    holes(s, (-10, 23, 3, 1.6), (9, 24, 2.4, 1.2), (-4, 27, 2, 1))
    s.paint(ellipse(s, -5, 12, 1.4, 1.8), "butter", SHADOW)
    s.paint(ellipse(s, 9, 14, 2, 1.6), "butter", OUTLINE)
    little_mouse(s, -2 + beat(s, 0, 2, 2, 0), 3)


def furnished_cheese(s):
    cheese_board(s)
    wheel(s)
    holes(s, (12, 22, 2.4, 1.2), (3, 27, 2, 1))
    s.part(rect(s, -4, 3, 3, 10) | ellipse(s, -0.5, 10, 4, 4), "brown", tone=SHADOW, line="full")
    s.part(rect(s, -4, 3, 0, 10) | (ellipse(s, -0.5, 10, 4, 4) & (s.x <= 0)), "mint", tone=BASE, line="full")
    s.dot(-1, 7, "butter", LIT)
    for x in (-14, 11):
        s.part(ellipse(s, x, 10, 3.2, 3.2), "butter", tone=LIT, line="full")
        for step in range(-3, 4):
            s.dot(x + step, 10, "brown", OUTLINE)
            s.dot(x, 10 + step, "brown", OUTLINE)
    s.part(rect(s, -13, 25, -9, 33), "brown", tone=BASE)
    s.part(rect(s, -14, 33, -8, 35), "brown", tone=LIT, line="full")
    up = beat(s, 0, 2, 4, 6)
    s.part(ellipse(s, -8, 40 + up, 2.4, 2.4) | ellipse(s, -5 + up / 2, 44 + up, 3.2, 3), "cream", radius=3)


def finished_cheese(s):
    cheese_board(s)
    s.part(s.poly([(-20, 4), (-12, 3), (-12, 9), (-18, 12), (-20, 10)], 0), "pink", radius=3)
    s.part(s.poly([(20, 4), (13, 3), (14, 8), (18, 10)], 0), "pink", radius=3)
    s.part(ellipse(s, 0, 13, 12.4 + beat(s, 0, 1.6, 1.6, 0), 10.4), "steel", radius=9)
    s.part(ellipse(s, 1, 11, 7.4 + beat(s, 0, 1.6, 1.6, 0), 7), "cream", line="soft", tone=BASE)
    s.part(ellipse(s, -8, 27, 4.4, 4.4), "steel", radius=4)
    s.part(ellipse(s, 8, 27, 4.4, 4.4), "steel", radius=4)
    s.paint(ellipse(s, -8, 27, 2.6, 2.6) | ellipse(s, 8, 27, 2.6, 2.6), "pink", LIT)
    s.part(ellipse(s, 0, 23, 7.4, 5.6), "steel", radius=6, cast=1, line="full")
    for x in (-4, 3):
        dots(s, "plum", OUTLINE, (x - 1, 24), (x, 23), (x + 1, 23), (x + 2, 24))
    dots(s, "pink", BASE, (0, 21), (1, 21))
    for x in (-13, 12):
        s.part(ellipse(s, x, 13, 2, 3), "pink", tone=LIT)
    for x in (-6, 6):
        s.part(ellipse(s, x, 3, 3.6, 1.8), "pink", tone=LIT, line="full")
    s.part(s.tube(bezier([(11, 5), (22, 2), (22, 12), (18, 16)]), [0.7]), "pink", tone=BASE)
    s.part(rect(s, 15, 6, 17, 8), "butter", tone=LIT, line="full")


MOUSE = {
    "button": button,
    "crumb": crumb,
    "thimble": thimble,
    "cork": cork,
    "tinyUmbrella": tiny_umbrella,
    "keyToNothing": key_to_nothing,
    "dollsArmchair": dolls_armchair,
    "entireCheese": (whole_cheese, notched_cheese, furnished_cheese, finished_cheese),
}
