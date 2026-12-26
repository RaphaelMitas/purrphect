import numpy as np
from PIL import Image

from canvas import Frame
from palette import DUSK
from props import PAW
from room_kit import BUTTER, CARD, CREAM, HALF, HEIGHT, MINT, PINK, PLUM, SKY, STEEL, TOAST, WIDTH, Room
from rooms import BONE, FISH, MIMI, ROOMS

PEEK_MS = (1900, 130, 700, 1300)
OPENING_MS = (90, 90, 90, 110, 80, 80, 80, 110, 420, 90, 80, 260)
RABBIT = """
.#.#.
.#.#.
.#.#.
#####
#.#.#
#####
.###."""
CRUMB = """
.####.
######
#.##.#
######
.####."""
LETTER = """
########
##....##
#.#..#.#
#..##..#
########"""


def carton(s):
    s.rect(-HALF, 0, HALF, HEIGHT, CARD[2])
    s.rect(-HALF, 0, HALF, 1, CARD[3])
    s.rect(-HALF, 0, -HALF + 1, HEIGHT, CARD[3])
    s.rect(HALF - 5, 0, HALF, HEIGHT, CARD[1])
    s.rect(-HALF, HEIGHT - 2, HALF, HEIGHT, CARD[1])
    for x, y in ((-36, 18), (-14, 9), (16, 50), (-30, 58), (22, 14), (6, 61)):
        s.rect(x, y, x + 5, y + 1, CARD[3])
    s.rect(-3, 0, 4, 14, CREAM[1])
    s.rect(-3, 0, -2, 14, CREAM[2])
    s.rect(-3, 13, 4, 14, CARD[3])
    s.rect(-HALF, 5, HALF, 9, MINT[2])
    s.rect(-HALF, 5, HALF, 6, MINT[3])
    for x in range(-HALF + 1, HALF, 3):
        s.rect(x, 4, x + 1, 5, CARD[0])
        s.rect(x, 9, x + 1, 10, CARD[0])


def hole(s, mask):
    around = mask.copy()
    for axis in (0, 1):
        for step in (1, -1):
            around |= np.roll(mask, step, axis)
    s.fill(around, CARD[0])
    s.fill(np.roll(mask, -1, 0) & ~mask, CARD[1])
    s.fill(mask, BUTTER[2])
    inner = mask & np.roll(mask, 2, 0) & np.roll(mask, 2, 1) & np.roll(mask, -2, 1)
    s.fill(inner, BUTTER[3])


def stamp(s, art, x, y, ink):
    rows = art.strip("\n").split("\n")
    s.rect(x - 2, y - 2, x + len(rows[0]) + 2, y + len(rows) + 2, CREAM[2])
    s.rect(x - 2, y + len(rows) + 1, x + len(rows[0]) + 2, y + len(rows) + 2, CREAM[1])
    s.pattern(art, x, y, ink)


def eyes(s, x, y, step, apart=4, ink=PLUM[0]):
    for side in (-1, 1):
        left = x + side * apart - 1 + (step == 2)
        if step == 1:
            s.rect(left - (step == 2), y + 2, left + 2, y + 3, ink)
        else:
            s.rect(left, y, left + 2, y + 3, ink)
            s.rect(left, y, left + 1, y + 1, CREAM[4])


def pigeon(s, step):
    window = s.disc(2, 34, 15, 14)
    hole(s, window)
    if step is None:
        return
    bird = s.disc(4, 40, 8, 9) & window
    head = s.disc(4 + (step == 2), 31, 5.4, 5.4)
    s.fill(bird, STEEL[1])
    s.fill(head, SKY[1])
    s.fill(s.disc(4 + (step == 2), 32, 4.4, 4), SKY[2])
    eyes(s, 4, 29, step, apart=2)
    s.rect(4 + (step == 2), 33, 6 + (step == 2), 35, BUTTER[1])
    s.fill(s.poly([(-36, 66), (-31, 50), (-26, 46), (-27, 56), (-33, 66)]), SKY[2])
    s.fill(s.poly([(-35, 66), (-29, 49), (-27, 47)]), CREAM[3])
    stamp(s, LETTER, 26, 50, PINK[1])


def mouse(s, step):
    door = (s.disc(4, 57, 10, 12) & (s.y < 58)) | ((s.x >= -6) & (s.x < 14) & (s.y >= 57) & (s.y < 66))
    hole(s, door)
    if step is None:
        return
    for side in (-1, 1):
        s.fill(s.disc(4 + side * 6, 52, 4), STEEL[0])
        s.fill(s.disc(4 + side * 6, 52, 2.4), PINK[3])
    s.fill(s.disc(4, 59, 7.4, 6.4) & door, STEEL[0])
    s.fill(s.disc(4, 59, 6.4, 5.6) & door, STEEL[2])
    eyes(s, 4, 56, step, apart=3)
    s.rect(3, 61, 5, 62, PINK[1])
    for x, y in ((-14, 64), (-19, 62), (-25, 65), (-30, 63)):
        s.rect(x, y, x + 2, y + 1, BUTTER[2])
    stamp(s, FISH, 24, 20, PINK[1])
    s.rect(-34, 24, -12, 26, CARD[0])
    s.rect(-34, 30, -18, 31, CARD[1])


def raccoon(s, step):
    slot = (s.x >= -20) & (s.x < 22) & (s.y >= 28) & (s.y < 42)
    hole(s, slot)
    if step is None:
        return
    s.fill(slot & s.disc(1, 40, 16, 13), STEEL[1])
    for side in (-1, 1):
        s.fill(slot & s.disc(1 + side * 7, 35, 6, 4.6), PLUM[1])
        s.fill(s.disc(1 + side * 6 + (step == 2) * 2, 35, 2.6, 2.6 if step != 1 else 0.7), CREAM[4])
        if step != 1:
            s.rect(1 + side * 6 + (step == 2) * 2 - 1, 34, 1 + side * 6 + (step == 2) * 2 + 1, 37, PLUM[0])
    for x in (-14, -8, 10, 16):
        s.rect(x, 41, x + 3, 46, PLUM[2])
        s.rect(x, 45, x + 3, 46, PLUM[0])
    for x, y in ((-30, 54), (-24, 58)):
        s.pattern(PAW, x, y, CARD[1])
    stamp(s, CRUMB, 26, 52, TOAST[1])


def human(s, step):
    window = (s.x >= -14) & (s.x < 18) & (s.y >= 20) & (s.y < 48)
    hole(s, window)
    if step is None:
        return
    s.fill(window & s.disc(2 + (step == 2) * 2, 50, 13, 10), MINT[1])
    s.fill(s.disc(2 + (step == 2) * 2, 36, 8.4, 9) & window, DUSK[3])
    s.fill(s.disc(2 + (step == 2) * 2, 31, 9.4, 6.4) & window, DUSK[2])
    for left in (-14, 12):
        s.rect(left, 20, left + 6, 48, PINK[2])
        s.rect(left + 2, 20, left + 3, 48, PINK[1])
    s.rect(-15, 19, 19, 21, PINK[1])
    s.rect(-15, 48, 19, 50, CARD[3])
    stamp(s, MIMI, 28, 54, TOAST[1])
    s.rect(-34, 56, -14, 57, CARD[0])
    s.rect(-34, 60, -20, 61, CARD[0])


def dog(s, step):
    flap = (s.x >= -12) & (s.x < 16) & (s.y >= 34) & (s.y < 66)
    hole(s, flap & s.disc(2, 52, 14, 19))
    if step is None:
        return
    push = step in (0, 3)
    for side in (-1, 1):
        s.fill(s.disc(2 + side * 9, 50, 3.4, 7), TOAST[0])
    s.fill(s.disc(2, 49, 9, 9), TOAST[0])
    s.fill(s.disc(2, 49, 8, 8), TOAST[2])
    eyes(s, 2, 45, step, apart=4)
    s.fill(s.disc(2, 54, 6, 4.4), CREAM[2])
    s.rect(0, 51, 4, 54, PLUM[0])
    if push:
        s.rect(1, 57, 4, 61, PINK[2])
        s.rect(1, 57, 2, 61, PINK[3])
    for x, y in ((-36, 40), (-32, 46), (-35, 52)):
        s.rect(x, y, x + 1, y + 8, CARD[1])
        s.rect(x + 3, y - 1, x + 4, y + 7, CARD[1])
    stamp(s, BONE, 24, 22, PINK[1])


def rabbit(s, step):
    moon = s.disc(2, 38, 17, 17) & ~s.disc(10, 33, 13, 13)
    hole(s, moon)
    if step is None:
        return
    lean = step == 2
    for x in (4, 10):
        s.fill(s.poly([(x + lean, 34), (x - 1 + lean * 2, 20), (x + 3 + lean * 2, 20), (x + 4 + lean, 34)]), CREAM[0])
        s.fill(s.poly([(x + 1 + lean, 34), (x + lean * 2, 21), (x + 2 + lean * 2, 21), (x + 3 + lean, 34)]), CREAM[2])
    s.fill(s.disc(9 + lean, 38, 8.6, 7.4), CREAM[0])
    s.fill(s.disc(9 + lean, 38, 7.6, 6.4), CREAM[2])
    eyes(s, 9, 36, step, apart=3)
    s.rect(8 + lean, 40, 10 + lean, 41, PINK[2])
    for x, y in ((-33, 24), (-27, 32), (-34, 46), (33, 58), (28, 24)):
        s.rect(x - 1, y, x + 2, y + 1, BUTTER[2])
        s.rect(x, y - 1, x + 1, y + 2, BUTTER[2])
    stamp(s, RABBIT, -32, 54, PINK[1])


FRONTS = {"pigeon": pigeon, "mouse": mouse, "raccoon": raccoon, "human": human, "dog": dog, "rabbit": rabbit}


def closed(animal, step):
    s = Room()
    carton(s)
    FRONTS[animal](s, step)
    return s


def darkened(image, strength):
    pixels = np.asarray(image).astype(float)
    shade = np.array([20, 12, 40, 255.0])
    mixed = pixels * (1 - strength) + shade * strength
    return Image.fromarray(mixed.round().astype(np.uint8))


def puffs(image, reach, rise):
    s = Room()
    s.pixels[..., :] = 0
    for i in range(9):
        side = (i - 4) / 4
        size = max(1.5, rise * (1.2 if i % 2 else 0.8) * (1 - abs(side) * 0.3))
        s.fill(s.disc(side * reach, HEIGHT - size * 0.4, size * 1.3 + 1, size + 1), CREAM[1])
        s.fill(s.disc(side * reach, HEIGHT - size * 0.4, size * 1.3, size), CREAM[3])
    dust = s.image()
    image.alpha_composite(dust)


def opening(animal):
    room, front = ROOMS[animal]().image().convert("RGBA"), closed(animal, 0).image()
    frames = []
    for shake in (-1, 1):
        still = Image.new("RGBA", (WIDTH, HEIGHT), CARD[0])
        still.paste(front, (shake, 0))
        frames.append(still)
    for torn in (0.4, 1.0):
        image = front.copy()
        width = round(WIDTH * torn)
        image.paste(Image.new("RGBA", (width, 6), PLUM[0]), (0, 4))
        for x in range(0, width):
            image.putpixel((x, 9 + (0, 1, 2, 1)[x % 4]), (255, 241, 226, 255))
        glow = Image.new("RGBA", (width, 2), BUTTER[3])
        image.paste(glow, (0, 6))
        frames.append(image)
    empty = closed(animal, None).image()
    empty.paste(Image.new("RGBA", (WIDTH, 6), PLUM[0]), (0, 4))
    for fallen in (0.22, 0.52, 0.84):
        image = darkened(room, 0.72)
        top = round(HEIGHT * fallen)
        panel = empty.resize((WIDTH, HEIGHT - top), Image.NEAREST)
        image.paste(panel, (0, top))
        image.paste(Image.new("RGBA", (WIDTH, 2), CARD[3]), (0, top))
        frames.append(image)
    for reach, rise in ((30, 5), (40, 2.4)):
        image = darkened(room, 0.72)
        puffs(image, reach, rise)
        frames.append(image)
    frames += [darkened(room, 0.15), darkened(room, 0.6), room]
    return [Frame(image, (0, 0), trim=False) for image in frames]
