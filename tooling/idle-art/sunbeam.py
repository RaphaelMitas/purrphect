import numpy as np
from PIL import Image

from canvas import Frame, rasterise
from palette import RAMPS, rgb

BUTTER = RAMPS["butter"]
BEAM_MS = (260,) * 8
SMALL = {"half": 38, "deep": 8, "below": 20, "tall": 186, "motes": 24}
LARGE = {"half": 60, "deep": 10, "below": 5, "tall": 206, "motes": 36}
SLANT = 0.42


class Light:
    def __init__(self, size):
        self.size = size
        self.left = round(size["half"] + size["tall"] * SLANT) + 4
        self.width = self.left + size["half"] + 6
        self.foot = size["tall"]
        self.height = self.foot + size["below"] + size["deep"] + 3
        self.pixels = np.zeros((self.height, self.width, 4), np.uint8)
        ys, xs = np.mgrid[0 : self.height, 0 : self.width]
        self.x, self.y = xs + 0.5 - self.left, self.foot - ys - 0.5

    def lay(self, mask, color, strength):
        self.pixels[mask] = (*rgb(color), round(255 * strength))

    def poly(self, points):
        return rasterise(
            self.width,
            self.height,
            lambda d, k: d.polygon([((self.left + x) * k, (self.foot - y) * k) for x, y in points], fill=255),
            4,
        )

    def patch(self, grow=0):
        half, deep = self.size["half"] + grow, self.size["deep"] + grow * 0.3
        return (self.x / half) ** 2 + ((self.y + self.size["below"]) / deep) ** 2 < 1

    def frame(self):
        return Frame(Image.fromarray(self.pixels), (self.left, self.foot))


def floor_patch(size):
    light = Light(size)
    light.lay(light.patch(), BUTTER[2], 0.34)
    light.lay(light.patch(-5), BUTTER[2], 0.5)
    light.lay(light.patch(-13), BUTTER[3], 0.58)
    return light.frame()


def beam(size, step):
    light = Light(size)
    half, tall = size["half"], size["tall"]
    breath = (0, 1, 1, 2, 2, 1, 1, 0)[step]
    lean, below = tall * SLANT, size["below"]
    for near, strength in ((1.0, 0.17), (0.62, 0.27)):
        wide = half * near + (breath if near == 1 else -breath)
        shaft = light.poly([(-wide, -below), (wide, -below), (wide * 0.6 - lean, tall), (-wide * 0.6 - lean, tall)])
        foot = light.patch(wide - half) & (light.y < -below)
        light.lay(shaft | foot, BUTTER[2], strength)
    rng = np.random.default_rng(31)
    for i in range(size["motes"]):
        across, start, low = rng.uniform(-0.82, 0.82), rng.uniform(), rng.uniform(-8, 96)
        turn = step / len(BEAM_MS)
        along = (start + turn) % 1
        y = low + 14 * (1 - along)
        wide = half * (1 - 0.4 * y / tall)
        x = across * wide - y * SLANT + 1.6 * np.sin(2 * np.pi * (turn + start))
        row, column = light.foot - round(y) - 1, light.left + round(x)
        fading = along < 0.12 or along > 0.88
        if fading or not (0 <= row < light.height - 1 and 0 <= column < light.width - 1):
            continue
        light.pixels[row, column] = (*rgb(BUTTER[4]), 255)
        if i % 5 == 0:
            light.pixels[row, column + 1] = (*rgb(BUTTER[3]), 255)
            light.pixels[row + 1, column] = (*rgb(BUTTER[3]), 255)
    return light.frame()
