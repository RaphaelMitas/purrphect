import numpy as np

from palette import DUSK, RAMPS, ROOM
from props import (
    FISH,
    cardboard_box,
    floor_lamp,
    flowerpot,
    house_plant,
    sofa,
    yarn_ball,
)
from scene import SEAT, Layer

BUTTER, PINK, MINT, CREAM, BROWN, TOAST = (
    RAMPS[name] for name in ("butter", "pink", "mint", "cream", "brown", "toast")
)

PORTRAIT = """
#.......#
##.....##
#########
#########
#.##.##.#
#########
####.####
.#######."""


def picture(layer, x, y, width, height, mount, art, ink):
    layer.rect(x - 2, y - 2, x + width + 2, y + height + 2, BROWN[0])
    layer.rect(x - 1, y - 1, x + width + 1, y + height + 1, BUTTER[1])
    layer.rect(x, y, x + width, y + height, mount)
    rows = art.strip("\n").split("\n")
    layer.pattern(art, x + (width - len(rows[0])) // 2, y + (height - len(rows)) // 2, ink)


def night_window(layer, x, y, width, height):
    layer.rect(x - 3, y - 3, x + width + 3, y + height + 3, CREAM[1])
    layer.rect(x, y, x + width, y + height, DUSK[2])
    layer.rect(x, y + height // 2, x + width, y + height, DUSK[3])
    inside = (layer.x >= x) & (layer.x < x + width) & (layer.y >= y) & (layer.y < y + height)
    layer.fill(inside & layer.disc(x + width * 0.7, y + 13, 6), BUTTER[3])
    for i, tall in enumerate((14, 22, 12, 19, 16, 9)):
        left = x + i * width // 6
        layer.fill(
            inside & (layer.x >= left) & (layer.x < left + width // 6 + 1) & (layer.y > y + height - tall), DUSK[1]
        )
        layer.fill(inside & (layer.x == left + 3) & (layer.y == y + height - tall + 4), BUTTER[1])
    layer.rect(x + width // 2 - 1, y, x + width // 2 + 1, y + height, CREAM[1])
    layer.rect(x, y + height // 2 - 1, x + width, y + height // 2 + 1, CREAM[1])
    layer.rect(x - 6, y + height + 3, x + width + 6, y + height + 6, CREAM[2])
    layer.rect(x - 6, y + height + 6, x + width + 6, y + height + 7, CREAM[0])
    for side, edge in ((-1, x - 3), (1, x + width + 3)):
        for fold in range(9):
            column = edge + side * (fold - 3)
            layer.rect(column, y - 6, column + 1, y + height + 12, PINK[(1, 1, 2, 2, 1, 1, 2, 1, 0)[fold]])
    layer.rect(x - 14, y - 8, x + width + 14, y - 5, BUTTER[1])


def bookshelf(layer, x, y, width, height):
    layer.rect(x - 2, y - 2, x + width + 2, y + height, BROWN[0])
    layer.rect(x, y, x + width, y + height, BROWN[1])
    rng = np.random.default_rng(4)
    for shelf in range(y, y + height - 10, 22):
        layer.rect(x, shelf + 19, x + width, shelf + 22, BROWN[2])
        at = x + 2
        while at < x + width - 6:
            thick, tall = int(rng.integers(3, 6)), int(rng.integers(11, 17))
            ramp = (MINT, PINK, BUTTER, CREAM, TOAST)[int(rng.integers(5))]
            if rng.random() < 0.8:
                layer.rect(at, shelf + 19 - tall, at + thick, shelf + 19, ramp[1])
                layer.rect(at, shelf + 21 - tall, at + thick, shelf + 22 - tall, ramp[2])
            at += thick + 1


def living_room_back():
    s = Layer(ROOM)
    s.rect(-180, 0, 180, 256, ROOM[2])
    for x in range(-180, 180, 12):
        s.rect(x, 0, x + 1, 166, ROOM[1])
        for y in range(6 + (x // 12 % 2) * 9, 160, 18):
            s.rect(x + 6, y, x + 7, y + 3, ROOM[3])
            s.rect(x + 5, y + 1, x + 8, y + 2, ROOM[3])
    s.brighten(s.disc(-62, 104, 62, 58) & (s.y < 166))
    s.brighten(s.disc(-62, 100, 38, 34) & (s.y < 166))
    s.rect(-180, 160, 180, 168, ROOM[4])
    s.rect(-180, 160, 180, 161, ROOM[5])
    s.rect(-180, 167, 180, 168, ROOM[0])
    s.rect(-180, 168, 180, 256, ROOM[3])
    for i, y in enumerate((172, 178, 186, 196, 209, 225, 243)):
        s.rect(-180, y, 180, y + 1, ROOM[2])
        for x in range(-180 + (i * 37) % 50, 180, 50):
            s.rect(x, y, x + 1, y + (6, 8, 10, 13, 16, 18, 20)[i], ROOM[2])
    night_window(s, 34, 70, 46, 52)
    night_window(s, -166, 70, 46, 52)
    bookshelf(s, 116, 78, 52, 90)
    picture(s, -17, 72, 22, 20, MINT[3], PORTRAIT, TOAST[2])
    picture(s, -20, 104, 16, 13, CREAM[2], FISH, PINK[1])
    picture(s, 3, 101, 13, 16, BUTTER[3], ".###.\n#####\n#####\n#####\n.###.", PINK[2])
    picture(s, -86, 30, 24, 22, PINK[3], PORTRAIT, RAMPS["plum"][2])
    picture(s, 96, 34, 20, 18, MINT[3], FISH, MINT[0])
    s.put(sofa(), 0, 178)
    s.put(floor_lamp(), -76, 180)
    s.put(house_plant(), 88, 182)
    s.put(house_plant("mint"), -106, 184)
    s.fill(s.disc(0, 206, 92, 19), PINK[0])
    s.fill(s.disc(0, 206, 90, 17.6), PINK[1])
    s.fill(s.disc(0, 206, 82, 14.8), CREAM[1])
    s.fill(s.disc(0, 206, 78, 13.4), PINK[1])
    s.fill(s.disc(0, 206, 60, 9.6), PINK[2])
    s.fill(s.disc(0, SEAT + 19, 33, 3.4), PINK[0])
    s.put(cardboard_box(), 0, SEAT + 19)
    return s


def living_room_front():
    s = Layer()
    s.put(yarn_ball("mint", 9), -72, 219)
    s.put(flowerpot(), 78, 220)
    s.put(yarn_ball("butter", 7), 110, 226)
    s.put(house_plant(), -132, 236)
    s.put(house_plant("mint"), 150, 238)
    return s
