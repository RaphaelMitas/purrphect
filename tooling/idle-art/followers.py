from canvas import BASE, LIT, OUTLINE, SHADOW, SHINE, Frame, Sprite, bezier
from parcel import small_parcel

BOB = (0, 1, 0, 1)
STRIDE = (2, 0, -2, 0)
HOP = (0, 3, 1, 0)
STEP_MS = 120

FISH = """
.kkkk..kk
kabbbkkbk
kobbbbbsk
ksbbbkksk
.kkkk..kk"""
CRUMB = """
.kk.
kabk
kbsk
.kk."""
TREAT = {
    "k": ("butter", OUTLINE),
    "o": ("butter", OUTLINE),
    "s": ("butter", SHADOW),
    "b": ("butter", BASE),
    "a": ("butter", LIT),
}


def legs(s, xs, step, material, length=2):
    for i, x in enumerate(xs):
        swing = STRIDE[step] // 2 * (1 if i % 2 else -1)
        lift = 1 if step % 2 and i % 2 else 0
        for up in range(length):
            offset = swing if up < length - 1 or length < 3 else swing // 2
            s.dot(x + offset, up + lift, material, SHADOW)
            s.dot(x + 1 + offset, up + lift, material, SHADOW)
        s.dot(x + 2 + swing, lift, material, SHADOW)


def eye(s, x, y):
    s.dot(x, y, "plum", OUTLINE)
    s.dot(x, y + 1, "plum", OUTLINE)
    s.dot(x - 1, y + 1, "cream", SHINE)


def mouse(step, load="treats"):
    s = Sprite(28, 24, 2)
    b = BOB[step]
    legs(s, (-5, 1), step, "pink")
    s.part(s.tube(bezier([(-6, 5), (-12, 2), (-10, 9 + b), (-13, 10)]), [0.7]), "pink", line="none", tone=BASE)
    s.part(
        s.poly([(-7, 2 + b), (5, 2 + b), (10, 4 + b), (10, 5 + b), (5, 9 + b), (-3, 10 + b), (-8, 6 + b)]),
        "steel",
        radius=5,
    )
    s.part(s.oval(2.6, 9.6 + b, 2.6, 2.6), "steel", radius=4)
    s.paint(s.oval(2.8, 9.4 + b, 1.5, 1.5), "pink", LIT)
    eye(s, 5, 6 + b)
    s.dot(9, 5 + b, "pink", BASE)
    s.dot(10, 5 + b, "pink", BASE)
    if load == "treats":
        s.grid(FISH, -8, 14 + b, TREAT)
    if load == "parcel":
        small_parcel(s, -4, 10 + b, 13, 9)
    return s.frame()


def pigeon(step, load="treats"):
    s = Sprite(32, 24, 2)
    b = BOB[step]
    nod = (0, 2, 2, 0)[step]
    legs(s, (-2, 2), step, "pink", 3)
    s.part(
        s.poly(
            [(-12, 7 + b), (-12, 9 + b), (-4, 13 + b), (3, 12 + b), (6, 9 + b), (4, 4 + b), (-1, 3 + b), (-6, 5 + b)]
        ),
        "steel",
        radius=6,
    )
    s.part(s.poly([(-10, 7 + b), (-3, 11 + b), (2, 10 + b), (0, 6 + b), (-5, 6 + b)]), "steel", line="soft", tone=LIT)
    s.paint(s.tube([(-5, 7 + b), (-3, 10 + b)], [0.8]), "steel", OUTLINE)
    s.paint(s.tube([(-2, 6 + b), (0, 9.6 + b)], [0.8]), "steel", OUTLINE)
    s.part(
        s.poly([(1, 9 + b), (6, 9 + b), (7 + nod, 13), (7 + nod, 17), (3 + nod, 18), (1 + nod, 15)]), "sky", radius=4
    )
    s.paint(s.tube([(1, 10 + b), (6, 10 + b)], [1.2]), "mint", BASE)
    s.dot(5 + nod, 16, "butter", LIT)
    s.dot(5 + nod, 15, "plum", OUTLINE)
    s.dot(8 + nod, 14, "steel", SHINE)
    s.dot(8 + nod, 13, "steel", SHADOW)
    if load == "treats":
        s.grid(CRUMB, 8 + nod, 14, TREAT)
    else:
        s.dot(9 + nod, 14, "steel", LIT)
        s.dot(9 + nod, 13, "steel", SHADOW)
    if load == "parcel":
        small_parcel(s, 9 + nod, 2, 11, 8)
    return s.frame()


def raccoon(step, load="treats"):
    s = Sprite(42, 28, 2)
    b = BOB[step]
    curve = bezier([(-6, 6), (-15, 3), (-18, 10 + b), (-14, 17)], 18)
    tail = s.part(s.tube(curve, [2.2, 3.4, 3.8, 3.2, 1.4]), "steel", radius=4)
    s.paint(s.bands(curve, (0.3, 0.55, 0.78, 1), 5) & tail, "plum", SHADOW)
    for i, x in enumerate((-4, 4)):
        swing = STRIDE[step] // 2 * (1 if i else -1)
        s.part(
            s.poly([(x - 1.4 + swing, 0), (x + 2.6 + swing, 0), (x + 1.8, 5), (x - 1.4, 5)], 0), "steel", tone=SHADOW
        )
    s.part(s.poly([(-8, 4 + b), (5, 4 + b), (7, 8 + b), (4, 13 + b), (-5, 13 + b), (-9, 9 + b)]), "steel", radius=6)
    if load == "parcel":
        small_parcel(s, -6, 12 + b, 15, 10)
    if load == "treats":
        s.part(
            s.poly([(-9, 12 + b), (-1, 12 + b), (0, 17 + b), (-3, 21 + b), (-7, 21 + b), (-10, 17 + b)]),
            "brown",
            radius=4,
            cast=1,
        )
        s.part(s.tube([(-7, 21.6 + b), (-3, 21.6 + b)], [0.8]), "butter", tone=BASE)
        s.grid(".b.b\n.bbb\nbbbb\n.bbb", -7, 18 + b, TREAT)
    skull = [
        (1, 8),
        (13, 8),
        (15.4, 11),
        (14.6, 16),
        (15.4, 22),
        (15.4, 22),
        (12.4, 22),
        (10.4, 17.6),
        (5.4, 17.6),
        (3, 22),
        (0, 22),
        (0, 22),
        (0.6, 16),
        (-0.6, 11),
    ]
    head = s.part(s.poly([(x, y + b) for x, y in skull]), "steel", radius=7, cast=1)
    s.paint(s.oval(8.6, 10 + b, 6, 3) & head, "cream", BASE)
    s.paint((s.oval(5, 12.8 + b, 3.4, 2.2) | s.oval(12, 12.8 + b, 2.8, 2.2)) & head, "plum", SHADOW)
    for x in (5, 12):
        for y in (12, 13):
            s.dot(x, y + b, "cream", SHINE)
            s.dot(x + 1, y + b, "plum", OUTLINE)
    for x in (8, 9):
        s.dot(x, 11 + b, "plum", OUTLINE)
        s.dot(x, 9 + b, "steel", OUTLINE)
    return s.frame()


def trousers(s, stride):
    for side, x in ((1, -2), (-1, 2)):
        foot = x + side * stride * 0.6
        s.part(
            s.poly([(x - 1.6, 9), (x + 2, 9), (foot + 2, 1), (foot - 1.4, 1)], 0),
            "sky",
            tone=SHADOW if side > 0 else BASE,
        )
        s.part(s.poly([(foot - 2, 0), (foot + 4, 0), (foot + 3, 2), (foot - 2, 2)], 0), "cream", tone=BASE)


def jumper_and_head(s, b):
    s.part(s.poly([(-5, 8 + b), (5, 8 + b), (6, 13 + b), (4, 19 + b), (-4, 19 + b), (-6, 13 + b)]), "mint", radius=6)
    s.part(
        s.poly([(-7, 19 + b), (7, 19 + b), (8.4, 24 + b), (7, 30 + b), (0, 32 + b), (-7, 30 + b), (-8.4, 24 + b)]),
        "skin",
        radius=7,
        cast=1,
    )
    hair = [(-9.4, 21), (-5, 20), (-4, 26), (3, 28), (9, 26), (8, 31), (2, 34), (-6, 33), (-10, 28)]
    s.part(s.poly([(x, y + b) for x, y in hair]), "brown", radius=6)
    for x in (2, 6):
        s.dot(x, 23 + b, "plum", OUTLINE)
        s.dot(x, 24 + b, "plum", OUTLINE)
    s.dot(1, 21 + b, "pink", LIT)
    s.dot(7, 21 + b, "pink", LIT)
    s.dot(4, 21 + b, "skin", OUTLINE)


def human(step, load="treats"):
    s = Sprite(32, 56, 2)
    b = BOB[step]
    swing = STRIDE[step]
    trousers(s, swing)
    if load:
        s.part(s.tube([(4, 16 + b), (9, 21 + b), (8, 27 + b)], [1.6]), "mint", radius=3)
    else:
        s.part(s.oval(6 + swing, 8 + b, 1.6, 1.4), "skin", tone=BASE)
        s.part(s.tube([(4, 16 + b), (7, 13 + b), (6 + swing, 10 + b)], [1.6]), "mint", radius=3)
    jumper_and_head(s, b)
    if not load:
        s.part(s.oval(-4 - swing, 8 + b, 1.6, 1.4), "skin", tone=LIT)
        s.part(s.tube([(-4, 16 + b), (-5, 13 + b), (-4 - swing, 10 + b)], [1.6]), "mint", radius=3)
        return s.frame()
    s.part(s.tube([(-4, 16 + b), (-9, 21 + b), (-8, 27 + b), (-7, 35 + b)], [1.6]), "mint", radius=3)
    s.part(s.oval(-6.6, 35 + b, 1.6, 1.4), "skin", tone=LIT)
    s.part(s.oval(8, 35 + b, 1.6, 1.4), "skin", tone=BASE)
    if load == "parcel":
        small_parcel(s, 0, 36 + b, 21, 12)
        return s.frame()
    s.part(s.poly([(-11, 36 + b), (11, 36 + b), (13, 38 + b), (-13, 38 + b)], 0), "steel", radius=2)
    s.grid(FISH, -10, 42 + b, TREAT)
    s.grid(FISH, 1, 42 + b, TREAT)
    return s.frame()


HAND_UP, HAND_NEAR, HAND_ON_HER = (14, 31), (16, 28), (16, 25)
PAT = ((HAND_UP, 380), (HAND_NEAR, 90), (HAND_ON_HER, 420), (HAND_NEAR, 110))


def human_patting(hand):
    s = Sprite(44, 48, 2)
    x, y = hand
    trousers(s, 0)
    s.part(s.oval(-6, 8, 1.6, 1.4), "skin", tone=LIT)
    s.part(s.tube([(-4, 16), (-6, 13), (-6, 10)], [1.6]), "mint", radius=3)
    jumper_and_head(s, 0)
    s.part(s.oval(x, y, 1.9, 1.6), "skin", tone=LIT)
    s.part(s.tube([(3, 16), (9, 17), (x - 2, y - 2)], [1.6]), "mint", radius=3)
    return s.frame()


def dog(step, load="treats"):
    s = Sprite(48, 28, 2)
    b = BOB[step]
    s.part(s.tube(bezier([(-9, 11 + b), (-15, 13 + b), (-13 - step % 2 * 2, 20)]), [1.5, 1]), "toast", radius=3)
    legs(s, (-8, -4, 3, 7), step, "toast", 4)
    s.part(s.poly([(-10, 4 + b), (7, 4 + b), (9, 9 + b), (7, 14 + b), (-7, 13 + b), (-11, 10 + b)]), "toast", radius=6)
    s.paint(s.oval(-3, 12 + b, 4, 3), "brown", BASE)
    snout = [(1, 11), (11, 10), (15, 12), (15, 15), (10, 17), (9, 21), (3, 22), (0, 18)]
    head = s.part(s.poly([(x, y + b) for x, y in snout]), "toast", radius=6, cast=1)
    s.part(s.poly([(0, 21 + b), (4, 22 + b), (4, 14 + b), (1, 11 + b), (-2, 14 + b)]), "brown", radius=4)
    s.paint(s.poly([(9, 11 + b), (16, 11 + b), (16, 15 + b), (10, 16 + b)]) & head, "cream", BASE)
    eye(s, 8, 17 + b)
    for x, y in ((14, 15), (15, 15), (15, 14)):
        s.dot(x, y + b, "plum", OUTLINE)
    s.part(s.tube([(1, 10 + b), (7, 9.6 + b)], [0.9]), "pink", tone=BASE)
    s.dot(4, 8 + b, "butter", LIT)
    if load == "treats":
        s.grid(FISH, 10, 12 + b, TREAT)
    if load == "parcel":
        small_parcel(s, 14, 2 + b, 13, 9)
    return s.frame()


def rabbit(step, load="treats"):
    s = Sprite(34, 36, 2)
    b = HOP[step]
    lean = -2 if b > 1 else 0
    s.part(s.oval(-6.6, 6 + b, 2.6, 2.6), "pink", radius=3)
    for x in (-3, 3):
        s.part(s.oval(x + (1 if b else 0), 1.4 + b * 0.7, 3, 1.6), "cream", tone=LIT)
    s.part(s.poly([(-5, 2 + b), (5, 2 + b), (6, 7 + b), (4, 13 + b), (-4, 13 + b), (-6, 7 + b)]), "cream", radius=6)
    s.paint(s.y <= 9 + b, "sky")
    for x in (-3, 2):
        ear = [(x - 1.6, 19), (x + 1.8, 19), (x + 2.4 + lean, 27), (x + 0.6 + lean, 30), (x - 1.6 + lean, 27)]
        s.part(s.poly([(px, py + b) for px, py in ear]), "cream", radius=4)
        s.paint(s.tube([(x + 0.4, 21 + b), (x + 0.6 + lean, 26 + b)], [0.8]), "pink", LIT)
    s.part(
        s.poly([(-6, 12 + b), (6, 12 + b), (7.6, 16 + b), (5, 21 + b), (-5, 21 + b), (-7.6, 16 + b)]),
        "cream",
        radius=6,
        cast=1,
    )
    for x in (0, 5):
        eye(s, x, 15 + b)
    s.dot(3, 14 + b, "pink", BASE)
    s.dot(-2, 13 + b, "pink", LIT)
    s.dot(6, 13 + b, "pink", LIT)
    if load == "parcel":
        small_parcel(s, 8, 3 + b, 14, 10)
    if load == "treats":
        s.part(s.poly([(1, 7 + b), (13, 7 + b), (13, 9 + b), (1, 9 + b)], 0), "brown", tone=BASE)
        for x, y in ((4, 11), (10, 11), (7, 14)):
            s.part(s.oval(x, y + b, 2.4, 2), "butter", radius=3)
    return s.frame()


FOLLOWERS = {"mouse": mouse, "pigeon": pigeon, "raccoon": raccoon, "human": human, "dog": dog, "rabbit": rabbit}
PORTRAIT_SIZE = 24
PORTRAIT_CENTRE = {
    "mouse": (1, 9),
    "pigeon": (0, 9),
    "raccoon": (6, 13),
    "human": (0, 25),
    "dog": (4, 13),
    "rabbit": (2, 18),
}


def portrait(name):
    whole = FOLLOWERS[name](0)
    x, y = PORTRAIT_CENTRE[name]
    left, top = whole.anchor[0] + x - PORTRAIT_SIZE // 2, whole.anchor[1] - y - PORTRAIT_SIZE // 2
    return Frame(whole.image.crop((left, top, left + PORTRAIT_SIZE, top + PORTRAIT_SIZE)), (0, 0), trim=False)
