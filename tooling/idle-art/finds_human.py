import numpy as np

from canvas import BASE, LIT, OUTLINE, SHADOW, SHINE, bezier
from finds_kit import beat, block, dots, ellipse, rect, stamp, stroke, tag, turned
from little import little_mimi, little_mouse, little_pigeon


def sock(s):
    sock_shape = s.poly([(-8, 34), (6, 34), (6, 16), (15, 10), (18, 5), (14, 1), (4, 2), (-6, 9), (-9, 16)])
    s.part(sock_shape, "mint", radius=7)
    for y in (17, 22, 27):
        s.paint(rect(s, -20, y, 20, y + 1) & sock_shape, "cream")
    s.part(rect(s, -9, 31, 6, 35), "pink", radius=3, line="full")
    for x in range(-7, 6, 3):
        dots(s, "pink", SHADOW, (x, 32), (x, 33), (x, 34))
    toe = s.poly([(11, 13), (20, 12), (20, 0), (9, 0)], 0) & sock_shape
    s.paint(toe, "pink")
    s.part(ellipse(s, -5, 11, 3, 2.8), "skin", tone=BASE, line="soft")
    s.part(ellipse(s, 14, 8, 2, 2), "skin", tone=LIT, line="full")


def pen(s):
    at = lambda points: turned(points, -42, 0, 18)
    s.part(s.poly(at([(-3, -14), (3, -14), (3, 20), (-3, 20)]), 0), "sky", radius=4)
    s.part(s.poly(at([(-3, -14), (3, -14), (0.8, -21), (-0.8, -21)]), 0), "butter", radius=3)
    s.part(s.poly(at([(-3, 11), (3, 11), (3, 20), (-3, 20)]), 0), "pink", radius=3)
    s.part(s.tube(at([(4, 18), (4, 8)]), [0.8]), "butter", tone=BASE)
    for along, side in ((14, -2), (17, 1), (19, -2)):
        ((x, y),) = at([(side, along)])
        s.dot(round(x), round(y), "pink", OUTLINE)
        s.dot(round(x) + 1, round(y), "pink", OUTLINE)
    stroke(s, bezier([(-19, 2), (-12, -3), (-9, 6), (-3, 1), (4, 3)]), "sky", OUTLINE)
    s.part(s.tube(bezier([(-16, 1), (-8, 5), (-3, 1), (4, 3), (9, 1)]), [0.4]), "sky", line="none", tone=OUTLINE)


def mug(s):
    ring = ellipse(s, 12, 14, 8, 8) & ~ellipse(s, 12, 14, 4, 4.4)
    s.part(ring, "butter", radius=3)
    s.part(rect(s, -14, 3, 9, 24) | ellipse(s, -2, 3, 12, 2.6), "butter", radius=9)
    s.part(ellipse(s, -2.5, 25, 12, 3.4), "butter", tone=LIT, line="full")
    s.part(ellipse(s, -2.5, 24.6, 9.6, 2.2), "brown", tone=SHADOW, line="none")
    face = "#........#\n##......##\n##########\n##########\n#.##..##.#\n##########\n####..####\n.########."
    stamp(s, face, -8, 18, "toast", SHADOW)
    for x, lean in ((-7, 2), (1, -2)):
        s.part(
            s.tube(bezier([(x, 30), (x + lean * 2, 34), (x - lean * 2, 37), (x + lean, 42)]), [0.7]), "cream", tone=LIT
        )


def remote_control(s):
    at = lambda points: turned(points, -20, 0, 20)
    s.part(
        s.poly(at([(-7, -19), (7, -19), (8, -16), (8, 17), (6, 20), (-6, 20), (-8, 17), (-8, -16)]), 1),
        "plum",
        radius=6,
    )
    dots_at = lambda points, ramp, tone=BASE, size=1.5: [
        s.part(ellipse(s, round(x) + 0.5, round(y) + 0.5, size, size), ramp, tone=tone, line="none")
        for x, y in at(points)
    ]
    dots_at([(0, 15)], "pink", size=2.2)
    dots_at([(-4, 9), (0, 9), (4, 9), (-4, 5), (0, 5), (4, 5)], "cream")
    dots_at([(0, -2)], "mint", size=3.4)
    dots_at([(-4, -10), (4, -10)], "butter")
    dots_at([(-4, -14), (4, -14)], "lavender")


def reading_glasses(s):
    for side in (-1, 1):
        s.part(s.tube(bezier([(side * 18, 14), (side * 23, 24), (side * 14, 30)]), [0.9]), "pink", tone=SHADOW)
    for x in (-10, 10):
        s.part(ellipse(s, x, 11, 9.4, 9), "pink", radius=2)
        s.part(ellipse(s, x, 11, 6.6, 6.2), "sky", tone=LIT, line="soft")
        s.paint(s.poly([(x - 5, 8), (x - 2, 8), (x + 3, 17), (x, 17)], 0) & ellipse(s, x, 11, 6.6, 6.2), "sky", SHINE)
    s.part(s.tube(bezier([(-3, 13), (0, 17), (3, 13)]), [1.1]), "pink", radius=2)
    stamp(s, ".#.#.\n#...#\n.###.\n.###.", 9, 12, "sky", SHADOW)


def house_plant(s):
    leaves = (((-19, 30), (-7, 27)), ((19, 32), (7, 27)), ((-9, 45), (-3, 27)), ((10, 44), (3, 27)))
    for tip, bend in leaves:
        curve = bezier([(0, 13), bend, tip], 20)
        s.part(s.tube(curve, [1, 2, 5.4, 5, 0.8]), "mint", radius=5, line="full")
        stroke(s, curve[5:17], "mint", SHADOW, 0.4)
    for x, y in ((-17, 35), (15, 28), (12, 45), (-14, 26)):
        mask = ellipse(s, x, y, 3.4, 3.4)
        s.material[mask] = ""
    edge = s.filled & (s.tone > OUTLINE)
    empty = ~s.filled
    near = np.roll(empty, 1, 0) | np.roll(empty, -1, 0) | np.roll(empty, 1, 1) | np.roll(empty, -1, 1)
    s.tone[edge & near] = OUTLINE
    s.part(s.poly([(-8, 1), (8, 1), (10, 11), (-10, 11)], 0), "toast", radius=6)
    s.part(rect(s, -12, 11, 11, 14), "toast", radius=3, line="full")
    s.paint(rect(s, -9, 5, 8, 6), "cream", BASE)


def good_chair(s):
    for x, lean in ((-12, -3), (12, 3)):
        s.part(s.poly([(x - 1.6, 9), (x + 1.6, 9), (x + lean + 1, 0), (x + lean - 1, 0)], 0), "card", tone=BASE)
    wings = s.poly([(-14, 12), (14, 12), (17, 26), (18, 40), (13, 48), (0, 50), (-13, 48), (-18, 40), (-17, 26)])
    s.part(wings, "mint", radius=8)
    s.part(s.poly([(-9, 18), (9, 18), (10, 40), (6, 44), (-6, 44), (-10, 40)]), "mint", radius=8, line="full")
    s.part(rect(s, -14, 8, 13, 12), "mint", radius=4, line="full")
    s.part(s.poly([(-11, 13), (11, 13), (12, 16), (10, 20), (-10, 20), (-12, 16)], 1), "cream", radius=5, line="full")
    for side in (-1, 1):
        arm = [(side * 11, 9), (side * 17, 9), (side * 18, 21), (side * 16, 25), (side * 12, 25), (side * 11, 21)]
        s.part(s.poly(arm), "mint", radius=5, line="full", cast=1)
    for x in (13, 15, 17):
        stroke(s, [(x, 23), (x - 1, 12)], "cream", LIT, 0.5)
    s.part(ellipse(s, 18, 12, 2.6, 2.2) | ellipse(s, 16, 9, 2.2, 1.8), "cream", tone=LIT)
    dots(s, "toast", BASE, (-6, 17), (-3, 16), (2, 18), (5, 16), (-1, 15))


def tower(s):
    block(s, -20, 1, 8, 4, "toast")
    for x, low, high in ((-15, 5, 17), (3, 5, 29), (-15, 22, 38)):
        block(s, x - 2, low, x + 2, high, "card")
        for y in range(low + 1, high, 2):
            s.tone[rect(s, x - 1, y, x + 2, y)] = SHADOW
    block(s, -22, 18, -3, 21, "toast")
    block(s, -5, 30, 10, 33, "toast")
    s.part(
        rect(s, -23, 39, -6, 41) | rect(s, -23, 42, -21, 43) | rect(s, -8, 42, -6, 43), "toast", tone=BASE, line="full"
    )
    s.tone[rect(s, -23, 39, -6, 39)] = SHADOW


def toy(s):
    swing = beat(s, 0, 3, 0, -3)
    s.part(s.tube([(8, 29), (8 + swing, 23)], [0.4]), "cream", tone=BASE, line="none")
    s.part(ellipse(s, 8 + swing, 21, 2.2, 2.2), "pink", radius=2)


def tree_for_sale(s):
    tower(s)
    toy(s)
    tag(s, -11, 36, "price")
    s.part(s.tube([(-11, 37), (-14, 41)], [0.4]), "pink", tone=BASE, line="none")
    s.part(s.poly([(-19, 44), (-14, 47), (-9, 44), (-9, 49), (-14, 47), (-19, 49)], 0), "pink", radius=2)


def tree_with_laundry(s):
    tower(s)
    s.part(s.poly([(-8, 43), (-3, 42), (-2, 27), (-9, 27), (-10, 38)], 0), "sky", radius=3)
    shirt = [
        (-3, 33),
        (8, 33),
        (13, 30),
        (11, 25),
        (8, 27),
        (8 + beat(s, 0, 2, 3, 1), 16),
        (-2 + beat(s, 0, 2, 3, 1), 16),
        (-2, 27),
        (-5, 25),
        (-7, 30),
    ]
    s.part(s.poly(shirt, 0), "pink", radius=5, line="full")
    s.part(s.poly([(-22, 21), (-17, 21), (-17, 12), (-12, 8), (-15, 6), (-21, 10)], 1), "mint", radius=3, line="full")
    s.part(ellipse(s, -14, 45, 6, 3.4), "cream", radius=4)


def tree_with_tenants(s):
    tower(s)
    toy(s)
    little_pigeon(s, -21, 43 + beat(s, 0, 2, 0, 0))
    little_mouse(s, -5 + beat(s, 0, 0, 2, 2), 34)
    s.part(rect(s, -14, 22, -8, 24), "brown", tone=BASE)
    for x, y in ((-11, 28), (-14, 26), (-8, 26)):
        s.part(s.tube([(-11, 25), (x, y)], [0.8]), "mint", tone=BASE)
    s.part(rect(s, -8, 7, -1, 14), "butter", tone=LIT, line="full")
    s.dot(-3, 10, "butter", OUTLINE)


def tree_and_its_box(s):
    tower(s)
    toy(s)
    s.part(rect(s, 3, 9, 27, 15), "card", tone=SHADOW)
    little_mimi(s, 3, 11)
    block(s, 2, 1, 27, 11, "card", cast=0)
    s.part(s.poly([(1, 12), (-4, 8), (-6, 10), (0, 14)], 0), "card", tone=LIT)
    stamp(s, "#...#\n##.##\n#####\n#.#.#\n.###.", 12, 8, "card", OUTLINE)


HUMAN = {
    "sock": sock,
    "pen": pen,
    "mug": mug,
    "remoteControl": remote_control,
    "readingGlasses": reading_glasses,
    "housePlant": house_plant,
    "goodChair": good_chair,
    "catTree": (tree_for_sale, tree_with_laundry, tree_with_tenants, tree_and_its_box),
}
