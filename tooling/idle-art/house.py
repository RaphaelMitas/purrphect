import numpy as np
from PIL import Image

from canvas import BASE, LIT, OUTLINE, SHADOW, SHINE, Frame, Sprite, rasterise, rounded
from finds_kit import dots, ellipse, rect, stamp
from palette import DUSK
from props import PAW
from room_kit import BUTTER, CARD, CREAM, HEIGHT, MINT, WIDTH
from scene import Layer

WALL, BETWEEN, SLAB, LAWN = 3, 4, 5, 32
AIR = 26
ROOF = AIR + 50
OUTER = WALL * 2 + WIDTH * 2 + BETWEEN
FLOORS = 3
TALL = ROOF + FLOORS * (HEIGHT + SLAB) + LAWN
GRASS = ("#1C4A4A", "#246256", "#2F8066", "#4CA97F", "#7FD19A")
SKY_TILE = 96
PLAN = {
    "pigeon": (0, 0),
    "rabbit": (1, 0),
    "raccoon": (0, 1),
    "human": (1, 1),
    "mouse": (0, 2),
    "dog": (1, 2),
}


def corner(animal):
    column, row = PLAN[animal]
    return -OUTER // 2 + WALL + column * (WIDTH + BETWEEN), ROOF + row * (HEIGHT + SLAB)


class Picture(Layer):
    def __init__(self, width, height):
        self.pixels = np.zeros((height, width, 4), np.uint8)
        ys, xs = np.mgrid[0:height, 0:width]
        self.x, self.y = xs - width // 2, ys
        self.brighter = {}
        self.width, self.height = width, height

    def poly(self, points, smooth=0):
        outline = rounded([(x + self.width // 2, y) for x, y in points], smooth)
        return rasterise(
            self.width, self.height, lambda d, k: d.polygon([(x * k, y * k) for x, y in outline], fill=255), 4
        )

    def put(self, frame, x, base):
        whole = Image.fromarray(self.pixels)
        image, (ax, ay) = frame.image, frame.anchor
        layer = Image.new("RGBA", whole.size)
        layer.paste(image, (self.width // 2 + x - ax, base - ay))
        whole.alpha_composite(layer)
        self.pixels = np.array(whole)

    def frame(self, anchor):
        return Frame(self.image(), anchor, trim=False)


def corrugated(s, left, top, right, bottom):
    s.rect(left, top, right, bottom, CARD[3])
    s.rect(left, top, right, top + 1, CARD[4])
    s.rect(left, bottom - 1, right, bottom, CARD[0])
    for x in range(left, right):
        wave = (0, 1, 1, 0)[x % 4]
        s.rect(x, top + 1 + wave, x + 1, top + 2 + wave, CARD[1])


def tape(s, points, ramp=CREAM):
    s.fill(s.poly(points), ramp[1])
    s.fill(s.poly(points) & (np.roll(s.poly(points), 1, 0) == 0), ramp[2])


def roof(s):
    half = OUTER // 2
    s.fill(
        s.poly([(-half, ROOF), (-half + 3, ROOF - 6), (-6, AIR + 9), (6, AIR + 9), (half - 3, ROOF - 6), (half, ROOF)]),
        CARD[0],
    )
    face = s.poly([(-half + 6, ROOF), (0, AIR + 13), (half - 6, ROOF)])
    s.fill(face, CARD[2])
    s.fill(face & (s.x > 0) & (s.x + (s.y - AIR - 13) * 0.7 > 52), CARD[1])
    for side in (-1, 1):
        for i in range(6):
            near, far = i / 6, (i + 1.16) / 6
            top = lambda t: (side * (4 + (half - 2) * t), AIR + 9 + (ROOF - AIR - 9) * t)
            (x0, y0), (x1, y1) = top(near), top(min(far, 1))
            sheet = s.poly(
                [(x0, y0 - 5 + i % 2), (x1, y1 - 5 + i % 2), (x1 - side * 2, y1 + 1), (x0 - side * 2, y0 + 1)]
            )
            s.fill(sheet, CARD[3] if (i + (side > 0)) % 2 else CARD[4 if side < 0 else 2])
            s.fill(sheet & ~np.roll(sheet, -1, 0), CARD[0])
    s.fill(s.poly([(-5, AIR + 5), (5, AIR + 5), (8, AIR + 13), (-8, AIR + 13)]), CARD[4])
    s.fill(s.poly([(-8, AIR + 12), (8, AIR + 12), (8, AIR + 14), (-8, AIR + 14)]), CARD[0])
    attic = s.disc(0, AIR + 32, 9)
    s.fill(s.disc(0, AIR + 32, 11), CARD[0])
    s.fill(s.disc(0, AIR + 32, 10), CARD[4])
    s.fill(attic, BUTTER[2])
    s.fill(s.disc(-1, AIR + 31, 6.6), BUTTER[3])
    s.fill(
        attic
        & s.poly(
            [
                (-5, AIR + 42),
                (-5, AIR + 32),
                (-5, AIR + 26),
                (-2, AIR + 29),
                (2, AIR + 29),
                (5, AIR + 26),
                (5, AIR + 32),
                (5, AIR + 42),
            ]
        ),
        DUSK[2],
    )
    s.rect(-3, AIR + 32, -1, AIR + 34, BUTTER[3])
    s.rect(1, AIR + 32, 3, AIR + 34, BUTTER[3])
    tape(s, [(-52, AIR + 45), (-34, AIR + 40), (-33, AIR + 43), (-51, AIR + 48)])
    tape(s, [(30, AIR + 38), (34, AIR + 37), (40, AIR + 49), (36, AIR + 50)], MINT)
    for x in (48, AIR + 56):
        s.rect(x, AIR + 40, x + 1, AIR + 47, CARD[0])
        for d in range(3):
            s.rect(x - d, AIR + 46 - d, x - d + 1, AIR + 47 - d, CARD[0])
            s.rect(x + d, AIR + 46 - d, x + d + 1, AIR + 47 - d, CARD[0])
    s.rect(45, AIR + 48, 60, AIR + 49, CARD[0])
    s.pattern(PAW, -28, AIR + 42, CARD[1])


def can_chimney():
    s = Sprite(20, 26, 2)
    s.part(rect(s, -5, 0, 4, 14), "steel", radius=5)
    s.part(rect(s, -5, 3, 4, 10), "pink", radius=5, line="soft")
    stamp(s, ".##.#\n#####\n.##.#", -3, 8, "cream", SHINE)
    s.part(rect(s, -6, 14, 5, 15), "steel", tone=LIT, line="full")
    return s.frame()


STROLLING = """
#..#.......#
####......#.
####.....##.
####....##..
.#########..
..########..
..########..
..#.#..#.#..
..#.#..#.#.."""


def vane():
    s = Sprite(26, 26, 2)
    s.part(rect(s, 0, 0, 0, 10), "plum", tone=BASE)
    s.part(rect(s, -10, 9, 8, 9), "butter", tone=BASE)
    s.part(s.poly([(9, 12), (12, 9.5), (9, 7)], 0), "butter", tone=LIT)
    stamp(s, STROLLING, -7, 19, "plum", LIT)
    return s.frame()


def shell():
    s = Picture(OUTER + 4, TALL)
    half = OUTER // 2
    s.put(can_chimney(), 47, AIR + 31)
    roof(s)
    bottom = ROOF + FLOORS * (HEIGHT + SLAB)
    s.rect(-half - 1, ROOF - 1, half + 1, bottom + 1, CARD[0])
    s.rect(-half, ROOF, half, bottom, CARD[2])
    for left in (-half, half - WALL):
        s.rect(left, ROOF, left + 1, bottom, CARD[4])
        s.rect(left + WALL - 1, ROOF, left + WALL, bottom, CARD[1])
    middle = -half + WALL + WIDTH
    s.rect(middle, ROOF, middle + BETWEEN, bottom, CARD[2])
    s.rect(middle, ROOF, middle + 1, bottom, CARD[4])
    s.rect(middle + BETWEEN - 1, ROOF, middle + BETWEEN, bottom, CARD[1])
    corrugated(s, -half, ROOF - 5, half, ROOF)
    for row in range(FLOORS):
        top = ROOF + row * (HEIGHT + SLAB) + HEIGHT
        corrugated(s, -half, top, half, top + SLAB)
    return s.frame(((OUTER + 4) // 2, 0))


def slope(x):
    return round(ROOF - 46 + (abs(x) - 4) / (OUTER / 2 - 2) * 41)


def smoke(step):
    s = Sprite(24, 34, 2)
    for i, (x, y, r) in enumerate(((0, 4, 2), (2, 11, 2.8), (-1, 20, 3.6))):
        sway = (step + i) % 4 - 1.5
        s.part(ellipse(s, x + sway, y + (step % 4) * 1.4, r + 0.6, r), "cream", radius=4, line="soft")
    return s.frame()


def sky():
    s = Picture(SKY_TILE, TALL)
    bottom = TALL - LAWN + 6
    for share, tone in ((0, 1), (0.16, 2), (0.36, 3), (0.56, 4), (0.74, 5), (0.88, 6)):
        s.rect(-SKY_TILE, round(bottom * share), SKY_TILE, bottom, DUSK[tone])
    rng = np.random.default_rng(21)
    for _ in range(34):
        x, y = int(rng.integers(-48, 48)), int(rng.integers(0, bottom * 0.55))
        s.rect(x, y, x + 1, y + 1, DUSK[6 if rng.random() < 0.6 else 7])
    for x, y in ((-30, 24), (22, 70), (-8, 118)):
        s.rect(x - 1, y, x + 2, y + 1, DUSK[7])
        s.rect(x, y - 1, x + 1, y + 2, DUSK[7])
    turn = 2 * np.pi * (s.x + 48) / SKY_TILE
    far = bottom - 26 - np.round(7 * np.sin(turn) + 3 * np.sin(turn * 2 + 1))
    near = bottom - 10 - np.round(4 * np.sin(turn + 2) + 2 * np.sin(turn * 3))
    s.fill((s.y >= far) & (s.y < bottom), DUSK[4])
    for x in range(-44, 44, 11):
        y = int(far[0, x + 48]) + 6
        s.rect(x, y, x + 2, y + 2, BUTTER[2 if x % 3 else 1])
    s.fill((s.y >= near) & (s.y < bottom), GRASS[0])
    s.rect(-SKY_TILE, bottom, SKY_TILE, TALL, GRASS[2])
    s.rect(-SKY_TILE, bottom, SKY_TILE, bottom + 1, GRASS[3])
    s.rect(-SKY_TILE, bottom + 12, SKY_TILE, TALL, GRASS[1])
    for i in range(30):
        x, y = int(rng.integers(-47, 46)), int(rng.integers(bottom + 3, TALL - 2))
        s.rect(x, y, x + 1, y + 2, GRASS[3])
        s.rect(x + 1, y - 1, x + 2, y + 1, GRASS[3])
    return s.frame((SKY_TILE // 2, 0))


def moon():
    s = Sprite(36, 36, 2)
    disc = s.part(ellipse(s, 0, 15, 13, 13), "butter", radius=12, line="none", tone=LIT)
    s.paint(ellipse(s, 2, 13, 12, 12) & disc, "butter", BASE)
    for x, y, r in ((-4, 19, 2.6), (4, 14, 3), (-3, 9, 1.8)):
        s.paint(ellipse(s, x, y, r, r), "butter", SHADOW)
    return s.frame()


def letterbox():
    s = Sprite(24, 32, 2)
    s.part(rect(s, -1, 0, 1, 14), "brown", tone=BASE)
    s.part(rect(s, -7, 13, 6, 18) | ellipse(s, -0.5, 18, 7, 5), "pink", radius=5, line="full")
    s.part(rect(s, -4, 16, 3, 17), "plum", tone=OUTLINE, line="soft")
    s.part(s.poly([(-2, 17), (5, 19), (6, 24), (-1, 22)], 0), "cream", tone=LIT, line="full")
    s.part(rect(s, 8, 16, 8, 23), "butter", tone=BASE)
    return s.frame()


def hedge():
    s = Sprite(40, 30, 2)
    s.part(
        s.poly(
            [
                (-13, 0),
                (13, 0),
                (15, 9),
                (11, 15),
                (12, 21),
                (8, 21),
                (5, 17),
                (-5, 17),
                (-8, 21),
                (-12, 21),
                (-11, 15),
                (-15, 9),
            ]
        ),
        "mint",
        radius=8,
    )
    dots(s, "mint", OUTLINE, (-5, 11), (-4, 11), (4, 11), (5, 11))
    s.dot(0, 9, "pink", BASE)
    for x, y in ((-9, 5), (8, 6), (2, 3)):
        dots(s, "pink", LIT, (x, y), (x + 1, y))
    return s.frame()


def flowers():
    s = Sprite(30, 20, 2)
    for x, y, ramp in ((-9, 8, "pink"), (-3, 11, "butter"), (4, 8, "lavender"), (9, 10, "pink")):
        s.part(s.tube([(x * 0.8, 0), (x, y - 2)], [0.6]), "mint", tone=SHADOW)
        s.part(ellipse(s, x, y, 2.2, 2.2), ramp, tone=BASE)
        s.dot(x, y, "butter", SHINE)
    return s.frame()


def lantern(step):
    s = Sprite(20, 34, 2)
    s.part(rect(s, 0, 0, 0, 16), "plum", tone=BASE)
    s.part(rect(s, -4, 16, 3, 23), "butter", tone=LIT if step % 2 == 0 else BASE, line="full")
    s.part(s.poly([(-6, 24), (5, 24), (2, 28), (-3, 28)], 0), "plum", tone=BASE)
    s.dot(-1, 19, "butter", SHINE)
    s.dot(0, 20, "butter", SHINE)
    return s.frame()


def path():
    s = Sprite(66, 20, 2)
    for x, y, r in ((0, 14, 6), (3, 9, 8), (-2, 3, 10)):
        s.part(ellipse(s, x, y, r, r * 0.3), "steel", tone=BASE, line="full")
    return s.frame()


def tree():
    s = Sprite(60, 84, 2)
    s.part(s.poly([(-4, 0), (4, 0), (3, 24), (6, 34), (-6, 34), (-3, 24)], 1), "brown", radius=5)
    for x, y, r in ((-11, 40, 11), (11, 41, 11), (0, 38, 10), (-7, 55, 11), (8, 56, 11), (0, 66, 9)):
        s.part(ellipse(s, x, y, r + 1.4, r), "mint", radius=10)
    for x, y in ((-12, 44), (6, 60), (13, 40), (-3, 52)):
        s.part(ellipse(s, x, y, 2.2, 2.2), "pink", tone=BASE, line="full")
    return s.frame()


def fence():
    s = Sprite(52, 24, 2)
    for x in range(-20, 21, 10):
        s.part(s.poly([(x - 3, 0), (x + 3, 0), (x + 3, 13), (x, 17), (x - 3, 13)], 0), "cream", tone=BASE, line="full")
    for y in (4, 10):
        s.part(rect(s, -24, y, 23, y + 1), "cream", tone=LIT, line="full")
    return s.frame()
