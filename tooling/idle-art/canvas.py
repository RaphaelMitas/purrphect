from contextlib import contextmanager
from dataclasses import dataclass
from math import ceil

import numpy as np
from PIL import Image, ImageDraw

from palette import RAMPS, rgb

SUPERSAMPLE = 8
LIGHT = np.array([-0.40, 0.70, 0.60]) / np.linalg.norm([-0.40, 0.70, 0.60])
OUTLINE, SHADOW, BASE, LIT, SHINE = range(5)
GILT = 3


@dataclass(frozen=True)
class Frame:
    image: Image.Image
    anchor: tuple[int, int]
    trim: bool = True


def rounded(points, times=2):
    p = np.array(points, float)
    for _ in range(times):
        q = np.roll(p, -1, axis=0)
        p = np.stack([p * 0.75 + q * 0.25, p * 0.25 + q * 0.75], axis=1).reshape(-1, 2)
    return p


def mirror(half):
    return [*half, *((-x, y) for x, y in reversed(half))]


def bezier(controls, count=24):
    points = []
    for t in np.linspace(0, 1, count):
        q = np.array(controls, float)
        while len(q) > 1:
            q = q[:-1] * (1 - t) + q[1:] * t
        points.append((float(q[0][0]), float(q[0][1])))
    return points


def spikes(cx, cy, rx, ry, count, length, start=90):
    points = []
    for i in range(count):
        valley = np.radians(start + 360 * i / count)
        tip = np.radians(start + 360 * (i + 0.5) / count)
        reach = length * (1 + 0.18 * ((i * 5) % 3 - 1))
        points.append((cx + rx * np.cos(valley), cy + ry * np.sin(valley)))
        points += [(cx + (rx + reach) * np.cos(tip), cy + (ry + reach) * np.sin(tip))] * 3
    return points


def neighbours(mask):
    p = np.pad(mask, 1).astype(int)
    return p[:-2, 1:-1] + p[2:, 1:-1] + p[1:-1, :-2] + p[1:-1, 2:]


def grown(mask):
    return mask | (neighbours(mask) > 0)


def shrunk(mask):
    return ~grown(~mask)


def tidy(mask):
    for _ in range(2):
        count = neighbours(mask)
        mask = (mask & (count >= 2)) | (~mask & (count >= 3))
    return mask


def shifted(mask, dx, dy):
    height, width = mask.shape
    out = np.zeros_like(mask)
    ys, xs = np.nonzero(mask)
    ys, xs = ys + dy, xs + dx
    inside = (ys >= 0) & (ys < height) & (xs >= 0) & (xs < width)
    out[ys[inside], xs[inside]] = True
    return out


def distance_to(mask, points):
    ys, xs = np.nonzero(mask)
    nearest = np.full(points[0].shape, np.inf)
    for i in range(0, len(ys), 64):
        d = np.hypot(points[0][..., None] - ys[i : i + 64], points[1][..., None] - xs[i : i + 64])
        nearest = np.minimum(nearest, d.min(axis=-1))
    return nearest


def without_specks(tones, mask):
    height, width = mask.shape
    for _ in range(2):
        p = np.pad(np.where(mask, tones, -9), 1, constant_values=-9)
        around = [p[1 + dy : height + 1 + dy, 1 + dx : width + 1 + dx] for dy in (-1, 0, 1) for dx in (-1, 0, 1)]
        counts = np.stack([sum((a == tone).astype(int) for a in around) for tone in range(5)])
        tones = np.where(mask & (counts.max(axis=0) >= 5), counts.argmax(axis=0), tones)
    return tones


def rasterise(width, height, draw, factor=SUPERSAMPLE):
    image = Image.new("L", (width * factor, height * factor))
    draw(ImageDraw.Draw(image), factor)
    coverage = np.asarray(image, float).reshape(height, factor, width, factor).mean(axis=(1, 3))
    return coverage >= 127.5


class Sprite:
    scale = 1
    beat = 0
    thinnest = 0.7

    def __init__(self, width, height, ground=3):
        if self.scale != 1:
            width, height, ground = (
                ceil(width * self.scale) + 4,
                ceil(height * self.scale) + 3,
                ceil(ground * self.scale) + 1,
            )
        self.width, self.height = width, height
        self.cx, self.ground = width // 2, height - ground
        self.material = np.full((height, width), "", dtype=object)
        self.tone = np.zeros((height, width), int)
        ys, xs = np.mgrid[0:height, 0:width]
        self.x, self.y = xs - self.cx, self.ground - ys
        if self.scale != 1:
            self.x, self.y = self.x / self.scale, self.y / self.scale

    @property
    def filled(self):
        return self.material != ""

    def pixels(self, points):
        return [(self.cx + x * self.scale, self.ground - y * self.scale) for x, y in points]

    def poly(self, points, smooth=2):
        outline = self.pixels(rounded(points, smooth))
        return tidy(
            rasterise(self.width, self.height, lambda d, k: d.polygon([(x * k, y * k) for x, y in outline], fill=255))
        )

    def oval(self, x, y, rx, ry):
        angles = np.linspace(0, 2 * np.pi, 48, endpoint=False)
        return self.poly([(x + rx * np.cos(a), y + ry * np.sin(a)) for a in angles], 0)

    def tube(self, points, radii):
        path = np.array(self.pixels(points), float)
        if self.scale != 1:
            radii = [max(self.thinnest, radius * self.scale) for radius in radii]
        radii = np.interp(np.linspace(0, 1, len(path)), np.linspace(0, 1, len(radii)), radii)

        def draw(d, k):
            for (x0, y0), (x1, y1), r0, r1 in zip(path, path[1:], radii, radii[1:]):
                steps = max(2, int(np.hypot(x1 - x0, y1 - y0) * 4))
                for t in np.linspace(0, 1, steps):
                    x, y, r = (x0 + (x1 - x0) * t) * k, (y0 + (y1 - y0) * t) * k, (r0 + (r1 - r0) * t) * k
                    d.ellipse((x - r, y - r, x + r, y + r), fill=255)

        return tidy(rasterise(self.width, self.height, draw))

    def bands(self, curve, fractions, width=9.0, thickness=0.9):
        mask = np.zeros((self.height, self.width), bool)
        path = np.array(curve)
        for fraction in fractions:
            i = min(len(path) - 2, int(fraction * (len(path) - 1)))
            along = path[i + 1] - path[i]
            across = np.array([-along[1], along[0]]) / np.hypot(*along) * width
            mask |= self.tube([path[i] - across, path[i] + across], [thickness])
        return mask

    def shade(self, mask, radius):
        ys, xs = np.nonzero(mask)
        tones = np.full(mask.shape, BASE)
        padded = np.pad(mask, 2)
        edge = grown(padded) & ~padded
        distance = distance_to(edge, (ys + 2, xs + 2)) - 0.5
        radius = min(radius, distance.max() + 0.5)
        dome = np.zeros(padded.shape)
        dome[ys + 2, xs + 2] = radius * np.sqrt(np.maximum(0, 1 - (1 - np.minimum(distance, radius) / radius) ** 2))
        for _ in range(2):
            dome = (dome + sum(np.roll(dome, step, axis) for axis in (0, 1) for step in (1, -1))) / 5
        dy, dx = (g[2:-2, 2:-2] for g in np.gradient(dome))
        normal = np.stack([-dx, dy, np.ones_like(dx)])
        light = np.tensordot(LIGHT, normal / np.linalg.norm(normal, axis=0), 1)
        tones[light < 0.10] = SHADOW
        tones[light > 0.82] = LIT
        return without_specks(tones, mask)

    def part(self, mask, material, radius=9, line="auto", cast=0, tone=None):
        if not mask.any():
            return mask
        if cast:
            below = shifted(mask, 1, cast) & ~mask & self.filled & (self.tone > SHADOW)
            self.tone[below] = SHADOW
        ring = grown(mask) & ~mask
        if line == "none":
            ring &= ~self.filled
        soft = ring & self.filled & ((line == "soft") | ((line == "auto") & (self.material == material)))
        self.material[ring] = material
        self.tone[ring] = OUTLINE
        self.tone[soft] = SHADOW
        self.material[mask] = material
        self.tone[mask] = self.shade(mask, radius)[mask] if tone is None else tone
        return mask

    def paint(self, mask, material, tone=None):
        target = mask & self.filled & (self.tone > OUTLINE)
        self.material[target] = material
        if tone is not None:
            self.tone[target] = tone

    def dot(self, x, y, material, tone, only_inside=False):
        self.pixel(round(x * self.scale), round(y * self.scale), material, tone, only_inside)

    def pixel(self, x, y, material, tone, only_inside=False):
        column, row = self.cx + x, self.ground - y
        if not (0 <= column < self.width and 0 <= row < self.height):
            return
        if not only_inside or self.material[row, column] != "":
            self.material[row, column], self.tone[row, column] = material, tone

    def grid(self, art, x, y, legend):
        for down, row in enumerate(art.strip("\n").split("\n")):
            for across, key in enumerate(row):
                if key in legend:
                    self.dot(x + across, y - down, *legend[key])

    def whole(self, art, x, y, legend):
        rows = art.strip("\n").split("\n")
        middle, bottom = round((x + len(rows[0]) / 2) * self.scale), round((y - len(rows) + 1) * self.scale)
        for down, row in enumerate(rows):
            for across, key in enumerate(row):
                if key in legend:
                    self.pixel(middle - len(row) // 2 + across, bottom + len(rows) - 1 - down, *legend[key])

    def match_outline(self):
        inside = self.filled & (self.tone > OUTLINE)
        border = self.filled & (self.tone == OUTLINE) & grown(~self.filled)
        matched = self.material.copy()
        for row, column in zip(*np.nonzero(border)):
            window = np.s_[max(0, row - 1) : row + 2, max(0, column - 1) : column + 2]
            near = list(self.material[window][inside[window]])
            if near:
                matched[row, column] = max(sorted(set(near)), key=near.count)
        self.material = matched

    def frame(self, colors=None):
        colors = colors or {}
        out = np.zeros((self.height, self.width, 4), np.uint8)
        for row, column in zip(*np.nonzero(self.filled)):
            name = self.material[row, column]
            out[row, column] = (*rgb(RAMPS[colors.get(name, name)][self.tone[row, column]]), 255)
        return Frame(Image.fromarray(out), (self.cx, self.ground))


@contextmanager
def drawn_at(scale, beat=0):
    before = Sprite.scale, Sprite.beat
    Sprite.scale, Sprite.beat = scale, beat
    try:
        yield
    finally:
        Sprite.scale, Sprite.beat = before


def scaled(image, factor):
    return image.resize((image.width * factor, image.height * factor), Image.NEAREST)


def gilded(frame):
    pixels = np.pad(np.array(frame.image), ((GILT, GILT), (GILT, GILT), (0, 0)))
    covered = pixels[..., 3] > 0
    for tone in (LIT, BASE, OUTLINE):
        rim = grown(covered) & ~covered
        pixels[rim] = (*rgb(RAMPS["butter"][tone]), 255)
        covered |= rim
    return Frame(Image.fromarray(pixels), (frame.anchor[0] + GILT, frame.anchor[1] + GILT))
