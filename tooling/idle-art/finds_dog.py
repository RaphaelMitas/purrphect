import numpy as np

from canvas import BASE, LIT, OUTLINE, SHADOW, SHINE, bezier
from finds_kit import beat, block, dots, ellipse, rect, stamp, stroke, turned
from little import little_dog, little_pigeon


def bark(s, mask, ramp="brown"):
    for row, column in zip(*np.nonzero(mask)):
        x, y = column - s.cx, s.ground - row
        if (x * 7 - y * 13 + 21) % 23 == 0:
            s.dot(x, y, ramp, SHADOW)


def leaf(s, x, y, side=1):
    s.part(s.poly([(x, y), (x + side * 3, y + 6), (x + side * 9, y + 7), (x + side * 7, y + 1)], 1), "mint", radius=3)


def stick(s):
    mask = s.tube(bezier([(-20, 5), (-6, 8), (4, 20), (18, 27)]), [2, 2.6, 2.2, 1.8]) | s.tube(
        [(4, 17), (4, 28)], [1.6]
    )
    s.part(mask, "brown", radius=3)
    bark(s, mask)
    s.part(ellipse(s, 4, 29, 1.6, 1.4), "card", tone=LIT, line="full")
    s.part(ellipse(s, -20, 5, 1.8, 2), "card", tone=LIT, line="full")


def tennis_ball(s):
    ball = s.part(ellipse(s, 0, 15, 14, 14), "butter", radius=12)
    for side in (-1, 1):
        stroke(s, bezier([(side * 12, 27), (side * 1, 20), (side * 1, 10), (side * 12, 3)]), "cream", SHINE, 0.9, ball)
    dots(s, "butter", OUTLINE, (-2, 26), (2, 5), (-9, 9), (8, 22), (0, 16))
    s.part(s.poly([(16, 8), (13, 3), (15, 0), (18, 0), (20, 3)], 1), "sky", radius=2)
    s.part(ellipse(s, -17, 3, 1.6, 1.6), "sky", tone=LIT)


def other_stick(s):
    mask = s.tube(bezier([(20, 5), (6, 8), (-4, 20), (-18, 27)]), [2, 2.6, 2.2, 1.8]) | s.tube(
        [(-4, 17), (-4, 28)], [1.6]
    )
    s.part(mask, "brown", radius=3)
    bark(s, mask)
    s.part(ellipse(s, 20, 5, 1.8, 2), "card", tone=LIT, line="full")
    leaf(s, -4, 28)


def lead(s):
    for turn, tone in ((0, SHADOW), (3, BASE), (6, LIT)):
        ring = ellipse(s, -2, 9 + turn, 16 - turn * 0.6, 7) & ~ellipse(s, -2, 10 + turn, 12 - turn * 0.6, 4.4)
        s.part(ring, "pink", tone=tone, line="full")
    loop = bezier([(-10, 18), (-18, 34), (-2, 42), (2, 24)])
    s.part(s.tube(loop, [1.5]), "pink", radius=3, line="full")
    s.part(s.tube([(12, 12), (17, 17)], [1.5]), "pink", radius=3, line="full")
    s.part(ellipse(s, 18, 20, 3.4, 3.4) & ~ellipse(s, 18, 20, 1.6, 1.6), "butter", tone=BASE)
    s.part(s.poly([(17, 23), (20, 23), (22, 30), (18, 33), (15, 30)]), "butter", radius=2, line="full")


def bone(s):
    at = lambda x, y: turned([(x, y)], 34, 0, 16)[0]
    mask = s.tube([at(-14, 0), at(14, 0)], [3.6])
    for x, y in ((-16, 4.4), (-16, -4.4), (16, 4.4), (16, -4.4)):
        cx, cy = at(x, y)
        mask |= s.oval(cx, cy, 5.2, 5.2)
    s.part(mask, "cream", radius=7)
    for x in (-4, 0, 4):
        stroke(s, [at(x, 3), at(x + 1, 0)], "cream", SHADOW, 0.5)


def postmans_hat(s):
    crown = [(-15, 10), (15, 10), (20, 22), (14, 29), (0, 32), (-14, 29), (-20, 22)]
    s.part(s.poly(crown), "sky", radius=9)
    s.part(rect(s, -15, 8, 14, 13), "sky", tone=SHADOW, line="full")
    brim = s.poly([(-16, 9), (16, 9), (18, 3), (8, 0), (-8, 0), (-18, 3)]) & ~ellipse(s, 13, 0, 4.6, 4)
    s.part(brim, "plum", radius=5, line="full")
    s.part(rect(s, -13, 9, 12, 10), "butter", tone=BASE, line="none")
    s.part(ellipse(s, 0, 20, 5.4, 5), "butter", radius=4)
    stamp(s, "######\n##..##\n#.##.#\n######", -3, 21, "cream", SHINE)


def kennel(s):
    walls = s.poly([(-16, 1), (16, 1), (16, 24), (0, 40), (-16, 24)], 0)
    s.part(walls, "card", tone=BASE)
    for y in (6, 11, 16, 21, 26, 31):
        s.paint(rect(s, -30, y, 30, y) & walls, "card", SHADOW)
    s.part(rect(s, -8, 1, 7, 13) | ellipse(s, -0.5, 13, 8, 8), "plum", tone=OUTLINE, line="full")
    for side in (-1, 1):
        roof = s.poly([(0, 47), (0, 40), (side * 19, 21), (side * 23, 25)], 0)
        s.part(roof, "pink", radius=3, tone=BASE if side < 0 else SHADOW)
    s.part(
        ellipse(s, -5, 28, 2.6, 2.4) | ellipse(s, 4, 28, 2.6, 2.4) | rect(s, -5, 27, 4, 29),
        "cream",
        tone=LIT,
        line="full",
    )
    dots(s, "cream", SHINE, (-4, 11), (3, 11))
    dots(s, "plum", BASE, (-4, 10), (3, 10))
    s.part(ellipse(s, 16, 3, 6, 2.6), "mint", radius=3)
    s.part(ellipse(s, 16, 5, 4.4, 1.6), "brown", tone=BASE, line="none")


def larger_stick(s):
    mask = s.tube(bezier([(-19, 9), (-4, 8), (10, 14), (25, 30)]), [2.4, 3.2, 3.4, 2.6]) | s.tube(
        [(8, 14), (4, 31)], [2.2]
    )
    s.part(mask, "brown", radius=5)
    bark(s, mask)
    s.part(ellipse(s, 4, 32, 2.6, 2.4), "card", tone=LIT, line="full")
    s.dot(4, 32, "card", SHADOW)
    leaf(s, 23, 29, -1)
    little_dog(s, -28, 1)


def much_larger_stick(s):
    trunk = bezier([(-20, 9), (-6, 7), (8, 11), (26, 17)])
    mask = (
        s.tube(trunk, [2.8, 3.8, 3.8, 3.2]) | s.tube([(0, 10), (-8, 34)], [2.4]) | s.tube([(14, 14), (17, 36)], [2.4])
    )
    s.part(mask, "brown", radius=6)
    bark(s, mask)
    for x, y, r in ((-10, 37, 8), (17, 38, 7), (5, 29, 4.4)):
        s.part(ellipse(s, x, y, r + 1, r), "mint", radius=6)
    little_pigeon(s, -1, 34 + beat(s, 0, 2, 0, 0))
    s.part(ellipse(s, 26, 17, 2.6, 3), "card", tone=LIT, line="full")
    little_dog(s, -28, 1)


def entire_tree(s):
    s.part(s.poly([(-6, 6), (6, 6), (5, 22), (8, 32), (-8, 32), (-5, 22)], 1), "brown", radius=7)
    for tip in ((-15, 2), (-6, 1), (5, 1), (15, 3)):
        s.part(s.tube([(tip[0] * 0.3, 8), tip], [2, 0.9]), "brown", radius=3)
    for x, y, r in ((-13, 36, 9), (13, 36, 9), (0, 33, 8), (-6, 47, 9.4), (8, 47, 9), (0, 42, 9)):
        s.part(ellipse(s, x, y, r + 1.4, r), "mint", radius=9)
    for x, y in ((-14, 38), (4, 49), (14, 34), (-3, 37)):
        s.part(ellipse(s, x, y, 2.2, 2.2), "pink", tone=BASE, line="full")
    if s.beat:
        s.part(ellipse(s, beat(s, 0, 12, 15, 12), beat(s, 0, 24, 16, 8), 1.8, 1.8), "pink", tone=LIT, line="none")
    little_pigeon(s, -6, 44, left=True)
    little_dog(s, 9, 3, left=True)


def lamp_post(s):
    block(s, -12, 1, -3, 4, "plum")
    s.part(rect(s, -9, 4, -6, 44), "plum", radius=3, line="full")
    s.part(rect(s, -11, 14, -4, 16), "plum", tone=BASE, line="full")
    s.part(s.tube(bezier([(-8, 44), (-8, 56), (12, 56), (12, 46)]), [1.3]), "plum", radius=3)
    s.part(s.poly([(4, 40), (20, 40), (16, 48), (8, 48)], 0), "plum", radius=4, line="full")
    lit = s.beat % 2 == 0
    s.part(ellipse(s, 12, 39, 6, 3.6) & (s.y < 40), "butter", tone=LIT if lit else SHADOW, line="full")
    glow = s.poly([(4, 34), (20, 34), (25, 2), (-1, 2)], 0)
    if lit:
        s.part(glow, "butter", tone=SHINE, line="none")
    s.material[(s.material == "butter") & (s.tone == OUTLINE) & (s.y < 34)] = ""
    little_dog(s, 5, 1, left=True)


DOG = {
    "stick": stick,
    "tennisBall": tennis_ball,
    "otherStick": other_stick,
    "lead": lead,
    "bone": bone,
    "postmansHat": postmans_hat,
    "kennel": kennel,
    "largerStick": (larger_stick, much_larger_stick, entire_tree, lamp_post),
}
