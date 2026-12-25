import numpy as np

from palette import DUSK, RAMPS
from props import cushion, lantern, moon_rock
from scene import SEAT, Layer

BUTTER, PINK, MINT, CREAM, LAVENDER, SKY, STEEL = (
    RAMPS[name] for name in ("butter", "pink", "mint", "cream", "lavender", "sky", "steel")
)


def stars(layer, rng, count, bottom):
    for _ in range(count):
        x, y = int(rng.integers(-180, 180)), int(rng.integers(0, bottom))
        layer.rect(x, y, x + 1, y + 1, (DUSK[4], DUSK[6], "#FFFFFF")[int(rng.integers(3))])


def earth(layer, x, y, r):
    globe, day = layer.disc(x, y, r), layer.disc(x - r * 0.15, y - r * 0.18, r * 0.72)
    layer.fill(layer.disc(x, y, r + 4), DUSK[2])
    layer.fill(layer.disc(x, y, r + 1.4), SKY[4])
    layer.fill(globe, SKY[2])
    layer.fill(day & globe, SKY[3])
    lands = (
        [(-32, -44), (-16, -52), (-2, -44), (-6, -32), (-18, -30), (-20, -18), (-30, -22), (-38, -32)],
        [(20, -38), (40, -30), (52, -12), (46, 6), (32, -2), (28, -16), (16, -24)],
        [(-54, 10), (-36, 4), (-26, 18), (-32, 34), (-48, 30)],
        [(22, 26), (40, 20), (44, 32), (26, 40)],
    )
    for land in lands:
        shape = layer.poly([(x + px * r / 56, y + py * r / 56) for px, py in land], 2) & globe
        layer.fill(shape, MINT[2])
        layer.fill(shape & day, MINT[3])
    for px, py, width in ((-42, -12, 22), (6, -48, 18), (12, 14, 26), (-24, 26, 18)):
        cloud = [
            (px, py),
            (px + 5, py - 3),
            (px + width * 0.6, py - 2),
            (px + width, py),
            (px + width * 0.7, py + 2),
            (px + 4, py + 2),
        ]
        layer.fill(layer.poly([(x + a, y + b) for a, b in cloud], 1) & globe, "#FFFFFF")
    layer.fill(globe & ~layer.disc(x - 7, y - 7, r + 1), SKY[1])


def pillar(layer, x, width, top, base):
    layer.rect(x, top, x + width, base, LAVENDER[2])
    layer.rect(x, top, x + 2, base, LAVENDER[3])
    layer.rect(x + width - 4, top, x + width, base, LAVENDER[1])
    layer.rect(x + 5, top, x + 6, base, LAVENDER[1])
    for y0, y1 in ((top, top + 5), (base - 5, base)):
        layer.rect(x - 2, y0, x + width + 2, y1, LAVENDER[3])
        layer.rect(x - 2, y1 - 1, x + width + 2, y1, LAVENDER[1])
    ears = layer.poly([(x - 2, top), (x - 2, top - 8), (x + 5, top)]) | layer.poly(
        [(x + width - 5, top), (x + width + 2, top - 8), (x + width + 2, top)]
    )
    layer.fill(ears, LAVENDER[3])


def moon_back():
    s = Layer(DUSK)
    rng = np.random.default_rng(9)
    s.rect(-180, 0, 180, 256, DUSK[0])
    s.rect(-180, 120, 180, 200, DUSK[1])
    stars(s, rng, 170, 172)
    earth(s, 0, 126, 56)
    ridge = [(-180, 172), (-140, 164), (-100, 172), (-50, 167), (0, 172), (50, 167), (96, 172), (140, 163), (180, 170)]
    s.fill(s.poly([*ridge, (180, 200), (-180, 200)], 1), STEEL[1])
    s.fill(s.poly([*((x, y + 3) for x, y in ridge), (180, 200), (-180, 200)], 1), STEEL[2])
    for x, y, r in ((-118, 178, 7), (122, 177, 8), (-160, 180, 5)):
        s.fill(s.disc(x, y, r, r * 0.35), STEEL[1])
    s.rect(-180, 28, 180, 44, LAVENDER[1])
    s.rect(-180, 28, 180, 30, LAVENDER[3])
    s.rect(-180, 41, 180, 44, LAVENDER[0])
    for x in range(-178, 180, 10):
        s.rect(x, 33, x + 5, 37, LAVENDER[2])
    s.rect(-180, 0, 180, 28, LAVENDER[0])
    for x in (-176, -126, -76, 62, 112, 162):
        pillar(s, x, 14, 56, 184)
    for x in (-98, 98, -148, 148):
        s.rect(x, 44, x + 1, 62, LAVENDER[0])
        s.put(lantern(), x, 88)

    s.rect(-180, 180, 180, 256, LAVENDER[3])
    s.tiles(180, LAVENDER[4])
    s.rect(-180, 180, 180, 182, LAVENDER[1])
    for y, half in ((187, 58), (195, 68)):
        s.rect(-half, y, half, y + 8, CREAM[1])
        s.rect(-half, y, half, y + 2, CREAM[3])
        s.rect(-half, y + 7, half, y + 8, CREAM[0])
    s.put(cushion(92, 11), 0, SEAT + 7)
    return s


def moon_front():
    s = Layer()
    s.put(moon_rock(30), -78, 219)
    s.put(lantern("mint"), 78, 219)
    s.put(moon_rock(44), 118, 228)
    s.put(lantern("mint"), -116, 226)
    s.put(moon_rock(40), -152, 230)
    s.put(moon_rock(26), 160, 224)
    return s
