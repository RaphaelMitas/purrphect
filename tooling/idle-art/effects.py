import numpy as np
from PIL import Image

from canvas import (
    BASE,
    LIT,
    SHADOW,
    SHINE,
    Frame,
    Sprite,
    distance_to,
    grown,
    shrunk,
    spikes,
    tidy,
)
from cat import Pose
from palette import RAMPS, WHITE, rgb

SIZE, FOOT = 208, 176
BUTTER = RAMPS["butter"]


def spread(frame):
    out = np.zeros((SIZE, SIZE, 4), np.uint8)
    left, top = SIZE // 2 - frame.anchor[0], FOOT - frame.anchor[1]
    out[top : top + frame.image.height, left : left + frame.image.width] = np.asarray(frame.image)
    return out


def framed(pixels):
    return Frame(Image.fromarray(pixels), (SIZE // 2, FOOT))


def connected(mask):
    label = np.zeros(mask.shape, int)
    count = 0
    for start in zip(*np.nonzero(mask)):
        if label[start]:
            continue
        count += 1
        label[start] = count
        todo = [start]
        while todo:
            y, x = todo.pop()
            for near in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                if mask[near] and not label[near]:
                    label[near] = count
                    todo.append(near)
    return label


def body_mask(frame):
    whole = spread(frame)[..., 3] > 0
    label = connected(shrunk(shrunk(whole)))
    largest = np.bincount(label[label > 0]).argmax()
    return tidy(grown(grown(label == largest)) & whole)


def painted(mask, colors):
    out = np.zeros((SIZE, SIZE, 4), np.uint8)
    rings = [mask]
    for _ in colors[1:]:
        rings.append(grown(rings[-1]))
    for ring, color in reversed(list(zip(rings, colors))):
        out[ring] = (*rgb(color), 255)
    return out


def silhouette(frame):
    return framed(painted(body_mask(frame), [WHITE]))


def glowing(frame, rings):
    halo = painted(body_mask(frame), [BUTTER[2], *[BUTTER[2]] * (rings - 1), BUTTER[3]])
    cat = spread(frame)
    halo[cat[..., 3] > 0] = cat[cat[..., 3] > 0]
    return framed(halo)


def signed_distance(mask):
    grid = np.mgrid[0:SIZE, 0:SIZE]
    distance = distance_to(grown(mask) & ~mask, grid)
    return np.where(mask, -distance, distance)


def stretched(mask, wide, tall):
    ys, xs = np.mgrid[0:SIZE, 0:SIZE]
    x = np.round((xs + 0.5 - SIZE / 2) / wide + SIZE / 2 - 0.5).astype(int)
    y = np.round(FOOT - (FOOT - ys) / tall).astype(int)
    inside = (x >= 0) & (x < SIZE) & (y >= 0) & (y < SIZE)
    return tidy(mask[np.clip(y, 0, SIZE - 1), np.clip(x, 0, SIZE - 1)] & inside)


EVOLVE_MS = (260, 240, 140, 170, 110, 110, 240, 90, 130, 420, 300)


def evolution(before, after):
    old, new = body_mask(before(Pose())), body_mask(after(Pose()))
    old_distance, new_distance = signed_distance(old), signed_distance(new)
    between = lambda t: tidy(old_distance * (1 - t) + new_distance * t <= 0)
    light, edge, white = BUTTER[3], BUTTER[2], WHITE
    return [
        before(Pose(eyes="half", nod=1)),
        glowing(before(Pose(eyes="shut")), 2),
        framed(painted(old, [light, edge])),
        framed(painted(stretched(old, 1.14, 0.80), [white, light, edge])),
        framed(painted(stretched(between(0.35), 0.90, 1.12), [white, light, edge])),
        framed(painted(between(0.68), [white, white, light, edge])),
        framed(painted(stretched(new, 0.94, 1.05), [white, white, light, edge])),
        framed(painted(new, [white, white, white, light, light])),
        glowing(after(Pose(eyes="shut", breathe=1)), 2),
        after(Pose(eyes="shut", breathe=1, tail=2)),
        after(Pose(eyes="half", breathe=0.5, tail=1, beat=1)),
    ]


class Light:
    def __init__(self, height):
        self.pixels = np.zeros((SIZE, SIZE, 4), np.uint8)
        ys, xs = np.mgrid[0:SIZE, 0:SIZE]
        self.dx, self.dy = xs + 0.5 - SIZE / 2, ys + 0.5 - (FOOT - height)
        self.radius = np.hypot(self.dx, self.dy)

    def rays(self, count, near, far, turn, width, color):
        phase = (np.arctan2(self.dy, self.dx) / (2 * np.pi) * count + turn) % 1
        self.pixels[(phase < width) & (self.radius > near) & (self.radius < far)] = (*rgb(color), 255)
        return self

    def ring(self, radius, width, color):
        self.pixels[(self.radius < radius) & (self.radius > radius - width)] = (*rgb(color), 255)
        return self

    def sparks(self, count, radius, seed):
        rng = np.random.default_rng(seed)
        for i in range(count):
            angle, reach = rng.uniform(0, 2 * np.pi), radius * rng.uniform(0.75, 1.1)
            x, y = np.cos(angle) * reach, np.sin(angle) * reach * 0.9
            ramp = RAMPS[("butter", "mint", "pink", "cream")[i % 4]]
            arms = (np.abs(self.dx - x) < 1.5) & (np.abs(self.dy - y) < 0.5) | (np.abs(self.dx - x) < 0.5) & (
                np.abs(self.dy - y) < 1.5
            )
            self.pixels[arms] = (*rgb(ramp[2]), 255)
            self.pixels[(np.abs(self.dx - x) < 0.5) & (np.abs(self.dy - y) < 0.5)] = (*rgb(ramp[4]), 255)
        return self

    def frame(self):
        return framed(self.pixels)


def evolution_light(low, high, reach):
    return [
        Light(low).sparks(7, low * 1.1, 1).frame(),
        Light(low).sparks(10, low * 1.3, 2).frame(),
        Light(low).ring(low * 1.4, 1.6, BUTTER[2]).frame(),
        Light(low).sparks(12, low * 1.2, 3).frame(),
        Light(low).rays(10, low * 0.7, reach * 0.60, 0.0, 0.22, BUTTER[2]).frame(),
        Light(high).rays(12, high * 0.5, reach * 0.78, 0.3, 0.26, BUTTER[2]).frame(),
        Light(high).rays(14, high * 0.5, reach * 0.92, 0.6, 0.30, BUTTER[3]).frame(),
        Light(high).rays(14, 0, reach, 0.1, 0.5, WHITE).frame(),
        Light(high).ring(reach * 0.84, 4, WHITE).ring(reach * 0.66, 2, BUTTER[3]).frame(),
        Light(high).sparks(26, reach * 0.72, 5).frame(),
        Light(high).sparks(16, reach * 0.84, 6).frame(),
    ]


HEART = """
.##.##.
#######
#######
.#####.
..###..
...#..."""


def sparkle(step):
    s = Sprite(13, 13, 6)
    reach = (1, 3, 5, 2)[step]
    for i in range(1, reach + 1):
        for dx, dy in ((i, 0), (-i, 0), (0, i), (0, -i)):
            s.dot(dx, dy, "butter", LIT if i < 3 else BASE)
    if step < 3:
        s.dot(0, 0, "butter", SHINE)
    return s.frame()


def poof(step):
    s = Sprite(48, 24, 2)
    reach, size = (4, 9, 14, 17, 19)[step], (4, 5, 4.4, 3.4, 2.6)[step]
    for side in (-1, 1):
        s.part(s.oval(side * reach, size, size, size), "cream", radius=4)
        s.part(s.oval(side * reach * 0.5, size + step, size * 0.8, size * 0.8), "cream", radius=4)
    return s.frame()


def burst(step):
    s = Sprite(64, 64, 32)
    near, far = ((3, 9), (8, 18), (15, 26), (23, 30))[step]
    for i in range(8):
        angle = np.pi * i / 4 + np.pi / 8
        for r in range(near, far, 1 if step < 2 else 2):
            s.dot(round(r * np.cos(angle)), round(r * np.sin(angle)), "butter", SHINE if r > far - 4 else LIT)
    return s.frame()


def zoomies(step):
    s = Sprite(120, 56, 2)
    for i, y in enumerate((7, 17, 28, 39)):
        length = 14 + (i * 7 + step * 5) % 12
        start = 32 + (i * 11 + step * 9) % 14
        for side in (-1, 1):
            for x in range(length):
                s.dot(side * (start + x), y, "cream", SHINE)
                if 2 < x < length - 4:
                    s.dot(side * (start + x), y - 1, "cream", SHADOW)
    return s.frame()


def heart():
    s = Sprite(9, 8, 1)
    s.grid(HEART, -3, 6, {"#": ("pink", BASE)})
    s.dot(-2, 5, "pink", SHINE)
    return s.frame()


def star():
    s = Sprite(10, 10, 1)
    s.part(s.poly(spikes(0, 4, 1.6, 1.6, 5, 2.6, start=126), 0), "butter", line="full", tone=LIT)
    return s.frame()


def spark():
    return sparkle(0)


def crumb():
    s = Sprite(6, 6, 1)
    s.part(s.oval(0, 2, 1.3, 1.3), "toast", tone=BASE)
    return s.frame()


EFFECTS = {
    "evolveSmall": (lambda: evolution_light(20, 32, 78), EVOLVE_MS, False),
    "evolveLarge": (lambda: evolution_light(28, 42, 102), EVOLVE_MS, False),
    "sparkle": (lambda: [sparkle(i) for i in range(4)], (90,) * 4, False),
    "poof": (lambda: [poof(i) for i in range(5)], (70,) * 5, False),
    "burst": (lambda: [burst(i) for i in range(4)], (60, 70, 80, 90), False),
    "zoomies": (lambda: [zoomies(i) for i in range(4)], (70,) * 4, True),
}
PARTICLES = {"heart": heart, "star": star, "spark": spark, "crumb": crumb}
