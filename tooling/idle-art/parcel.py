import numpy as np

from canvas import BASE, LIT, OUTLINE, SHADOW, SHINE, Sprite, bezier
from finds_kit import ellipse, rect, stamp

HALF, TALL, DEEP = 26, 28, 7
TEAR_LOW, TEAR_HIGH = 21, 25
TEARS = 9
TEAR_MS = (70,) * TEARS
PAW = """
.#..#.
.#..#.
#.##.#
.####.
.####.
.#..#."""


def small_parcel(s, x, y, width, height):
    left, right = x - width // 2, x + width // 2
    s.part(rect(s, left, y + 1, right, y + height), "card", tone=BASE, line="full")
    s.tone[rect(s, right, y + 1, right, y + height)] = SHADOW
    s.tone[rect(s, left, y + 1, right, y + 1)] = SHADOW
    s.tone[rect(s, left, y + height, right - 1, y + height)] = LIT
    s.paint(rect(s, x, y + 1, x, y + height), "pink", BASE)
    s.paint(rect(s, left, y + height // 2, right, y + height // 2), "pink", BASE)
    for side in (-1, 1):
        for dx, dy in ((1, 1), (2, 2), (3, 2), (3, 1), (2, 1)):
            s.dot(x + side * dx, y + height + dy, "pink", LIT if side < 0 else BASE)
        s.dot(x + side * 4, y + height + 2, "pink", OUTLINE)
        s.dot(x + side * 2, y + height + 3, "pink", OUTLINE)
        s.dot(x + side * 3, y + height + 3, "pink", OUTLINE)
    s.dot(x, y + height + 1, "pink", SHADOW)


def canvas():
    return Sprite(104, 78, 3)


def front_panel(s, high):
    front = s.part(rect(s, -HALF, 1, HALF - 1, high), "card", tone=BASE, line="full")
    s.tone[front & (s.x > HALF - 6)] = SHADOW
    s.tone[front & (s.y <= 2)] = SHADOW
    for x, y in ((-20, 6), (-12, 16), (9, 5), (15, 14), (-6, 4), (17, 8)):
        s.tone[front & (s.y == y) & (s.x >= x) & (s.x < x + 3)] = LIT
    return front


def stamps(s):
    s.part(rect(s, 9, 8, 19, 18), "cream", tone=BASE, line="soft")
    s.paint(rect(s, 10, 9, 18, 17), "lavender", BASE)
    stamp(s, PAW, 11, 15, "cream", SHINE)
    for x in range(-21, -10, 2):
        s.dot(x, 9, "card", OUTLINE)
    for x in range(-21, -13, 2):
        s.dot(x, 6, "card", OUTLINE)


def ribbon(s, low, high):
    band = rect(s, -3, low, 2, high) & s.filled & (s.tone > OUTLINE)
    s.paint(band, "pink", BASE)
    s.tone[band & (s.x == -3)] = LIT
    s.tone[band & (s.x == 2)] = SHADOW


def bow(s, x, y, tilt=0):
    for side in (-1, 1):
        lean = tilt * side
        loop = [(x, y), (x + side * 7, y + 9 + lean), (x + side * 14, y + 8 + lean), (x + side * 13, y + 1 + lean)]
        s.part(s.poly(loop), "pink", radius=4, line="full")
        s.part(
            s.poly([(x, y), (x + side * 5, y - 6), (x + side * 10, y - 4), (x + side * 4, y + 2)], 0), "pink", radius=3
        )
    s.part(ellipse(s, x - 0.5, y + 2, 3.6, 3.4), "pink", tone=LIT, line="full")


def top_face(s, base):
    points = [(-HALF, base), (HALF, base), (HALF - 4, base + DEEP), (-HALF + 4, base + DEEP)]
    lid = s.part(s.poly(points, 0), "card", tone=LIT, line="full")
    s.paint(s.poly([(-3, base), (3, base), (2, base + DEEP), (-2, base + DEEP)], 0) & lid, "pink", LIT)


def tear_line(s, start):
    for x in range(start, HALF, 3):
        s.dot(x, TEAR_LOW, "mint", OUTLINE)
        s.dot(x, TEAR_HIGH, "mint", OUTLINE)


def closed():
    s = canvas()
    front_panel(s, TALL)
    top_face(s, TALL + 1)
    s.paint(rect(s, -HALF, TEAR_LOW, HALF - 1, TEAR_HIGH), "mint", BASE)
    tear_line(s, -HALF + 1)
    ribbon(s, 1, TALL)
    stamps(s)
    bow(s, 0, TALL + 5)
    s.part(
        s.poly([(-HALF - 5, 26), (-HALF + 1, 26), (-HALF + 1, 20), (-HALF - 5, 20), (-HALF - 3, 23)], 0),
        "mint",
        tone=LIT,
    )
    return s


def torn_edge(x):
    return TEAR_LOW + np.array([0, 1, 2, 1])[np.asarray(x) % 4]


def curled_tape(s, x):
    curl = bezier([(x - 1, 23), (x + 12, 21), (x + 15, 37), (x + 1, 38), (x - 1, 27), (x + 6, 28)], 30)
    s.part(s.tube(curl, [2, 1.8, 1.4]), "mint", tone=BASE, line="full")
    s.paint(s.tube(curl[13:], [0.8]), "mint", SHINE)


def loose_tape():
    s = canvas()
    curled_tape(s, 0)
    return s


def loose_bow():
    s = canvas()
    bow(s, 0, 12)
    return s


def tearing(step):
    s = canvas()
    at = round(-HALF + 2 * HALF * (step + 1) / TEARS)
    done = step == TEARS - 1
    lift = round(step * 0.5) + (4 if done else 0)
    front_panel(s, TALL)
    torn = rect(s, -HALF, 0, HALF - 1, TALL) & (s.x < at) & (s.y > torn_edge(s.x) - 1)
    s.material[torn], s.tone[torn] = "plum", OUTLINE
    glow = torn & (s.y < TEAR_LOW + 5) & (s.y > torn_edge(s.x) + 1)
    s.material[glow], s.tone[glow] = "butter", BASE
    s.tone[glow & (s.y == TEAR_LOW + 3)] = SHINE
    rim = rect(s, -HALF, 0, HALF - 1, TALL) & (s.x < at) & ((s.y == torn_edge(s.x) - 1) | (s.y == torn_edge(s.x) - 2))
    s.paint(rim, "cream", BASE)
    rest = rect(s, at, TEAR_LOW, HALF - 1, TEAR_HIGH)
    s.paint(rest, "mint", BASE)
    if not done:
        tear_line(s, at + 2)
    ribbon(s, 1, TALL if at < 0 else TEAR_LOW - 2)
    stamps(s)
    lid = canvas()
    top_face(lid, TALL + 1)
    lid.part(rect(lid, -HALF, TEAR_HIGH + 1, HALF - 1, TALL), "card", tone=BASE, line="full")
    if at < 0:
        ribbon(lid, TEAR_HIGH + 1, TALL)
    bow(lid, 0, TALL + 5, tilt=0 if at < 0 else step - TEARS // 2)
    raised = np.zeros_like(lid.y)
    raised[lid.x < at] = np.round(lift * (1 - (lid.x[lid.x < at] + HALF) / (2 * HALF + 8) * 0.8)).astype(int)
    for row, column in zip(*np.nonzero(lid.filled)):
        up = row - max(0, raised[row, column])
        s.material[up, column], s.tone[up, column] = lid.material[row, column], lid.tone[row, column]
    curled_tape(s, min(at, HALF))
    return s


def flaps(s):
    for side in (-1, 1):
        flap = [
            (side * HALF, TEAR_LOW),
            (side * (HALF + 8), TEAR_LOW - 9),
            (side * (HALF + 12), TEAR_LOW - 5),
            (side * HALF, TEAR_LOW + 4),
        ]
        s.part(s.poly(flap, 0), "card", tone=LIT if side < 0 else SHADOW)


def open_back(lit=True, lid=True):
    s = canvas()
    top = TEAR_LOW + 7
    if lid:
        raised = [(-HALF + 4, top), (HALF - 4, top), (HALF, top + 12), (-HALF, top + 12)]
        s.part(s.poly(raised, 0), "card", tone=BASE, line="full")
        s.tone[(s.y > top + 10) & s.filled & (s.tone > OUTLINE)] = LIT
    s.part(
        s.poly([(-HALF, TEAR_LOW - 1), (HALF, TEAR_LOW - 1), (HALF - 4, top), (-HALF + 4, top)], 0),
        "card",
        tone=OUTLINE,
    )
    if not lid:
        s.part(rect(s, -HALF + 4, top - 1, HALF - 5, top), "card", tone=LIT, line="full")
    if lit:
        inside = s.poly(
            [(-HALF + 3, TEAR_LOW - 1), (HALF - 3, TEAR_LOW - 1), (HALF - 7, top - 1), (-HALF + 7, top - 1)], 0
        )
        s.paint(np.ones_like(inside) & inside, "butter")
        s.material[inside], s.tone[inside] = "butter", BASE
        middle = inside & (np.abs(s.x) < 15)
        s.tone[middle] = SHINE
    flaps(s)
    return s


def open_front():
    s = canvas()
    front_panel(s, TEAR_LOW - 1)
    ribbon(s, 1, TEAR_LOW - 1)
    stamps(s)
    s.paint(rect(s, -HALF, TEAR_LOW - 1, HALF - 1, TEAR_LOW - 1), "card", LIT)
    for x in range(-HALF, HALF):
        up = (0, 1, 2, 1)[x % 4]
        for y in range(TEAR_LOW, TEAR_LOW + up):
            s.dot(x, y, "cream", BASE if y < TEAR_LOW + up - 1 else SHADOW)
    return s


def stacked(*layers):
    s = canvas()
    for layer in layers:
        s.material[layer.filled], s.tone[layer.filled] = layer.material[layer.filled], layer.tone[layer.filled]
    return s


def opened():
    return stacked(open_back(), open_front())


def emptied():
    return stacked(open_back(lit=False), open_front())
