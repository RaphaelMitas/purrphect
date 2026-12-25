import numpy as np

from palette import HALL, RAMPS
from props import cushion, lantern
from scene import SEAT, Layer

BUTTER, PINK, MINT, CREAM, LAVENDER = (RAMPS[name] for name in ("butter", "pink", "mint", "cream", "lavender"))

PAW = """
..#..#..
.##..##.
.##..##.
#......#
##.##.##
#.####.#
..####..
.######.
.##..##."""


def column(layer, x, width, top, base):
    layer.rect(x, top, x + width, base, HALL[4])
    layer.rect(x, top, x + 3, base, HALL[6])
    layer.rect(x + 3, top, x + 5, base, HALL[5])
    layer.rect(x + width - 5, top, x + width, base, HALL[3])
    for groove in range(x + 8, x + width - 5, 4):
        layer.rect(groove, top + 8, groove + 1, base - 8, HALL[3])
    for y0, y1, grow in ((top - 4, top + 5, 3), (base - 7, base, 3), (base - 3, base, 5)):
        layer.rect(x - grow, y0, x + width + grow, y1, BUTTER[1])
        layer.rect(x - grow, y0, x + width + grow, y0 + 2, BUTTER[3])
        layer.rect(x - grow, y1 - 1, x + width + grow, y1, BUTTER[0])
    ears = layer.poly([(x - 3, top - 4), (x - 3, top - 12), (x + 5, top - 4)]) | layer.poly(
        [(x + width - 5, top - 4), (x + width + 3, top - 12), (x + width + 3, top - 4)]
    )
    layer.fill(ears, BUTTER[2])


def banner(layer, x, top, length, ramp):
    width = 22
    cloth = layer.poly(
        [(x, top), (x + width, top), (x + width, top + length), (x + width / 2, top + length - 8), (x, top + length)]
    )
    layer.fill(cloth, ramp[2])
    layer.fill(cloth & (layer.x < x + 3), ramp[3])
    layer.fill(cloth & (layer.x > x + width - 5), ramp[1])
    layer.fill(cloth & ~np.roll(cloth, -2, axis=0), BUTTER[2])
    layer.pattern(PAW, x + 7, top + length // 2 - 8, CREAM[2])
    layer.rect(x - 3, top - 2, x + width + 3, top + 1, BUTTER[1])


def hall_back():
    s = Layer(HALL)
    s.rect(-180, 0, 180, 174, HALL[2])
    for y in range(0, 174, 16):
        for x in range(-180 + (y // 16 % 2) * 8, 180, 16):
            s.rect(x + 7, y + 6, x + 9, y + 10, HALL[3])
            s.rect(x + 6, y + 7, x + 10, y + 9, HALL[3])
    arch = s.poly([(-44, 174), (-44, 78), (-40, 52), (-30, 62), (0, 70), (30, 62), (40, 52), (44, 78), (44, 174)], 1)
    s.fill(np.roll(arch, -4, axis=0) | np.roll(arch, 4, axis=1) | np.roll(arch, -4, axis=1), BUTTER[0])
    s.fill(np.roll(arch, -3, axis=0) | np.roll(arch, 3, axis=1) | np.roll(arch, -3, axis=1), BUTTER[2])
    s.fill(arch, HALL[4])
    for i in range(0, 20, 2):
        a, b = (np.pi * (1 + (i + k) / 20) for k in (0, 1))
        far = lambda angle: (220 * np.cos(angle), 170 + 220 * np.sin(angle))
        s.fill(arch & s.poly([(0, 170), far(a), far(b)]), HALL[5])
    s.fill(arch & s.disc(0, 170, 40), HALL[6])
    s.fill(arch & s.disc(0, 170, 27), HALL[7])
    for x in (-172, -112, -72, 52, 92, 152):
        column(s, x, 20, 44, 176)
    for x, ramp in ((-143, MINT), (123, PINK)):
        banner(s, x, 52, 62, ramp)
    s.rect(-180, 0, 180, 24, HALL[1])
    s.rect(-180, 24, 180, 28, BUTTER[1])
    s.rect(-180, 24, 180, 25, BUTTER[3])
    s.rect(-180, 28, 180, 30, HALL[0])

    s.rect(-180, 174, 180, 256, HALL[3])
    s.rect(-180, 174, 180, 176, HALL[1])
    s.tiles(174, HALL[4])
    carpet = s.poly([(-40, 176), (40, 176), (84, 256), (-84, 256)])
    s.fill(carpet, PINK[0])
    s.fill(s.poly([(-37, 176), (37, 176), (79, 256), (-79, 256)]), BUTTER[1])
    s.fill(s.poly([(-35, 176), (35, 176), (76, 256), (-76, 256)]), PINK[1])

    for x, base, width, ramp in (
        (-58, 186, 40, "mint"),
        (58, 186, 40, "lavender"),
        (-62, 177, 34, "butter"),
        (61, 177, 34, "pink"),
        (-59, 168, 26, "pink"),
        (60, 168, 26, "mint"),
        (-132, 192, 44, "lavender"),
        (-130, 183, 36, "pink"),
        (-133, 174, 28, "butter"),
        (134, 192, 44, "butter"),
        (131, 183, 36, "mint"),
        (134, 174, 28, "lavender"),
    ):
        s.put(cushion(width, 9, ramp, tassels=False), x, base)
    s.fill(s.disc(0, SEAT + 19, 44, 4), PINK[0])
    s.put(cushion(80, 9, "lavender"), 0, SEAT + 19)
    s.put(cushion(68, 9, "mint"), 1, SEAT + 11)
    s.put(cushion(56, 9, "pink"), 0, SEAT + 4)
    return s


def hall_front():
    s = Layer()
    s.put(lantern(), -72, 218)
    s.put(lantern("pink"), 72, 218)
    s.put(cushion(40, 11, "mint"), -112, 228)
    s.put(cushion(34, 10, "butter"), -110, 216)
    s.put(cushion(44, 11, "lavender"), 118, 230)
    s.put(lantern(), 156, 226)
    s.put(lantern("pink"), -156, 226)
    return s
