import math

import numpy as np

from palette import DUSK, RAMPS
from props import FISH, PAW, cardboard_box, crate, dustbin, flowerpot, rubbish_bag
from scene import HEIGHT, SEAT, Layer

BUTTER, PINK, MINT, CREAM, BROWN = (RAMPS[name] for name in ("butter", "pink", "mint", "cream", "brown"))

WATCHER = """
#...#
##.##
#####
#####
.###.
#####
#####"""


def lit_window(layer, x, y, width, height, lit=True, watcher=False):
    layer.rect(x - 2, y - 2, x + width + 2, y + height + 2, DUSK[1])
    layer.rect(x, y, x + width, y + height, BUTTER[2] if lit else DUSK[2])
    if lit:
        layer.rect(x, y, x + width, y + 3, BUTTER[3])
        layer.rect(x, y + height - 2, x + width, y + height, BUTTER[1])
    else:
        layer.fill(layer.poly([(x, y + height), (x, y + height - 4), (x + 5, y), (x + 8, y)]), DUSK[3])
    if watcher:
        layer.pattern(WATCHER, x + 2, y + height - 7, DUSK[1])
    layer.rect(x + width // 2, y, x + width // 2 + 1, y + height - (7 if watcher else 0), DUSK[1])
    layer.rect(x - 3, y + height + 1, x + width + 3, y + height + 3, DUSK[4])


def bricks(layer, mask, base, light, rng, chance=0.30):
    layer.fill(mask, base)
    for row in range(0, HEIGHT, 5):
        for column in range(-190, 180, 9):
            x = column + (row // 5 % 2) * 4
            if rng.random() < chance:
                layer.fill(mask & (layer.x >= x) & (layer.x < x + 8) & (layer.y >= row) & (layer.y < row + 4), light)


def balcony(layer, x0, x1, y):
    layer.rect(x0, y, x1, y + 2, DUSK[1])
    layer.rect(x0, y - 10, x1, y - 9, DUSK[1])
    for x in range(x0 + 2, x1, 4):
        layer.rect(x, y - 9, x + 1, y, DUSK[1])


def washing(layer, x, y, ramp, sock):
    if sock:
        layer.rect(x, y, x + 4, y + 7, ramp[2])
        layer.rect(x, y + 6, x + 6, y + 9, ramp[2])
        layer.rect(x, y, x + 1, y + 9, ramp[1])
        layer.rect(x, y, x + 4, y + 2, ramp[3])
    else:
        layer.rect(x, y, x + 8, y + 8, ramp[2])
        layer.rect(x - 2, y, x + 10, y + 3, ramp[2])
        layer.rect(x + 6, y + 3, x + 8, y + 8, ramp[1])


def alley_back():
    s = Layer(DUSK)
    rng = np.random.default_rng(3)
    for y0, y1, tone in ((0, 80, 1), (80, 110, 2), (110, 130, 3), (130, 180, 4)):
        s.rect(-180, y0, 180, y1, DUSK[tone])
    for _ in range(26):
        x, y = int(rng.integers(-36, 36)), int(rng.integers(2, 106))
        s.rect(x, y, x + 1, y + 1, DUSK[6])
    s.fill(s.disc(-24, 110, 11), DUSK[4])
    s.fill(s.disc(-24, 110, 9), BUTTER[3])
    s.fill(s.disc(-22, 112, 8.4) & s.disc(-24, 110, 9), BUTTER[2])
    for x, y, r in ((-27, 107, 2.3), (-21, 110, 1.8), (-26, 114, 1.4)):
        s.fill(s.disc(x, y, r), BUTTER[1])
    s.fill(
        s.poly([(-40, 119), (-32, 116), (-24, 117), (-16, 115), (-8, 117), (0, 118), (0, 121), (-40, 121)], 1), DUSK[4]
    )
    for x, y, width, tone in (
        (-38, 132, 14, 3),
        (-26, 137, 16, 2),
        (-12, 129, 12, 3),
        (-2, 136, 18, 2),
        (14, 131, 12, 3),
        (24, 135, 14, 2),
    ):
        s.rect(x, y, x + width, 176, DUSK[tone])
        s.fill(
            s.poly([(x, y), (x + 1, y - 4), (x + 4, y)])
            | s.poly([(x + width - 4, y), (x + width - 1, y - 4), (x + width, y)]),
            DUSK[tone],
        )
        for wy in range(y + 3, 141, 5):
            for wx in range(x + 2, x + width - 2, 4):
                if rng.random() < 0.28:
                    s.rect(wx, wy, wx + 2, wy + 2, BUTTER[1])
    for x in range(-39, 40, 7):
        s.rect(x, 146, x + 6, 176, BROWN[1])
        s.rect(x, 146, x + 1, 176, BROWN[2])
        s.rect(x + 1, 144, x + 5, 146, BROWN[1])
        s.rect(x + 6, 146, x + 7, 176, BROWN[0])
    for y in (152, 166):
        s.rect(-39, y, 40, y + 2, BROWN[0])

    left = s.poly([(-180, 0), (-38, 0), (-34, 174), (-180, 186)])
    right = s.poly([(39, 0), (180, 0), (180, 186), (35, 174)])
    bricks(s, left, DUSK[3], DUSK[4], rng)
    bricks(s, right, DUSK[2], DUSK[3], rng)
    s.fill(left & ~np.roll(left, -2, axis=1), DUSK[5])
    s.fill(right & ~np.roll(right, 1, axis=1), DUSK[1])
    for x, y, lit, watcher in (
        (-61, 92, True, True),
        (-61, 48, False, False),
        (-61, 8, True, False),
        (-104, 48, True, False),
        (-104, 8, False, False),
        (-104, 92, False, False),
        (-148, 92, True, False),
        (-148, 48, False, False),
        (-148, 8, True, False),
    ):
        lit_window(s, x, y, 14, 18, lit, watcher)
    for x, y, lit in (
        (49, 78, False),
        (49, 120, True),
        (49, 34, True),
        (92, 34, False),
        (92, 78, True),
        (136, 34, True),
        (136, 78, False),
        (136, 120, True),
    ):
        lit_window(s, x, y, 13, 17, lit)
    for y in (60, 104, 146):
        balcony(s, 41, 74, y)
        balcony(s, 126, 180, y)
    for x in (-82, 80):
        s.rect(x, 0, x + 4, 180, DUSK[1])
        s.rect(x, 0, x + 1, 180, DUSK[4])
        for y in range(20, 180, 40):
            s.rect(x - 1, y, x + 5, y + 3, DUSK[1])

    s.rect(-140, 142, -112, 184, DUSK[1])
    s.rect(-138, 144, -114, 184, MINT[0])
    s.rect(-134, 148, -118, 162, BUTTER[2])
    s.rect(-134, 148, -118, 151, BUTTER[3])
    s.rect(-117, 165, -115, 168, BUTTER[3])
    for i, x in enumerate(range(-146, -104, 6)):
        ramp = PINK if i % 2 else CREAM
        s.rect(x, 130, x + 6, 139, ramp[2])
        s.rect(x, 139, x + 6, 141, ramp[1])
    s.rect(-140, 114, -110, 127, DUSK[1])
    s.pattern(FISH, -130, 117, BUTTER[3])
    s.rect(90, 132, 122, 182, DUSK[1])
    for y in range(134, 182, 4):
        s.rect(92, y, 120, y + 3, DUSK[4])
        s.rect(92, y + 2, 120, y + 3, DUSK[3])
    s.rect(51, 154, 63, 168, CREAM[1])
    s.pattern(PAW, 54, 157, PINK[1])

    line = {x: round(131 + 5 * math.sin(math.pi * (x + 38) / 77)) for x in range(-38, 39)}
    for x, y in line.items():
        s.rect(x, y, x + 1, y + 1, DUSK[1])
    for x, ramp, sock in ((-33, MINT, False), (-20, PINK, True), (15, CREAM, False), (29, BUTTER, True)):
        washing(s, x, line[x], ramp, sock)

    ground = s.poly([(-180, 184), (-34, 173), (35, 173), (180, 184), (180, 256), (-180, 256)])
    s.fill(ground, DUSK[3])
    s.fill(ground & ~np.roll(ground, 2, axis=0), DUSK[2])
    for i, y in enumerate((177, 181, 186, 192, 199, 207, 216, 226, 238, 250)):
        for x in range(-180 + (i % 2) * 7, 180, 13 + i):
            if rng.random() < 0.66:
                s.fill(ground & (s.y == y) & (s.x >= x) & (s.x < x + 6 + i // 2), DUSK[2])
    s.brighten(ground & s.disc(0, 203, 62, 17))
    s.brighten(ground & s.disc(0, 202, 45, 11))
    s.brighten((left | right | ground) & s.disc(-46, 146, 17, 20))
    s.brighten((left | right) & s.disc(-46, 146, 10, 12))
    s.rect(-50, 138, -42, 140, DUSK[0])
    s.rect(-49, 140, -43, 146, BUTTER[3])
    s.rect(-48, 141, -45, 144, BUTTER[4])
    s.rect(-50, 146, -42, 147, DUSK[0])
    s.fill(s.disc(0, 203, 33, 3.4), DUSK[2])
    s.put(cardboard_box(), 0, SEAT + 19)
    return s


def alley_front():
    s = Layer()
    s.put(dustbin(), -70, 217)
    s.put(rubbish_bag(), -90, 220)
    s.put(crate(), 72, 218)
    s.put(crate(18, 13), 75, 201)
    s.put(flowerpot(), 104, 226)
    s.put(crate(30, 23), -128, 230)
    s.put(flowerpot(), -152, 224)
    s.put(dustbin(), 142, 226)
    return s
