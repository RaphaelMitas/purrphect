import math

import numpy as np

from canvas import Sprite
from palette import RAMPS, TEAL
from props import chimney, crate, flowerpot
from scene import SEAT, Layer

BUTTER, PINK, MINT, CREAM, BROWN, TOAST = (
    RAMPS[name] for name in ("butter", "pink", "mint", "cream", "brown", "toast")
)


def skyline(layer, rng, base, low, high, tone, window, chance):
    x = -180
    while x < 180:
        width, top = int(rng.integers(14, 30)), int(rng.integers(low, high))
        layer.rect(x, top, x + width, base, TEAL[tone])
        if rng.random() < 0.4:
            for side in (0, width - 5):
                layer.fill(
                    layer.poly([(x + side, top), (x + side + (0 if side == 0 else 5), top - 6), (x + side + 5, top)]),
                    TEAL[tone],
                )
        elif rng.random() < 0.5:
            layer.rect(x + width // 2, top - 9, x + width // 2 + 1, top, TEAL[tone])
        for wy in range(top + 4, base - 4, 6):
            for wx in range(x + 3, x + width - 3, 5):
                if rng.random() < chance:
                    layer.rect(wx, wy, wx + 2, wy + 3, window)
        x += width + int(rng.integers(0, 3))


def water_tower():
    s = Sprite(50, 80, 2)
    for x in (-13, 0, 13):
        s.part(s.poly([(x - 1, 0), (x + 1, 0), (x * 0.8 + 1, 32), (x * 0.8 - 1, 32)], 0), "brown", tone=1)
    s.part(s.poly([(-16, 30), (16, 30), (16, 58), (-16, 58)], 0), "brown", radius=13)
    for y in (36, 45, 53):
        for x in range(-16, 16):
            s.dot(x, y, "brown", 0)
    s.part(s.poly([(-19, 57), (19, 57), (0, 74)], 0), "brown", radius=9)
    return s.frame()


def rooftop_back():
    s = Layer(TEAL)
    rng = np.random.default_rng(12)
    for y0, y1, tone in ((0, 74, 0), (74, 108, 1), (108, 134, 2), (134, 180, 3)):
        s.rect(-180, y0, 180, y1, TEAL[tone])
    for _ in range(90):
        x, y = int(rng.integers(-180, 180)), int(rng.integers(0, 112))
        s.rect(x, y, x + 1, y + 1, TEAL[6 if rng.random() < 0.3 else 4])
    s.brighten(s.disc(52, 112, 31))
    s.fill(s.disc(52, 112, 22), CREAM[1])
    s.fill(s.disc(51, 111, 21), BUTTER[4])
    s.fill(s.disc(56, 116, 19) & s.disc(51, 111, 21), BUTTER[3])
    for x, y, r in ((45, 105, 4), (57, 112, 3), (47, 120, 2.6), (60, 101, 2)):
        s.fill(s.disc(x, y, r), BUTTER[2])
    for x, y, width in ((-60, 96, 46), (30, 126, 54), (-150, 60, 60), (96, 50, 64), (-20, 50, 40)):
        cloud = s.poly(
            [
                (x, y),
                (x + width * 0.2, y - 5),
                (x + width * 0.45, y - 3),
                (x + width * 0.7, y - 7),
                (x + width, y),
                (x + width, y + 3),
                (x, y + 3),
            ],
            2,
        )
        s.brighten(cloud)
    skyline(s, rng, 186, 130, 150, 2, TEAL[4], 0.30)
    skyline(s, rng, 186, 142, 166, 1, BUTTER[1], 0.22)
    s.put(water_tower(), -104, 182)
    s.put(chimney(26, 46), 112, 184)
    s.put(chimney(18, 30), 136, 186)

    roof = s.poly([(-180, 180), (180, 180), (180, 256), (-180, 256)])
    s.fill(roof, TOAST[1])
    for row, y in enumerate(range(180, 256, 9)):
        depth = 1 + row * 0.10
        for x in range(-200, 200, 12):
            left = round((x + (row % 2) * 6) * depth)
            tile = (s.x > left) & (s.x < left + 12 * depth) & (s.y >= y)
            curve = y + 9 - np.abs((s.x - left) / (6 * depth) - 1) ** 2 * 3
            s.fill(roof & tile & (s.y < curve), TOAST[1])
            s.fill(roof & tile & (np.abs(s.y - curve) < 1), TOAST[0])
            s.fill(roof & tile & (s.y == y + 2) & (s.x < left + 6 * depth) & (s.x > left + 2), TOAST[2])
    s.rect(-180, 176, 180, 180, TOAST[2])
    s.rect(-180, 176, 180, 177, TOAST[3])
    s.rect(-180, 180, 180, 181, TOAST[0])

    cable = lambda x: 134 + 10 * math.cos(x / 180 * math.pi * 3)
    for x in range(-180, 180):
        s.rect(x, round(cable(x)), x + 1, round(cable(x)) + 1, TEAL[0])
    for i, x in enumerate(range(-174, 180, 13)):
        if abs(x) < 22:
            continue
        ramp = (BUTTER, PINK, MINT)[i % 3]
        y = round(cable(x)) + 1
        s.rect(x - 1, y, x + 2, y + 1, TEAL[0])
        s.rect(x - 1, y + 1, x + 2, y + 4, ramp[2])
        s.rect(x - 1, y + 1, x, y + 3, ramp[4])

    s.rect(-31, SEAT + 2, 31, SEAT + 19, BROWN[1])
    s.rect(-31, SEAT + 2, -29, SEAT + 19, BROWN[3])
    s.rect(27, SEAT + 2, 31, SEAT + 19, BROWN[0])
    for i, y in enumerate(range(SEAT + 4, SEAT + 19, 5)):
        for x in range(-30 + (i % 2) * 4, 28, 9):
            s.rect(x, y, x + 8, y + 4, BROWN[2])
    for edge, tone in ((36, 0), (35, 3)):
        s.rect(-edge, SEAT - 5 + (edge == 35), edge, SEAT + 5 - (edge == 35), BROWN[tone])
    s.rect(-35, SEAT + 1, 35, SEAT + 4, BROWN[2])
    for i, x in enumerate(range(-28, 28, 7)):
        ramp = (PINK, CREAM)[i % 2]
        s.rect(x, SEAT - 5, x + 7, SEAT + 7, ramp[2])
        s.rect(x, SEAT + 5, x + 7, SEAT + 7, ramp[1])
        s.rect(x + 1, SEAT + 7, x + 3, SEAT + 9, ramp[1])
        s.rect(x + 4, SEAT + 7, x + 6, SEAT + 9, ramp[1])
    s.rect(-36, SEAT + 19, 36, SEAT + 21, TOAST[0])
    return s


def rooftop_front():
    s = Layer()
    s.put(chimney(20, 26), -78, 222)
    s.put(flowerpot(), 74, 219)
    s.put(crate(28, 17), 100, 224)
    s.put(flowerpot(), -112, 226)
    s.put(flowerpot(), -136, 232)
    s.put(chimney(24, 34), 150, 232)
    return s
