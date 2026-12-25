import numpy as np

from palette import DUSK, RAMPS
from props import asteroid, cardboard_box, yarn_ball
from scene import SEAT, Layer

BUTTER, PINK, MINT, CREAM, LAVENDER, SKY = (
    RAMPS[name] for name in ("butter", "pink", "mint", "cream", "lavender", "sky")
)


def nebula(layer, points, times=1):
    for _ in range(times):
        layer.brighten(layer.poly(points, 3))


def yarn_planet(layer, x, y, r, ramp, ring=None):
    if ring:
        loop = layer.disc(x, y, r * 1.8, r * 0.52) & ~layer.disc(x, y, r * 1.48, r * 0.36)
        layer.fill(loop, ring[2])
        layer.fill(loop & (layer.x < x), ring[3])
    ball = layer.disc(x, y, r)
    layer.fill(ball, ramp[2])
    layer.fill(ball & ~layer.disc(x - r * 0.25, y - r * 0.25, r), ramp[1])
    layer.fill(ball & layer.disc(x - r * 0.3, y - r * 0.35, r * 0.55), ramp[3])
    for shift in np.arange(-r * 1.6, r * 1.6, 5):
        strand = np.abs(layer.y - (y + shift + (layer.x - x) ** 2 / (r * 2.4) - (layer.x - x) * 0.35)) < 0.6
        layer.fill(ball & strand, ramp[1])
    layer.fill(ball & ~layer.disc(x, y, r - 1), ramp[0])
    if ring:
        front = loop & (layer.y > y)
        layer.fill(front, ring[2])
        layer.fill(front & (layer.x < x), ring[3])


def galaxy_back():
    s = Layer(DUSK)
    rng = np.random.default_rng(21)
    s.rect(-180, 0, 180, 256, DUSK[0])
    river = [
        (-180, 170),
        (-120, 130),
        (-60, 140),
        (-10, 96),
        (50, 90),
        (100, 44),
        (180, 20),
        (180, 90),
        (120, 120),
        (70, 150),
        (10, 160),
        (-40, 196),
        (-110, 190),
        (-180, 226),
    ]
    nebula(s, river)
    nebula(s, [(x, y + (12 if i < 7 else -12)) for i, (x, y) in enumerate(river)])
    nebula(s, [(x, y + (22 if i < 7 else -22)) for i, (x, y) in enumerate(river)])
    nebula(s, [(-90, 60), (-50, 44), (-20, 60), (-40, 84), (-84, 82)])
    nebula(s, [(70, 190), (120, 176), (164, 196), (130, 220), (84, 214)])
    for _ in range(240):
        x, y = int(rng.integers(-180, 180)), int(rng.integers(0, 256))
        s.rect(x, y, x + 1, y + 1, (DUSK[5], DUSK[6], "#FFFFFF")[int(rng.integers(3))])
    for x, y in ((-34, 112), (30, 78), (-104, 100), (128, 132), (-150, 60), (82, 26), (-60, 30), (150, 226)):
        for reach, color in ((3, BUTTER[2]), (2, BUTTER[3])):
            s.rect(x - reach, y, x + reach + 1, y + 1, color)
            s.rect(x, y - reach, x + 1, y + reach + 1, color)
        s.rect(x, y, x + 1, y + 1, "#FFFFFF")
    yarn_planet(s, -44, 134, 15, PINK, CREAM)
    yarn_planet(s, 47, 118, 10, MINT)
    yarn_planet(s, 128, 86, 24, BUTTER, PINK)
    yarn_planet(s, -132, 146, 18, SKY)
    yarn_planet(s, -122, 36, 11, LAVENDER, MINT)
    s.put(asteroid(132, 34), 0, SEAT + 19)
    s.put(asteroid(50, 18), -112, 214)
    s.put(asteroid(60, 20), 116, 222)
    s.fill(s.disc(0, SEAT + 19, 33, 3), LAVENDER[1])
    s.put(cardboard_box(), 0, SEAT + 19)
    return s


def galaxy_front():
    s = Layer()
    s.put(yarn_ball("mint", 9), -76, 222)
    s.put(yarn_ball("pink", 8), 78, 221)
    s.put(asteroid(40, 16), -140, 238)
    s.put(asteroid(46, 16), 150, 242)
    return s
