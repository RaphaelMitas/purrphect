import numpy as np
from PIL import Image

from canvas import OUTLINE, Sprite, scaled
from cat import Pose, head
from forms import TOAST
from palette import RAMPS, WHITE, rgb

SIZE = 1024
MINT, PLUM = RAMPS["mint"], RAMPS["plum"]


def portrait(whiskered=True):
    s = Sprite(44, 34, 4)
    head(s, 0, 0, 15, 17, 8, Pose(), eye="kitten", cap="mark", whiskered=whiskered)
    return s


def centred(size, image, factor, lift=0):
    canvas = Image.new("RGBA", (size, size))
    cropped = scaled(image.crop(image.getbbox()), factor)
    canvas.paste(cropped, ((size - cropped.width) // 2, (size - cropped.height) // 2 - lift), cropped)
    return canvas


def rays(base, light):
    ys, xs = np.mgrid[0:64, 0:64]
    turn = np.arctan2(ys - 31.5, xs - 31.5) / (2 * np.pi) * 12 + 0.25
    pixels = np.where((turn % 1 < 0.5)[..., None], rgb(light), rgb(base)).astype(np.uint8)
    return Image.fromarray(pixels).resize((SIZE, SIZE), Image.NEAREST)


def on_background(background):
    face = centred(SIZE, portrait(whiskered=False).frame(TOAST).image, 25)
    background.paste(face, (0, 0), face)
    return background


def monochrome():
    s = portrait(whiskered=False)
    features = np.isin(s.material, ("iris", "mouth", "nose", "line")) & ((s.tone == OUTLINE) | (s.material == "nose"))
    pixels = np.zeros((s.height, s.width, 4), np.uint8)
    pixels[s.filled & ~features] = (*rgb(WHITE), 255)
    return centred(SIZE, Image.fromarray(pixels), 16)


def favicon():
    return centred(48, portrait(whiskered=False).frame(TOAST).image, 1).copy()


APP_ICONS = {
    "icon": lambda: on_background(rays(MINT[2], MINT[3])),
    "icon-dark": lambda: on_background(rays(PLUM[0], PLUM[1])),
    "android-icon-background": lambda: rays(MINT[2], MINT[3]),
    "android-icon-foreground": lambda: centred(SIZE, portrait(whiskered=False).frame(TOAST).image, 16),
    "android-icon-monochrome": monochrome,
    "splash-icon": lambda: centred(SIZE, portrait().frame(TOAST).image, 22),
    "favicon": favicon,
}
