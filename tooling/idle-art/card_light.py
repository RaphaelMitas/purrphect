import numpy as np
from PIL import Image

from canvas import Frame, rasterise
from palette import RAMPS, WHITE, rgb

CARD_MIDDLE = 38
BUTTER, LAVENDER, PLUM, PINK = (RAMPS[name] for name in ("butter", "lavender", "plum", "pink"))
EPIC_MS, EPIC_SHINE_MS = (60, 70, 90, 110), (180,) * 4
LEGENDARY_MS, LEGENDARY_SHINE_MS = (70, 60, 70, 90, 110, 130), (170,) * 6
HEART = """
.##.##.
#######
#######
.#####.
..###..
...#..."""
STAR = """
...#...
...#...
..###..
#######
..###..
...#...
...#..."""
PAW = """
.#..#.
.#..#.
#.##.#
.####.
.####."""


class Glow:
    def __init__(self, size):
        self.size, self.middle = size, size // 2
        self.pixels = np.zeros((size, size, 4), np.uint8)
        ys, xs = np.mgrid[0:size, 0:size]
        self.x, self.y = xs + 0.5 - self.middle, self.middle - ys - 0.5

    def fill(self, mask, color):
        self.pixels[mask] = (*rgb(color), 255)

    def poly(self, points, color):
        middle = self.middle
        self.fill(
            rasterise(
                self.size,
                self.size,
                lambda d, k: d.polygon([((middle + x) * k, (middle - y) * k) for x, y in points], fill=255),
                4,
            ),
            color,
        )

    def beams(self, count, reach, turn, wide, color):
        phase = (np.arctan2(self.y, self.x) / (2 * np.pi) * count + turn) % count
        longer = np.where(phase.astype(int) % 2 == 0, reach, reach * 0.84)
        self.fill((phase % 1 < wide) & (np.hypot(self.x, self.y) < longer), color)

    def ring(self, radius, width, color):
        distance = np.hypot(self.x, self.y)
        self.fill((distance < radius) & (distance > radius - width), color)

    def cat(self, half, color):
        wide = half * 1.12
        for side in (-1, 1):
            ear = [(1, 0), (0.98, 1.24), (0.9, 1.3), (0.14, 0.66)]
            self.poly([(side * wide * x, half * y) for x, y in ear], color)
        self.fill((np.abs(self.x) / wide) ** 3 + (np.abs(self.y + half * 0.08) / (half * 0.94)) ** 2.8 < 1, color)

    def ears(self, half, color):
        for side in (-1, 1):
            inner = [(0.9, 0.72), (0.9, 1.1), (0.86, 1.12), (0.5, 0.8)]
            self.poly([(side * half * 1.12 * x, half * y) for x, y in inner], color)

    def arch(self, half, color):
        top = half * 1.32 - (self.x / half) ** 2 * half * 0.52
        self.fill((np.abs(self.x) < half) & (self.y < top) & (self.y > -half * 1.2 + np.abs(self.x) * 0.24), color)

    def stamp(self, art, x, y, color):
        for down, row in enumerate(art.strip("\n").split("\n")):
            for across, key in enumerate(row):
                line, column = self.middle - round(y) + down - 3, self.middle + round(x) + across - 3
                if key == "#" and 0 <= line < self.size and 0 <= column < self.size:
                    self.pixels[line, column] = (*rgb(color), 255)

    def motes(self, count, near, far, step, steps, seed, arts, colors):
        rng = np.random.default_rng(seed)
        for i in range(count):
            angle = 2 * np.pi * (i + rng.uniform(-0.3, 0.3)) / count
            along = (rng.uniform() + step / steps) % 1
            reach = near + (far - near) * along
            self.stamp(arts[i % len(arts)], np.cos(angle) * reach, np.sin(angle) * reach, colors[i % len(colors)])

    def frame(self):
        return Frame(Image.fromarray(self.pixels), (self.middle, self.middle + CARD_MIDDLE))


def epic_halo(step):
    glow = Glow(184)
    glow.beams(16, 90, step / 4 * 2, 0.5, PLUM[2])
    for half, color in ((58 + step % 2, LAVENDER[1]), (54, LAVENDER[2]), (48, LAVENDER[3]), (41, LAVENDER[4])):
        glow.arch(half, color)
    glow.motes(8, 60, 88, step, 4, 3, (STAR,), (LAVENDER[4], BUTTER[3]))
    return glow.frame()


def epic_burst():
    frames = []
    for half, ring in ((36, 0), (50, 66), (62, 84)):
        glow = Glow(184)
        if ring:
            glow.beams(16, ring, 0, 0.5, PLUM[3])
        glow.arch(half, LAVENDER[2])
        glow.arch(half - 4, LAVENDER[4])
        glow.arch(half - 9, WHITE)
        frames.append(glow.frame())
    glow = Glow(184)
    glow.pixels = np.array(epic_halo(0).image)
    glow.ring(90, 2, LAVENDER[2])
    return [*frames, glow.frame()]


def legendary_halo(step):
    glow = Glow(280)
    glow.beams(24, 138, step / 6 * 2, 0.5, PLUM[2])
    glow.beams(24, 120, step / 6 * 2 - 0.12, 0.26, PLUM[3])
    sway = (0, 1, 2, 2, 1, 0)[step]
    layers = ((86, BUTTER[1]), (81, BUTTER[2]), (74, BUTTER[3]), (65, BUTTER[4]))
    for half, color in layers:
        glow.cat(half + sway, color)
    glow.ears(81 + sway, PINK[3])
    glow.motes(18, 86, 134, step, 6, 11, (STAR, HEART, STAR, PAW), (WHITE, PINK[3], BUTTER[4], LAVENDER[4]))
    return glow.frame()


def legendary_burst():
    frames = []
    for half, reach in ((34, 0), (52, 74), (74, 110), (94, 138)):
        glow = Glow(280)
        if reach:
            glow.beams(24, reach, 0, 0.5, BUTTER[1])
            glow.beams(24, reach * 0.9, -0.1, 0.3, BUTTER[3])
        glow.cat(half, BUTTER[2])
        glow.cat(half - 5, BUTTER[4])
        glow.cat(half - 11, WHITE)
        frames.append(glow.frame())
    for ring, step in ((124, 0), (137, 1)):
        glow = Glow(280)
        glow.pixels = np.array(legendary_halo(step).image)
        glow.ring(ring, 4 - 2 * step, BUTTER[4])
        frames.append(glow.frame())
    return frames
