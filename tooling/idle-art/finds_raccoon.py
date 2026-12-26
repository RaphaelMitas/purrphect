import numpy as np

from canvas import BASE, LIT, OUTLINE, SHADOW, SHINE, bezier, spikes
from finds_kit import beat, block, dots, ellipse, rect, stamp, stroke
from little import little_mouse, sleeping_mimi

FISH = """
..####..#
.######.#
##.######
.######.#
..####..#"""


def tin_can(s):
    lid = s.poly([(9, 26), (15, 40), (7, 43), (-2, 33), (-2, 28)])
    s.part(lid, "steel", radius=5)
    stroke(s, [(2, 32), (7, 39), (12, 38), (9, 31), (3, 31)], "steel", SHADOW, 0.5, lid)
    s.part(rect(s, -12, 4, 11, 24) | ellipse(s, 0, 4, 12, 3.4), "steel", radius=8)
    s.part(ellipse(s, 0, 25, 12, 3.6), "steel", tone=LIT, line="full")
    s.part(ellipse(s, 0, 25, 9.4, 2.2), "plum", tone=OUTLINE, line="none")
    s.part(rect(s, -12, 7, 11, 19), "pink", radius=8, line="soft")
    stamp(s, FISH, -5, 15, "cream", SHINE)
    s.paint(rect(s, -12, 21, 11, 21), "steel", SHADOW)
    dots(s, "steel", LIT, (-14, 27), (-16, 30))


def left_shoe(s):
    body = [(-19, 3), (15, 3), (20, 8), (18, 13), (8, 16), (2, 25), (-4, 27), (-7, 22), (-13, 22), (-19, 26), (-20, 14)]
    shoe = s.part(s.poly(body), "pink", radius=8)
    s.part(s.poly([(9, 5), (20, 5), (21, 9), (17, 13), (9, 14)], 1) & shoe, "cream", radius=4, line="soft")
    s.part(rect(s, -20, 1, 18, 4), "cream", tone=BASE, line="full")
    for x in range(-17, 18, 4):
        s.dot(x, 2, "cream", OUTLINE)
    s.part(s.poly([(12, 5), (22, 7), (23, 10), (13, 7)], 0), "plum", tone=OUTLINE, line="none")
    for x, y in ((6, 17), (3, 20), (0, 23)):
        s.part(s.tube([(x - 6, y - 2), (x, y)], [0.6]), "cream", tone=LIT, line="soft")
    for tip in ((-7, 34), (9, 33)):
        s.part(s.tube(bezier([(1, 25), (tip[0], tip[1] - 6), tip, (1, 26)]), [0.7]), "cream", tone=LIT)
    s.part(ellipse(s, -11, 14, 3.4, 3.4), "butter", tone=BASE, line="soft")


def bottle_cap(s):
    s.part(s.poly(spikes(0, 15, 13, 13, 16, 2.4), 0), "mint", radius=4)
    s.part(ellipse(s, 0, 15, 10.6, 10.6), "mint", radius=5, line="soft")
    s.part(ellipse(s, 0, 15, 7.4, 7.4), "cream", tone=BASE, line="soft")
    stamp(s, "#.....#\n##...##\n#######\n#.###.#\n#######\n.#####.", -3, 18, "toast", BASE)
    dots(s, "mint", SHINE, (-9, 21), (-8, 22), (-7, 23))


def half_a_pizza(s):
    crust = ellipse(s, 0, 6, 21, 21) & (s.y >= 6)
    s.part(crust, "toast", radius=5)
    cheese = s.part(ellipse(s, 0, 6, 17, 17) & (s.y >= 6), "butter", tone=BASE, line="soft")
    s.paint(ellipse(s, -4, 12, 10, 8) & cheese, "butter", LIT)
    for x, y in ((-10, 11), (0, 17), (9, 11), (1, 8)):
        s.part(ellipse(s, x, y, 2.8, 2.6) & cheese, "pink", radius=3, line="soft")
    for x, y in ((-5, 15), (6, 17), (-5, 8), (13, 8)):
        dots(s, "mint", SHADOW, (x, y), (x + 1, y))
    for x in (-13, -6, 4, 11):
        long = 3 + x % 4
        s.part(rect(s, x, 5 - long, x + 1, 5), "butter", tone=LIT, line="full")


def garden_gnome(s):
    s.part(s.poly([(-11, 1), (11, 1), (12, 10), (7, 20), (-7, 20), (-12, 10)]), "sky", radius=8)
    for x in (-6, 5):
        s.part(ellipse(s, x, 2, 5, 2.4), "brown", radius=3, line="full")
    s.part(rect(s, -11, 7, 10, 9), "brown", tone=BASE, line="soft")
    s.part(rect(s, -2, 7, 1, 9), "butter", tone=BASE, line="soft")
    s.part(ellipse(s, 0, 24, 7.4, 6), "skin", radius=6)
    s.part(
        s.poly([(-8, 23), (0, 20), (8, 23), (8, 16), (3, 9), (0, 7), (-3, 9), (-8, 16)]), "cream", radius=6, line="full"
    )
    s.part(ellipse(s, 0, 23, 2.4, 2), "pink", tone=LIT, line="soft")
    dots(s, "plum", OUTLINE, (-4, 25), (-3, 25), (3, 25), (4, 25))
    s.part(
        s.poly([(-10, 27), (10, 27), (7, 35), (5, 45), (8, 49), (8, 49), (1, 48), (-5, 38)]),
        "pink",
        radius=7,
        line="full",
    )


def toaster(s):
    for x, up in ((-8, 0), (4, 3)):
        toast = s.poly(
            [
                (x - 5, 18),
                (x + 5, 18),
                (x + 5, 31 + up),
                (x + 6, 34 + up),
                (x + 3, 36 + up),
                (x - 3, 36 + up),
                (x - 6, 34 + up),
                (x - 5, 31 + up),
            ],
            1,
        )
        s.part(toast, "toast", radius=3)
        s.paint(rect(s, x - 3, 18, x + 2, 32 + up), "butter", LIT)
        dots(s, "toast", OUTLINE, (x - 2, 29 + up), (x + 1, 29 + up), (x - 2, 27 + up), (x + 1, 27 + up))
        dots(s, "toast", OUTLINE, (x - 1, 25 + up), (x, 25 + up))
    s.part(s.poly([(-19, 3), (17, 3), (17, 18), (14, 23), (-16, 23), (-19, 18)], 1), "steel", radius=9)
    s.part(rect(s, -16, 21, 13, 22), "plum", tone=OUTLINE, line="soft")
    block(s, -20, 1, 18, 3, "plum")
    s.part(rect(s, 19, 12, 21, 14), "pink", tone=BASE)
    s.paint(s.poly([(-15, 7), (-9, 7), (-3, 19), (-9, 19)], 0), "steel", SHINE)
    s.part(ellipse(s, 9, 9, 2.4, 2.4), "pink", tone=BASE, line="soft")


def shopping_trolley(s):
    basket = s.poly([(-13, 15), (14, 15), (20, 34), (-18, 34)], 0)
    inside = basket.copy()
    s.part(s.tube([(-7, 33), (-9, 40)], [3]), "toast", radius=3)
    s.part(ellipse(s, 2, 35, 5, 5), "pink", radius=4)
    s.part(s.poly([(7, 32), (15, 32), (16, 42), (9, 43)], 0), "mint", radius=3)
    s.part(basket, "steel", tone=LIT, line="full")
    s.paint(inside, "plum", SHADOW)
    for x in range(-16, 21, 5):
        stroke(s, [(x * 0.72, 15), (x, 34)], "steel", LIT, 0.5, inside)
    for y in (20, 25, 30):
        s.paint(rect(s, -30, y, 30, y) & inside, "steel", LIT)
    s.part(s.tube([(-19, 34), (21, 34)], [0.9]), "steel", tone=LIT, line="full")
    s.part(s.tube([(-19, 34), (-24, 38)], [1.4]), "pink", radius=2)
    s.part(s.tube([(-13, 15), (-15, 7), (17, 7)], [0.8]), "steel", tone=BASE)
    for x in (-12, 14):
        s.part(ellipse(s, x, 3.4, 3, 3), "plum", radius=3)
        s.dot(round(x), 3, "steel", SHINE)


def safe_body(s):
    for x in (-15, 12):
        block(s, x - 3, 1, x + 3, 3, "plum")
    block(s, -21, 4, 20, 41, "steel")


def dial(s, x, y, size=5.4):
    s.part(ellipse(s, x, y, size, size), "butter", radius=4, line="full")
    s.part(ellipse(s, x, y, size * 0.45, size * 0.45), "butter", tone=SHADOW, line="none")
    for i in range(8 if size * s.scale > 5 else 0):
        a = np.pi * i / 4
        s.dot(round(x + (size - 1) * np.cos(a)), round(y + (size - 1) * np.sin(a)), "butter", OUTLINE)


def shut_door(s):
    block(s, -17, 8, 16, 37, "steel", cast=1)
    for y in (12, 32):
        s.part(rect(s, -20, y - 2, -17, y + 2), "butter", tone=BASE, line="full")
    dial(s, 1, 27)
    s.part(s.tube([(9, 14), (9 + beat(s, 0, 4, 0, 4), 21)], [1.4]), "butter", radius=2)
    for x in (-13, 12):
        for y in (11, 34):
            s.dot(x, y, "steel", OUTLINE)


def safe_shut(s):
    safe_body(s)
    shut_door(s)


def safe_listened_to(s):
    safe_body(s)
    shut_door(s)
    block(s, 11, 1, 24, 9, "card")
    little_mouse(s, 7, 10 + beat(s, 0, 0, 2, 0), left=True)
    s.part(s.tube(bezier([(9, 15), (2, 13), (4, 19)]), [0.5]), "pink", tone=BASE, line="none")
    s.part(ellipse(s, 3, 19, 1.6, 1.6), "steel", tone=SHINE, line="full")


def opened(s):
    safe_body(s)
    s.part(rect(s, -17, 8, 16, 37), "plum", tone=OUTLINE, line="full")
    s.paint(rect(s, -17, 8, 16, 10), "plum", SHADOW)
    s.part(s.poly([(-18, 7), (-25, 3), (-25, 42), (-18, 38)], 0), "steel", tone=SHADOW, line="full")
    s.part(rect(s, -25, 20, -23, 25), "butter", tone=BASE, line="full")


def safe_with_a_safe(s):
    opened(s)
    for x in (-7, 7):
        s.part(rect(s, x - 1, 11, x + 1, 12), "plum", tone=BASE, line="full")
    block(s, -10, 13, 10, 31, "steel")
    block(s, -7, 16, 7, 28, "steel", line="soft")
    dial(s, 0, 23, 3.6)
    s.part(rect(s, 4 + beat(s, 0, 2, 0, 2), 17, 5 + beat(s, 0, 2, 0, 2), 20), "butter", tone=BASE, line="soft")


def safe_slept_in(s):
    opened(s)
    s.part(ellipse(s, 0, 12, 15.4, 3.4) & (s.x > -17) & (s.x < 16), "pink", radius=3)
    sleeping_mimi(s, 0, 13)
    for x, y, art in ((-12, 33, "###\n.#.\n###"), (-7, 36, "####\n..#.\n.#..\n####")):
        stamp(s, art, x + beat(s, 0, 0, 2, 2), y + beat(s, 0, 1, 2, 1) * 2, "lavender", LIT)


RACCOON = {
    "tinCan": tin_can,
    "leftShoe": left_shoe,
    "bottleCap": bottle_cap,
    "halfAPizza": half_a_pizza,
    "gardenGnome": garden_gnome,
    "toaster": toaster,
    "shoppingTrolley": shopping_trolley,
    "safe": (safe_shut, safe_listened_to, safe_with_a_safe, safe_slept_in),
}
