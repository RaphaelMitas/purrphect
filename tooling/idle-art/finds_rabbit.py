import numpy as np

from canvas import BASE, LIT, OUTLINE, SHADOW, SHINE, bezier
from finds_kit import beat, block, dots, ellipse, rect, stamp, stroke, tag, turned
from little import little_rabbit, sleeping_mimi


def craters(s, within, *spots):
    for x, y, r in spots:
        s.paint(ellipse(s, x, y, r, r * 0.86) & within, "butter", SHADOW)
        s.paint(ellipse(s, x, y, r, r * 0.86) & ~ellipse(s, x + 0.9, y - 0.9, r, r * 0.86) & within, "butter", OUTLINE)


def moon_pebble(s):
    s.part(s.poly([(-13, 1), (12, 1), (17, 7), (13, 17), (4, 21), (-7, 19), (-16, 11)]), "steel", radius=10)
    for x, y, r in ((-5, 13, 3.6), (7, 9, 2.6), (-8, 5, 1.8), (5, 16, 1.6)):
        s.paint(ellipse(s, x, y, r, r * 0.8), "steel", SHADOW)
        s.paint(ellipse(s, x, y, r, r * 0.8) & ~ellipse(s, x + 0.8, y - 0.9, r, r * 0.8), "steel", OUTLINE)
    for x, y in ((-15, 24), (14, 26), (2, 31)):
        dots(s, "butter", BASE, (x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1))
        s.dot(x, y, "butter", SHINE)


def rice_cake(s):
    block(s, -15, 1, 14, 5, "card")
    s.part(rect(s, -11, 5, 10, 8), "card", tone=SHADOW, line="full")
    s.part(ellipse(s, 0, 14, 14.4, 6.4), "cream", radius=7, line="full")
    s.part(ellipse(s, 0, 23, 10.4, 5.6), "cream", radius=6, line="full")
    s.part(ellipse(s, 0, 31, 5.4, 4.8), "orange", radius=5, line="full")
    s.part(s.poly([(0, 35), (5, 40), (9, 38), (5, 35)], 1), "mint", radius=2)
    dots(s, "plum", OUTLINE, (-4, 22), (3, 22))
    dots(s, "pink", LIT, (-6, 20), (-5, 20), (5, 20), (6, 20))


def carrot(s):
    at = lambda points: turned(points, -36, -4, 14)
    for tip in ((-7, 32), (0, 35), (7, 31)):
        s.part(s.tube(at([(0, 12), tip]), [1.2, 2.8, 1.4]), "mint", radius=3, line="full")
    body = s.poly(at([(-7, 11), (-3, 15), (3, 15), (7, 11), (5, -2), (1, -15), (-1, -15), (-5, -2)]), 1)
    s.part(body & ~ellipse(s, 5, 8, 4, 4), "orange", radius=7, line="full")
    for y, side in ((8, -1), (3, 1), (-3, -1), (-8, 1)):
        stroke(s, at([(side * 6, y), (side * 1, y)]), "orange", SHADOW, 0.5, body)


def small_flag(s):
    s.part(ellipse(s, 0, 3, 14, 4) & (s.y >= 1), "steel", radius=4)
    dots(s, "steel", SHADOW, (-6, 3), (5, 4), (8, 2))
    s.part(s.tube([(-8, 4), (-8, 37)], [0.8]), "steel", tone=LIT)
    s.part(ellipse(s, -8, 38, 1.8, 1.8), "butter", tone=BASE)
    cloth = [(-6, 36), (2, 34), (9, 37), (18, 34), (18, 19), (9, 22), (2, 19), (-6, 21)]
    s.part(s.poly(cloth, 1), "lavender", radius=7, line="full")
    stamp(s, "#...#\n#...#\n##.##\n#####\n#.#.#\n#####\n.###.", 3, 31, "cream", SHINE)


def astronauts_glove(s):
    s.part(s.poly([(-9, 10), (9, 10), (10, 24), (6, 28), (-7, 28), (-10, 22)]), "cream", radius=7)
    for x, top in ((-6, 36), (0, 40), (6, 37)):
        s.part(s.tube([(x, 24), (x, top)], [2.7]), "cream", radius=4, line="full")
        s.paint(ellipse(s, x, top + 1, 3, 2.4), "sky")
    s.part(s.tube([(9, 16), (16, 22), (17, 27)], [2.7]), "cream", radius=4, line="full")
    s.paint(ellipse(s, 17, 28, 3.4, 2.8), "sky")
    s.part(rect(s, -10, 6, 9, 10), "sky", radius=3, line="full")
    s.part(rect(s, -12, 1, 11, 5), "steel", radius=3, line="full")
    s.part(ellipse(s, -1, 18, 4.4, 4), "pink", tone=BASE, line="soft")
    stamp(s, "#...#\n##.##\n#####\n.###.", -3, 19, "cream", SHINE)


def small_crater(s):
    s.part(ellipse(s, 0, 9, 21, 8.4), "steel", radius=7)
    s.part(ellipse(s, 0, 12, 15, 5), "steel", tone=LIT, line="soft")
    s.part(ellipse(s, 0, 11, 12.4, 3.8), "plum", tone=OUTLINE, line="none")
    s.paint(ellipse(s, 0, 9.4, 11, 2.4), "plum", SHADOW)
    s.part(s.tube(bezier([(-15, 13), (-10, 42), (10, 42), (15, 13)]), [0.9]), "pink", radius=2, line="full")
    s.part(rect(s, -3, 33, 3, 36), "pink", tone=LIT, line="full")
    dots(s, "steel", SHADOW, (-16, 7), (-8, 3), (13, 5), (4, 2))


def satellite(s):
    at = lambda points: turned(points, 24, 0, 23)
    s.part(s.tube(at([(-22, 0), (22, 0)]), [0.8]), "steel", tone=LIT)
    for side in (-1, 1):
        panel = s.poly(at([(side * 9, -7), (side * 23, -7), (side * 23, 7), (side * 9, 7)]), 0)
        s.part(panel, "sky", tone=BASE, line="full")
        for x in (13.6, 18.4):
            stroke(s, at([(side * x, -7), (side * x, 7)]), "sky", OUTLINE, 0.7, panel)
        stroke(s, at([(side * 9, 0), (side * 23, 0)]), "sky", OUTLINE, 0.7, panel)
        stroke(s, at([(side * 10, 5), (side * 12, 5)]), "sky", SHINE, 0.5, panel)
    s.part(s.poly(at([(-6, -8), (6, -8), (6, 8), (-6, 8)]), 0), "butter", radius=5, line="full")
    s.part(s.tube(at([(0, 8), (0, 14)]), [0.9]), "steel", tone=BASE)
    s.part(s.poly(at([(-9, 20), (9, 20), (5, 14), (-5, 14)]), 1), "cream", radius=4, line="full")
    s.part(s.tube(at([(0, 19), (0, 25)]), [0.6]), "steel", tone=BASE)
    s.part(ellipse(s, *at([(0, 26)])[0], 1.8, 1.8), "pink", tone=BASE)
    ((x, y),) = at([(0, 0)])
    stamp(s, "#...#\n##.##\n#.#.#\n#####\n.###.", round(x) - 2, round(y) + 2, "butter", OUTLINE)
    s.part(s.tube(at([(0, -8), (0, -21)]), [0.8]), "steel", tone=BASE)


def full_moon(s, x, y, r):
    disc = s.part(ellipse(s, x, y, r, r), "butter", radius=r * 0.9, line="full")
    craters(
        s,
        disc,
        (x - r * 0.4, y + r * 0.35, r * 0.22),
        (x + r * 0.4, y - r * 0.1, r * 0.28),
        (x - r * 0.25, y - r * 0.5, r * 0.18),
    )
    return disc


def moon_in_its_crate(s):
    s.part(rect(s, -22, 14, 21, 20), "brown", tone=OUTLINE, line="full")
    full_moon(s, 0, 27, 17)
    for x in range(-19, 21, 5):
        s.part(s.poly([(x - 3, 16), (x + 3, 16), (x + (x % 3 - 1) * 3, 23)], 0), "butter", tone=SHADOW)
    block(s, -23, 1, 22, 16, "card")
    for y in (6, 11):
        s.paint(rect(s, -23, y, 22, y), "card", OUTLINE)
    for x in (-19, 18):
        dots(s, "card", OUTLINE, (x, 3), (x, 8), (x, 13))
    s.part(rect(s, -6, 4, 5, 12), "cream", tone=BASE, line="full")
    stamp(s, ".###\n##..\n#...\n##..\n.###", -2, 10, "pink", SHADOW)
    if s.beat % 2:
        for x, y in ((-10, 47), (-22, 38), (6, 49)):
            dots(s, "butter", SHINE, (x, y), (x + 2, y), (x - 2, y), (x, y + 2), (x, y - 2))
    tag(s, 14, 36 + beat(s, 0, 2, 0, 2), "!")
    s.part(s.tube([(12, 38), (14, 36)], [0.4]), "pink", tone=BASE, line="none")


def moon_being_painted(s):
    disc = full_moon(s, 5, 26, 19)
    s.paint(disc & (s.y > 34 + np.round(np.sin(s.x * 0.9))), "lavender")
    for x, low in ((-3, 30), (6, 28), (13, 31)):
        s.paint(rect(s, x, low, x + 1, 36) & disc, "lavender")
    block(s, -1, 1, 11, 7, "brown")
    little_rabbit(s, -24, 1)
    up = beat(s, 0, 3, 6, 3)
    s.part(s.tube([(-15, 8), (-7, 27 + up)], [0.7]), "card", tone=LIT)
    s.part(s.poly([(-10, 27 + up), (-5, 26 + up), (-3, 32 + up), (-8, 33 + up)], 0), "lavender", radius=3)
    s.part(rect(s, -13, 1, -7, 5), "lavender", tone=BASE, line="full")


def moon_as_a_lamp(s):
    s.part(rect(s, -4, 45, 3, 50), "steel", tone=BASE, line="full")
    for y in (46, 48):
        s.paint(rect(s, -4, y, 3, y), "steel", SHADOW)
    s.part(s.tube([(0, 50), (0, 57)], [0.6]), "plum", tone=BASE)
    full_moon(s, 0, 28, 17)
    for i in range(12):
        a = np.pi * i / 6
        x0, y0 = 20.4 * np.cos(a), 28 + 20.4 * np.sin(a)
        x1, y1 = (
            (23.4 + (i + s.beat) % 2 * (1.6 + 2 * (s.beat > 0))) * np.cos(a),
            28 + (23.4 + (i + s.beat) % 2 * (1.6 + 2 * (s.beat > 0))) * np.sin(a),
        )
        for t in np.linspace(0, 1, 4):
            s.dot(round(x0 + (x1 - x0) * t), round(y0 + (y1 - y0) * t), "butter", LIT)
    s.part(s.tube([(12, 16), (12, 8)], [0.4]), "cream", tone=BASE, line="none")
    s.part(ellipse(s, 12, 7, 1.8, 1.8), "pink", tone=BASE)
    little_rabbit(s, 13, 1, left=True)


def moon_occupied(s):
    crescent = ellipse(s, 0, 27, 23, 23) & ~ellipse(s, 3, 36, 19, 18)
    s.part(crescent, "butter", radius=9)
    craters(s, crescent, (-15, 17, 2.6), (-2, 9, 3), (12, 12, 2.2), (-19, 28, 1.8))
    sleeping_mimi(s, 2, 18)
    rise = beat(s, 0, 2, 4, 2)
    stamp(s, "###\n.#.\n###", 5, 39 + rise, "lavender", BASE)
    stamp(s, "####\n..#.\n.#..\n####", 10, 45 + rise, "lavender", BASE)


RABBIT = {
    "moonPebble": moon_pebble,
    "riceCake": rice_cake,
    "carrot": carrot,
    "smallFlag": small_flag,
    "astronautsGlove": astronauts_glove,
    "smallCrater": small_crater,
    "satellite": satellite,
    "spareMoon": (moon_in_its_crate, moon_being_painted, moon_as_a_lamp, moon_occupied),
}
