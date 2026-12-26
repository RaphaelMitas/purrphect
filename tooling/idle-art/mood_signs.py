import numpy as np

from canvas import BASE, LIT, OUTLINE, SHADOW, SHINE, Sprite, bezier
from finds_kit import dots, ellipse, rect, stamp, turned

SWAY = (0, 3, 0, -3)
SWAY_MS = (700, 420, 700, 420)
FALL_MS = (90, 80, 80, 90, 260)
CLEAR_MS = (70, 70, 80, 90, 90, 100, 110, 120, 130, 520, 90, 90)
HAND = """
..#.#..
#.#.#..
#.#.#.#
#######
.#####.
.#####.
..###.."""
THREE = """
#####.
....##
....##
.####.
....##
....##
#####."""
EYE = """
..#####..
.#.....#.
#...##..#
#..####.#
#...##..#
.#.....#.
..#####.."""
HOOK, ARM = (3, 33), 35


def post(s):
    s.part(rect(s, -10, 0, -8, 36), "brown", radius=3)
    s.part(rect(s, -13, 0, -5, 1), "brown", tone=SHADOW)
    s.part(rect(s, -10, ARM, 9, ARM + 1), "brown", tone=LIT)
    s.part(s.poly([(-7, 28), (-5, 28), (0, 34), (-3, 34)], 0), "brown", tone=BASE)


def hung(points, degrees):
    return turned([(x, y - 18) for x, y in points], degrees, HOOK[0], HOOK[1])


def board(s, degrees, ramp, ropes=True):
    if ropes:
        for x in (-6, 6):
            top = (HOOK[0] + x * 0.7, ARM - 1)
            s.part(s.tube([top, hung([(x, 15)], degrees)[0]], [0.4]), "cream", tone=BASE)
    plank = s.poly(hung([(-9, 1), (9, 1), (9, 14), (-9, 14)], degrees), 0)
    s.part(plank, ramp, radius=3, line="full")


def symbol(s, art, degrees, ramp, tone, low=0):
    rows = art.strip("\n").split("\n")
    x, y = hung([(0, 7.5 + low)], degrees)[0]
    s.grid(art, round(x) - len(rows[0]) // 2, round(y) + len(rows) // 2, {"#": (ramp, tone)})


def no_hands(s, degrees, ropes=True):
    board(s, degrees, "cream", ropes)
    symbol(s, HAND, degrees, "skin", OUTLINE)
    a, b = hung([(-6, 12), (6, 3)], degrees)
    s.paint(s.tube([a, b], [0.8]), "pink", BASE)
    for x in (5, 7):
        a, b = hung([(x, 13), (x - 2, 9)], degrees)
        s.paint(s.tube([a, b], [0.4]), "cream", SHADOW)


def small_household(s, degrees, ropes=True):
    board(s, degrees, "mint", ropes)
    ears = s.poly(hung([(-9, 13), (-8, 19), (-3, 14.5), (3, 14.5), (8, 19), (9, 13)], degrees), 0)
    s.part(ears, "mint", radius=3)
    symbol(s, THREE, degrees, "cream", SHINE)


def stage_fright(s, degrees, ropes=True):
    board(s, degrees, "plum", ropes)
    symbol(s, EYE, degrees, "butter", LIT)
    for side in (-1, 1):
        fringe = [(side * 9, 0), (side * 6, 0), (side * 5, 7), (side * 7, 14), (side * 9, 14)]
        s.part(s.poly(hung(fringe, degrees), 0), "pink", tone=BASE if side < 0 else SHADOW, line="soft")


SIGNS = {
    "noHands": (no_hands, -7),
    "smallHousehold": (small_household, 4),
    "stageFright": (stage_fright, -4),
}


def canvas():
    return Sprite(48, 48, 6)


def hanging(name, step):
    draw, crooked = SIGNS[name]
    s = canvas()
    post(s)
    draw(s, crooked + SWAY[step])
    return s.frame()


def falling(name, step):
    draw, crooked = SIGNS[name]
    s = canvas()
    post(s)
    dangling = bezier([(HOOK[0] - 4, ARM - 1), (HOOK[0] - 5, ARM - 4), (HOOK[0] - 3 + step, ARM - 6)])
    s.part(s.tube(dangling, [0.4]), "cream", tone=BASE)
    loose = canvas()
    turn, drop = ((-22, 1), (-38, 5), (-20, 12), (4, 17), (0, 16))[step]
    draw(loose, crooked + turn if step < 4 else -3, ropes=False)
    for row, column in zip(*np.nonzero(loose.filled)):
        down = row + drop
        if down < s.height:
            s.material[down, column], s.tone[down, column] = loose.material[row, column], loose.tone[row, column]
    return s.frame()


PAW = """
...##..##...
...##..##...
.#.##..##.#.
##........##
##..####..##
...######...
..########..
..########..
...##..##..."""


def confetti(s, step):
    rng = np.random.default_rng(14)
    for i in range(38):
        angle = np.radians(rng.uniform(15, 165))
        speed = rng.uniform(6.5, 12)
        t = step - 1
        if t < 1 or t > 8:
            continue
        x = np.cos(angle) * speed * t * 0.95
        y = 26 + np.sin(angle) * speed * t - 0.95 * t * t
        if y < 1 or (t > 6 and i % 2):
            continue
        ramp = ("pink", "mint", "lavender", "sky", "cream")[i % 5]
        wide, tall = ((3, 2), (2, 3), (3, 1), (2, 2))[(i + step) % 4]
        for dx in range(wide):
            for dy in range(tall):
                s.dot(round(x) + dx, round(y) + dy, ramp, (BASE, LIT)[(i + step) % 2])


def rosette(s, size, ribbons):
    if ribbons:
        for side in (-1, 1):
            tail = [
                (side * 2, 22),
                (side * 10, 22),
                (side * 13, 22 - ribbons),
                (side * 8.5, 25 - ribbons),
                (side * 5, 21 - ribbons),
            ]
            s.part(s.poly(tail, 0), "pink", radius=3, line="full")
    petals = np.zeros_like(s.filled)
    for i in range(12):
        angle = np.pi * i / 6
        petals |= ellipse(s, size * 0.86 * np.cos(angle), 27 + size * 0.86 * np.sin(angle), size * 0.3, size * 0.3)
    s.part(petals | ellipse(s, 0, 27, size * 0.9, size * 0.9), "pink", radius=6, line="full")
    s.part(ellipse(s, 0, 27, size * 0.68, size * 0.68), "butter", radius=7, line="full")
    if size > 13:
        stamp(s, PAW, -6, 32, "butter", OUTLINE)


def cleared(step):
    s = Sprite(150, 100, 6)
    if step == 0:
        s.part(ellipse(s, 0, 27, 4, 4), "cream", tone=SHINE, line="none")
    if step == 1:
        for i in range(10):
            angle = np.pi * i / 5
            ray = [(r * np.cos(angle), 27 + r * np.sin(angle)) for r in (8, 15 + i % 2 * 4)]
            s.part(s.tube(ray, [1, 0.7]), "butter", tone=SHINE, line="none")
    confetti(s, step)
    if step >= 1:
        size, ribbons = {1: (7, 0), 2: (13, 6), 3: (17.4, 14), 4: (15, 20), 10: (13, 14), 11: (7, 6)}.get(
            step, (16, 18)
        )
        rosette(s, size, ribbons)
    if 3 <= step <= 9:
        for i, (x, y) in enumerate(((-24, 36), (23, 40), (-19, 15), (22, 16))):
            if (step + i) % 3:
                dots(s, "butter", LIT, (x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1))
                s.dot(x, y, "butter", SHINE)
    return s.frame()
