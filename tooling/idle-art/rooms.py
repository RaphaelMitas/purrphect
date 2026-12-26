import numpy as np

from canvas import BASE, bezier
from palette import DUSK, ROOM, TEAL
from room_kit import (
    BROWN,
    BUTTER,
    CELLAR,
    CREAM,
    FLOOR,
    GARDEN,
    HALF,
    HEIGHT,
    LAVENDER,
    MINT,
    PINK,
    PLUM,
    SKY,
    SPACE,
    STEEL,
    TOAST,
    Room,
    bottle,
    candle,
    cheese_wheel,
    lamp_shade,
    small,
)

MIMI = """
#...#
##.##
#####
#.#.#
#####
.###."""
FISH = """
.###..#
####.##
######.
####.##
.###..#"""
BONE = """
##.....##
#########
#########
##.....##"""


def pigeon_loft():
    s = Room(TEAL)
    s.wall(TEAL[2])
    for x in range(-HALF, HALF, 7):
        s.rect(x, 0, x + 1, FLOOR, TEAL[1])
    s.fill(s.disc(1, 18, 12), BROWN[0])
    s.fill(s.disc(1, 18, 11), BROWN[2])
    sky = s.disc(1, 18, 9)
    s.fill(sky, TEAL[4])
    s.fill(sky & (s.y > 17), TEAL[5])
    s.fill(sky & s.disc(5, 15, 3), BUTTER[3])
    for x, top in ((-8, 21), (-4, 23), (0, 19), (4, 22), (7, 21)):
        s.fill(sky & (s.x >= x) & (s.x < x + 3) & (s.y > top), TEAL[2])
        s.fill(sky & (s.x == x + 1) & (s.y == top + 2), BUTTER[2])
    s.rect(0, 8, 2, 28, BROWN[2])
    s.rect(-8, 17, 11, 19, BROWN[2])
    s.rect(-HALF, 0, HALF, 4, BROWN[1])
    s.rect(-HALF, 3, HALF, 4, BROWN[0])
    s.rect(-HALF, 0, HALF, 1, BROWN[3])
    for side in (-1, 1):
        s.fill(s.poly([(side * 43, 19), (side * 43, 13), (side * 30, 4), (side * 38, 4)]), BROWN[1])
    s.rect(-40, 20, -14, 34, BROWN[0])
    for row in range(2):
        for column in range(4):
            x, y = -39 + column * 6, 21 + row * 6
            s.rect(x, y, x + 5, y + 5, TEAL[0])
            pick = (row * 3 + column * 5) % 7
            if pick < 4:
                s.rect(x, y + 2, x + 5, y + 5, (CREAM[2], PINK[3], CREAM[1], SKY[3])[pick])
                s.rect(x + 2, y + 3, x + 3, y + 4, PINK[1])
    s.shelf(-41, -13, 34)
    s.floor(BROWN[2], BROWN[3])
    for y in (54, 59, 64):
        s.rect(-HALF, y, HALF, y + 1, BROWN[1])
    rng = np.random.default_rng(6)
    for _ in range(46):
        x, y = int(rng.integers(-HALF, HALF - 3)), int(rng.integers(52, 67))
        s.rect(x, y, x + int(rng.integers(2, 5)), y + 1, BUTTER[1 + int(rng.integers(3))])
    s.rect(18, 27, 40, 29, BROWN[3])
    s.rect(18, 29, 40, 30, BROWN[0])
    s.put(candle(), 38, 27)
    s.light(38, 14, 16)
    return s


def mouse_cellar():
    s = Room(CELLAR)
    s.wall(CELLAR[2])
    for row, y in enumerate(range(0, FLOOR, 7)):
        for x in range(-HALF - 5 * (row % 2), HALF, 12):
            s.rect(x, y, x + 11, y + 6, CELLAR[3])
            s.rect(x, y, x + 11, y + 1, CELLAR[4])
    s.fill(~s.disc(0, 40, 47, 42) & (s.y < 34), CELLAR[1])
    s.fill(s.disc(0, 40, 47, 42) & ~s.disc(0, 41, 45, 40) & (s.y < 34), CELLAR[4])
    curve = bezier([(-42, 3), (-21, 15), (0, 5)]) + bezier([(0, 5), (21, 15), (42, 3)])
    for x, y in curve:
        s.rect(round(x), round(y), round(x) + 1, round(y) + 1, CELLAR[0])
    for i in (3, 9, 15, 21, 27, 33, 39, 45):
        x, y = curve[i]
        s.rect(round(x), round(y) + 1, round(x) + 2, round(y) + 4, (BUTTER[3], PINK[3], MINT[3])[i // 3 % 3])
    s.shelf(-38, -8, 25)
    s.shelf(9, 38, 25)
    s.put(cheese_wheel(), -29, 25)
    s.put(cheese_wheel(), -28, 20)
    s.put(cheese_wheel(slice_only=True), -14, 25)
    for x, ramp in ((13, "mint"), (18, "pink"), (23, "mint")):
        s.put(bottle(ramp), x, 25)
    s.put(cheese_wheel(slice_only=True), 32, 25)
    s.floor(CELLAR[2], CELLAR[5])
    for row, y in enumerate((52, 57, 62)):
        for x in range(-HALF - row * 6, HALF, 17 + row * 2):
            s.rect(x, y, x + 15 + row * 2, y + 4, CELLAR[1])
            s.rect(x + 1, y, x + 15 + row * 2, y + 1, CELLAR[3])
    s.fill(s.disc(0, 49, 7, 9) & (s.y < FLOOR), CELLAR[0])
    s.fill(s.disc(0, 50, 5.4, 7) & (s.y < FLOOR), BUTTER[1])
    s.fill(s.disc(0, 51, 4, 5.6) & (s.y < FLOOR), BUTTER[3])
    s.light(0, 46, 22)
    return s


def raccoon_kitchen():
    s = Room(DUSK)
    s.wall(DUSK[2])
    for y in range(18, FLOOR, 5):
        for x in range(-HALF, HALF, 5):
            s.rect(x, y, x + 4, y + 4, DUSK[3] if (x + y) // 5 % 2 else DUSK[2])
    s.rect(-HALF, 17, HALF, 18, DUSK[5])
    s.framed(-32, 5, 18, 17, DUSK[1], CREAM[0])
    s.fill(s.disc(-22, 11, 4.4), BUTTER[3])
    s.fill(s.disc(-20, 10, 3.8), DUSK[1])
    for x, y in ((-30, 8), (-28, 16), (-17, 19)):
        s.rect(x, y, x + 1, y + 1, DUSK[6])
    s.rect(-24, 5, -23, 22, CREAM[0])
    s.rect(-8, 6, 14, 7, STEEL[2])
    for x, long, size in ((-5, 4, 3), (2, 6, 4), (10, 3, 3)):
        s.rect(x, 7, x + 1, 7 + long, STEEL[1])
        s.fill(s.disc(x + 0.5, 7 + long + size, size + 1), STEEL[0])
        s.fill(s.disc(x + 0.5, 7 + long + size, size), STEEL[1])
        s.rect(x - 1, 6 + long + size - 1, x, 7 + long + size - 1, STEEL[3])
    s.rect(-40, 34, 12, 36, CREAM[1])
    s.rect(-40, 36, 12, 37, CREAM[0])
    s.rect(-39, 37, 11, FLOOR, MINT[1])
    for x in (-39, -26, -13, 0):
        s.rect(x, 38, x + 12, FLOOR - 1, MINT[2])
        s.rect(x + 5, 40, x + 7, 41, BUTTER[2])
        s.rect(x + 11, 38, x + 12, FLOOR - 1, MINT[1])
    s.rect(-37, 28, -31, 34, STEEL[1])
    s.rect(-37, 28, -31, 29, STEEL[3])
    for i, (x, y) in enumerate(((-36, 27), (-35, 25), (-36, 23))):
        s.rect(x, y - 1, x + 6 - i, y + 1, (CREAM[2], PINK[3], SKY[3])[i])
    s.rect(17, 8, 39, FLOOR + 1, STEEL[0])
    s.rect(18, 9, 38, FLOOR, STEEL[2])
    s.rect(20, 11, 36, FLOOR - 2, BUTTER[4])
    for y in (21, 31, 41):
        s.rect(20, y, 36, y + 1, STEEL[2])
    for shelf, things in (
        (21, ((22, 5, PINK), (27, 3, MINT), (32, 6, BUTTER))),
        (31, ((21, 4, BUTTER), (29, 6, SKY))),
        (41, ((23, 3, PINK), (30, 5, MINT))),
    ):
        for x, tall, ramp in things:
            s.rect(x, shelf - tall, x + 4, shelf, ramp[2])
            s.rect(x, shelf - tall, x + 1, shelf, ramp[3])
            s.rect(x + 3, shelf - tall, x + 4, shelf, ramp[1])
    s.rect(22, 44, 34, 48, CREAM[1])
    s.pattern(FISH, 24, 43, SKY[1])
    s.rect(39, 9, HALF, FLOOR, STEEL[1])
    s.rect(39, 9, 40, FLOOR, STEEL[3])
    s.floor(DUSK[4], DUSK[5])
    for row, y in enumerate((51, 55, 60)):
        tall = (4, 5, 8)[row]
        for x in range(-HALF - 4, HALF, 12 + row * 2):
            s.rect(x + (row % 2) * 6, y, x + 6 + row + (row % 2) * 6, y + tall, DUSK[3])
    s.fill(s.poly([(18, FLOOR + 1), (38, FLOOR + 1), (30, HEIGHT), (-6, HEIGHT)]), BUTTER[1])
    s.fill(s.poly([(21, FLOOR + 1), (35, FLOOR + 1), (24, HEIGHT), (2, HEIGHT)]), BUTTER[2])
    return s


def human_corner():
    s = Room(ROOM)
    s.wall(ROOM[3])
    for x in range(-HALF, HALF, 8):
        s.rect(x, 0, x + 4, FLOOR, ROOM[2])
    s.light(-30, 22, 22)
    s.rect(-HALF, FLOOR - 4, HALF, FLOOR, ROOM[4])
    s.rect(-HALF, FLOOR - 4, HALF, FLOOR - 3, ROOM[5])
    for x, y, w, h, mount, ink in (
        (-16, 5, 11, 10, MINT[3], TOAST[2]),
        (0, 4, 15, 13, PINK[3], PLUM[2]),
        (-14, 20, 9, 9, BUTTER[3], TOAST[1]),
        (1, 22, 11, 9, SKY[3], TOAST[2]),
    ):
        s.framed(x, y, w, h, mount)
        s.pattern(MIMI, x + (w - 5) // 2, y + (h - 6) // 2 + 1, ink)
    s.rect(20, 3, 41, 38, BROWN[0])
    s.rect(21, 4, 40, 37, BROWN[1])
    rng = np.random.default_rng(9)
    for y in (13, 24, 35):
        s.rect(21, y, 40, y + 2, BROWN[2])
        x = 22
        while x < 37:
            wide, tall = int(rng.integers(2, 4)), int(rng.integers(5, 9))
            ramp = (MINT, PINK, BUTTER, CREAM, TOAST, SKY)[int(rng.integers(6))]
            s.rect(x, y - tall, x + wide, y, ramp[1])
            s.rect(x, y - tall + 1, x + wide - 1, y - tall + 2, ramp[3])
            x += wide + (1 if rng.random() < 0.8 else 4)
    s.rect(-31, 24, -30, FLOOR + 3, BROWN[0])
    s.put(lamp_shade("butter"), -31, 20)
    s.rect(-34, FLOOR + 2, -27, FLOOR + 4, BROWN[1])
    s.floor(BROWN[2], BROWN[3])
    for i, y in enumerate((54, 59, 64)):
        s.rect(-HALF, y, HALF, y + 1, BROWN[1])
        for x in range(-HALF + 6 + i * 7, HALF, 22):
            s.rect(x, y - 4, x + 1, y, BROWN[1])
    s.fill(s.disc(0, 60, 36, 7), CREAM[0])
    s.fill(s.disc(0, 60, 35, 6.2), MINT[1])
    s.fill(s.disc(0, 60, 30, 4.8), MINT[2])
    s.fill(s.disc(0, 60, 27, 4), MINT[1])
    return s


def dog_den():
    s = Room(GARDEN)
    s.wall(GARDEN[4])
    for row, y in enumerate(range(3, 36, 11)):
        for x in range(-HALF + 2 + row % 2 * 9, HALF, 18):
            s.pattern(BONE, x, y, GARDEN[5])
    s.rect(-HALF, 34, HALF, FLOOR, GARDEN[3])
    s.rect(-HALF, 34, HALF, 35, GARDEN[6])
    for x in range(-HALF, HALF, 9):
        s.rect(x, 36, x + 1, FLOOR, GARDEN[2])
    s.rect(-12, 8, 13, FLOOR, BROWN[0])
    s.rect(-11, 9, 12, FLOOR, BROWN[2])
    s.rect(-11, 9, -10, FLOOR, BROWN[3])
    s.rect(-7, 12, 8, 25, BROWN[1])
    s.rect(-6, 13, 7, 24, SKY[2])
    s.fill((s.x >= -6) & (s.x < 7) & (s.y < 24) & s.disc(-3, 25, 6, 5), GARDEN[5])
    s.fill((s.x >= -6) & (s.x < 7) & (s.y < 24) & s.disc(5, 26, 5, 5), GARDEN[4])
    s.rect(0, 13, 1, 24, BROWN[1])
    s.rect(-7, 32, 8, FLOOR, PLUM[0])
    s.rect(-6, 33, 7, FLOOR - 4, PLUM[2])
    s.rect(-6, 33, 7, 34, PLUM[4])
    s.rect(-6, FLOOR - 6, 7, FLOOR - 4, PLUM[1])
    s.rect(9, 28, 11, 30, BUTTER[2])
    for x in range(-38, -16, 6):
        s.rect(x, 7, x + 2, 9, BUTTER[2])
    s.rect(-40, 9, -15, 11, BROWN[1])
    for x, ramp, long in ((-37, PINK, 15), (-31, SKY, 11), (-25, PINK, 13)):
        s.rect(x, 9, x + 1, 9 + long, ramp[1])
        s.rect(x + 3, 9, x + 4, 9 + long, ramp[2])
        s.rect(x, 9 + long, x + 4, 10 + long, ramp[2])
    for i, length in enumerate((5, 9, 14, 20)):
        y = 7 + i * 6
        s.rect(28 - length // 2, y, 28 + length // 2, y + 2, BROWN[2])
        s.rect(28 - length // 2, y + 1, 28 + length // 2, y + 2, BROWN[0])
        s.rect(28 + length // 4, y - 2, 28 + length // 4 + 1, y, BROWN[2])
    s.floor(TOAST[1], TOAST[2])
    for y in (54, 59, 64):
        s.rect(-HALF, y, HALF, y + 1, TOAST[0])
    for x, y in ((-6, 53), (-1, 56), (-9, 60), (0, 63)):
        for dx, dy in ((0, 0), (2, 0), (1, 1), (0, 2), (1, 2), (2, 2)):
            s.rect(x + dx, y + dy, x + dx + 1, y + dy + 1, BROWN[0])
    return s


def rabbit_observatory():
    s = Room(SPACE)
    s.wall(SPACE[1])
    rng = np.random.default_rng(8)
    for _ in range(50):
        x, y = int(rng.integers(-HALF, HALF)), int(rng.integers(0, FLOOR))
        s.rect(x, y, x + 1, y + 1, SPACE[4 if rng.random() < 0.7 else 6])
    for start, end in (
        ((-37, 12), (-30, 6)),
        ((-30, 6), (-24, 14)),
        ((-24, 14), (-33, 21)),
        ((24, 6), (31, 11)),
        ((31, 11), (37, 5)),
    ):
        for t in np.linspace(0, 1, 12)[::2]:
            x, y = start[0] + (end[0] - start[0]) * t, start[1] + (end[1] - start[1]) * t
            s.rect(round(x), round(y), round(x) + 1, round(y) + 1, SPACE[3])
        for x, y in (start, end):
            s.rect(x - 1, y, x + 2, y + 1, BUTTER[3])
            s.rect(x, y - 1, x + 1, y + 2, BUTTER[3])
    s.fill(s.disc(0, 16, 14), SPACE[0])
    s.fill(s.disc(0, 16, 13), LAVENDER[1])
    s.fill(s.disc(0, 16, 11), SPACE[0])
    glass = s.disc(0, 16, 10.4)
    earth = s.disc(1, 19, 8)
    s.fill(glass & earth, SKY[1])
    s.fill(glass & earth & s.disc(0, 18, 7), SKY[2])
    for x, y, rx, ry in ((-3, 16, 3, 2), (4, 20, 3, 4), (-1, 24, 4, 1.6)):
        s.fill(glass & earth & s.disc(x, y, rx, ry), MINT[2])
    s.fill(glass & s.disc(-3, 14, 3, 1) & earth, CREAM[3])
    for x, y in ((-6, 9), (6, 8), (-8, 18)):
        s.fill(glass & s.disc(x, y, 0.8), CREAM[4])
    s.floor(SPACE[5], SPACE[6])
    s.fill((s.y > 44) & (s.y < FLOOR + 1) & s.disc(-30, 52, 16, 6), SPACE[5])
    s.fill((s.y > 44) & (s.y < FLOOR + 1) & s.disc(28, 52, 20, 5), SPACE[5])
    for x, y, r in ((-24, 57, 6), (6, 63, 7), (30, 56, 5), (-4, 54, 3), (-36, 65, 4)):
        s.fill(s.disc(x, y, r, r * 0.36), SPACE[4])
        s.fill(s.disc(x, y, r, r * 0.36) & ~s.disc(x, y + 1, r, r * 0.36), SPACE[3])
    return s


ROOMS = {
    "pigeon": pigeon_loft,
    "mouse": mouse_cellar,
    "raccoon": raccoon_kitchen,
    "human": human_corner,
    "dog": dog_den,
    "rabbit": rabbit_observatory,
}
