import numpy as np
from PIL import Image

from canvas import rasterise, rounded
from palette import rgb

WIDTH, HEIGHT = 360, 256
CENTRE = WIDTH // 2
SEAT, VIEW_BOTTOM = 184, 219


class Layer:
    def __init__(self, tints=(), width=WIDTH, height=HEIGHT):
        self.pixels = np.zeros((height, width, 4), np.uint8)
        ys, xs = np.mgrid[0:height, 0:width]
        self.centre = width // 2
        self.x, self.y = xs - self.centre, ys
        self.brighter = {rgb(dark): rgb(light) for dark, light in zip(tints, tints[1:])}

    def fill(self, mask, color):
        self.pixels[mask] = (*rgb(color), 255)

    def rect(self, x0, y0, x1, y1, color):
        self.fill((self.x >= x0) & (self.x < x1) & (self.y >= y0) & (self.y < y1), color)

    def poly(self, points, smooth=0):
        height, width = self.x.shape
        outline = rounded([(x + self.centre, y) for x, y in points], smooth)
        return rasterise(width, height, lambda d, k: d.polygon([(x * k, y * k) for x, y in outline], fill=255), 4)

    def disc(self, x, y, rx, ry=None):
        return ((self.x + 0.5 - x) / rx) ** 2 + ((self.y + 0.5 - y) / (ry or rx)) ** 2 <= 1

    def brighten(self, mask):
        before = self.pixels.copy()
        for dark, light in self.brighter.items():
            self.pixels[(before[..., :3] == dark).all(axis=2) & (before[..., 3] > 0) & mask, :3] = light

    def pattern(self, art, x, y, color):
        for down, row in enumerate(art.strip("\n").split("\n")):
            for across, key in enumerate(row):
                if key == "#":
                    self.rect(x + across, y + down, x + across + 1, y + down + 1, color)

    def put(self, frame, x, base):
        image, (ax, ay) = frame.image, frame.anchor
        whole = Image.fromarray(self.pixels)
        whole.paste(image, (self.centre + x - ax, base - ay), image)
        self.pixels = np.array(whole)

    def tiles(self, top, color):
        depth = 46 / np.maximum(self.y - top + 14, 1)
        checks = np.floor((self.x + 0.5) * depth / 26 + 100) + np.floor(depth * 5.4)
        steep = np.abs(self.x) * depth > 150
        self.fill((self.y >= top + 6) & (checks % 2 == 0) & ~steep, color)

    def image(self):
        return Image.fromarray(self.pixels)
