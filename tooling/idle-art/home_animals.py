from canvas import BASE, LIT, OUTLINE, SHADOW, SHINE, Sprite, bezier
from finds_kit import dots, ellipse, rect, stamp

STEP = 340


def mouse(step):
    s = Sprite(34, 24, 2)
    high = step in (1, 2)
    s.part(rect(s, -12, 1, 11, 6), "mint", tone=BASE, line="full")
    s.tone[rect(s, -12, 1, 11, 2)] = SHADOW
    s.part(rect(s, -11, 5, 10, 8), "cream", tone=BASE, line="full")
    s.part(ellipse(s, -7, 10, 4.6, 4), "steel", radius=4, line="full")
    for x in (-10, -4):
        s.part(ellipse(s, x, 14, 2.4, 2.4), "steel", tone=BASE)
        s.dot(x, 14, "pink", LIT)
    dots(s, "plum", OUTLINE, (-9, 10), (-6, 10))
    s.dot(-8, 8, "pink", BASE)
    s.part(
        s.poly([(-3, 4), (11, 4), (11, 9 + high), (6, 11 + high), (0, 10 + high), (-3, 8)]),
        "pink",
        radius=4,
        line="full",
    )
    for x in (1, 5, 9):
        dots(s, "pink", LIT, (x, 7), (x, 5))
    if step == 2:
        stamp(s, "##\n.#\n##", 1, 17, "cream", BASE)
    if step == 3:
        stamp(s, "###\n.#.\n###", 5, 20, "cream", BASE)
    return s.frame()


def pigeon(step):
    s = Sprite(34, 26, 2)
    nod = (0, 0, -1, -1)[step]
    s.part(s.poly([(-12, 7), (-12, 9), (-4, 13), (4, 13), (7, 9), (5, 4), (-5, 4)]), "steel", radius=5)
    s.part(s.poly([(-10, 7), (-3, 11), (2, 9), (0, 6), (-5, 6)]), "steel", line="soft", tone=LIT)
    s.dot(-5, 8, "steel", OUTLINE)
    s.dot(-2, 9, "steel", OUTLINE)
    s.part(s.poly([(2, 9), (8, 9), (9, 13), (8, 17 + nod), (4, 18 + nod), (2, 15)]), "sky", radius=4)
    s.paint(rect(s, 1, 9, 9, 10), "mint", BASE)
    if step == 1:
        dots(s, "plum", OUTLINE, (6, 15), (7, 15))
    else:
        s.dot(6, 15 + nod, "butter", LIT)
        s.dot(7, 15 + nod, "plum", OUTLINE)
    dots(s, "butter", BASE, (10, 14 + nod), (11, 14 + nod))
    for x, y in ((-6, 2), (0, 1), (6, 2), (-3, 4), (4, 4)):
        s.part(s.tube([(x - 6, y - 1), (x + 5, y + 1)], [0.8]), "card", tone=BASE)
    return s.frame()


def raccoon(step):
    s = Sprite(36, 32, 2)
    bite = step % 2
    tail = bezier([(4, 4), (13, 0), (13, 9), (10, 14)])
    mask = s.part(s.tube(tail, [1.6, 2.8, 2.8, 1.6]), "steel", radius=3)
    s.paint(s.bands(tail, (0.35, 0.6, 0.85), 5) & mask, "plum", SHADOW)
    s.part(s.poly([(-6, 0), (6, 0), (7, 6), (5, 12), (-5, 12), (-7, 6)]), "steel", radius=6)
    s.paint(ellipse(s, 0, 5, 3.6, 4.6), "cream", BASE)
    s.part(ellipse(s, -4, 1, 2.6, 1.6) | ellipse(s, 4, 1, 2.6, 1.6), "plum", tone=BASE, line="full")
    skull = [
        (-6, 11),
        (6, 11),
        (8, 15),
        (7, 19),
        (7, 24),
        (6, 24),
        (3, 20),
        (-3, 20),
        (-6, 24),
        (-7, 24),
        (-7, 19),
        (-8, 15),
    ]
    head = s.part(s.poly(skull, 1), "steel", radius=6, line="full")
    s.paint(ellipse(s, 0, 13, 4, 2) & head, "cream", BASE)
    s.paint((ellipse(s, -4, 16, 3, 1.8) | ellipse(s, 4, 16, 3, 1.8)) & head, "plum", SHADOW)
    for x in (-4, 3):
        dots(s, "cream", SHINE, (x, 16), (x + 1, 16))
        s.dot(x + (step > 1), 16, "plum", OUTLINE)
    s.dot(0, 14, "plum", OUTLINE)
    slice_y = 9 + bite
    s.part(s.poly([(-4, slice_y + 2), (4, slice_y + 2), (0, slice_y - 6)], 0), "butter", tone=BASE, line="full")
    s.part(rect(s, -4, slice_y + 2, 4, slice_y + 3), "toast", tone=BASE, line="full")
    dots(s, "pink", BASE, (-1, slice_y), (1, slice_y - 1), (0, slice_y - 3))
    for side in (-1, 1):
        s.part(s.tube([(side * 6, 7), (side * 4, slice_y)], [1.2]), "plum", tone=BASE, line="full")
    return s.frame()


def human(step):
    s = Sprite(34, 34, 2)
    sip = step in (2, 3)
    for side in (-1, 1):
        s.part(s.tube([(side * 4, 3), (side * 9, 3), (side * 3, 1)], [2.2]), "sky", radius=3, line="full")
    s.part(s.poly([(-6, 3), (6, 3), (7, 9), (5, 15), (-5, 15), (-7, 9)]), "mint", radius=6, line="full")
    s.part(ellipse(s, 0, 20, 6.4, 6), "skin", radius=6, line="full")
    s.part(s.poly([(-7, 19), (-5, 23), (4, 23), (7, 19), (8, 24), (4, 28), (-4, 28), (-8, 24)]), "brown", radius=5)
    if step == 1:
        dots(s, "plum", OUTLINE, (-3, 19), (-2, 19), (2, 19), (3, 19))
    else:
        dots(s, "plum", OUTLINE, (-3, 20), (-3, 19), (3, 20), (3, 19))
    dots(s, "pink", LIT, (-5, 17), (5, 17))
    s.dot(0, 17, "skin", OUTLINE)
    y = 14 if sip else 8
    s.part(rect(s, -2, y, 2, y + 4), "butter", tone=BASE, line="full")
    s.dot(4, y + 2, "butter", OUTLINE)
    s.dot(-1, y + 3, "butter", SHINE)
    for side in (-1, 1):
        s.part(s.tube([(side * 6, 11), (side * 7, y), (side * 4, y + 2)], [1.4]), "mint", radius=2, line="full")
    return s.frame()


def dog(step):
    s = Sprite(42, 30, 2)
    wag = (0, 2, 0, -2)[step]
    s.part(s.tube(bezier([(9, 8), (14, 10), (13 + wag, 18)]), [1.6, 0.9]), "toast", radius=3, line="full")
    s.part(s.poly([(-9, 5), (11, 5), (12, 9), (8, 12), (-7, 12)]), "toast", radius=5)
    s.paint(ellipse(s, 5, 11, 4, 2), "brown", BASE)
    s.part(
        s.poly([(-13, 8), (-4, 8), (-2, 12), (-3, 18), (-8, 20), (-13, 18), (-15, 12)]),
        "toast",
        radius=5,
        line="full",
        cast=1,
    )
    s.paint(s.poly([(-13, 8), (-4, 8), (-4, 12), (-12, 12)], 0), "cream", BASE)
    for x, out in ((-15, -1), (-2, 1)):
        s.part(s.poly([(x, 18), (x + out * 3, 16), (x + out * 3, 10), (x, 11)]), "brown", radius=3, line="full")
    if step == 2:
        dots(s, "plum", OUTLINE, (-12, 14), (-11, 14), (-7, 14), (-6, 14))
    else:
        dots(s, "plum", OUTLINE, (-11, 15), (-11, 14), (-6, 15), (-6, 14))
    dots(s, "plum", OUTLINE, (-9, 12), (-8, 12), (-9, 11), (-8, 11))
    if step % 2:
        dots(s, "pink", BASE, (-9, 8), (-8, 8), (-8, 7))
    s.part(rect(s, -16, 1, 13, 6), "card", tone=BASE, line="full")
    for x in range(-16, 14):
        s.dot(x, 2 + (x // 2 + 1) % 2 * 2, "card", SHADOW)
        s.dot(x, 6, "card", LIT)
    s.part(rect(s, -5, 2, 2, 5), "cream", tone=BASE, line="soft")
    stamp(s, "#..#\n####\n#..#", -3, 5, "pink", SHADOW)
    return s.frame()


def rabbit(step):
    s = Sprite(42, 40, 2)
    down = step == 2
    lean = (0, -1, 1, 1)[step]
    s.part(s.poly([(5, 1), (15, 1), (16, 9), (4, 9)], 0), "card", radius=5)
    s.part(ellipse(s, 10, 9.4, 5.6, 2), "cream", tone=LIT if not down else BASE, line="full")
    s.part(s.poly([(-10, 0), (0, 0), (1, 6), (-1, 11), (-9, 11), (-11, 6)]), "sky", radius=5)
    s.part(ellipse(s, -8, 1, 3, 1.6) | ellipse(s, -2, 1, 3, 1.6), "cream", tone=LIT, line="full")
    for x in (-8, -3):
        s.part(s.tube([(x + lean, 19), (x + lean * 2 - 1, 28)], [1.7, 1.3]), "cream", radius=3, line="full")
        dots(s, "pink", LIT, (x + lean, 22), (x + lean, 23), (x + lean - 1 + max(lean, 0), 25))
    s.part(ellipse(s, -5 + lean, 15, 6.6, 5.4), "cream", radius=6, line="full")
    dots(s, "plum", OUTLINE, (-5 + lean, 16), (-5 + lean, 15), (-1 + lean, 16), (-1 + lean, 15))
    s.dot(-3 + lean, 14, "pink", BASE)
    dots(s, "pink", LIT, (-7 + lean, 13), (0 + lean, 13))
    hammer = {0: ((-1, 9), (6, 20)), 1: ((-2, 10), (1, 25)), 2: ((0, 8), (9, 12)), 3: ((-1, 9), (8, 16))}[step]
    s.part(s.tube(hammer, [0.8]), "brown", tone=LIT, line="full")
    x, y = hammer[1]
    head = (
        [(x - 2, y - 4), (x + 3, y - 4), (x + 3, y + 4), (x - 2, y + 4)]
        if down or step == 3
        else [(x - 4, y - 1), (x + 4, y + 1), (x + 3, y + 5), (x - 5, y + 3)]
    )
    s.part(s.poly(head, 0), "brown", radius=3, line="full")
    s.part(ellipse(s, *hammer[0], 2, 1.8), "cream", tone=LIT, line="full")
    if down:
        dots(s, "cream", SHINE, (3, 14), (17, 13), (15, 16))
    return s.frame()


AT_HOME = {
    "mouse": (mouse, (900, 700, 700, 700)),
    "pigeon": (pigeon, (1400, 120, 900, 700)),
    "raccoon": (raccoon, (420, 260, 420, 260)),
    "human": (human, (1300, 140, 700, 500)),
    "dog": (dog, (260, 200, 260, 200)),
    "rabbit": (rabbit, (320, 260, 160, 300)),
}
