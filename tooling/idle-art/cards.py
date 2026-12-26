from dataclasses import dataclass

import numpy as np

from canvas import BASE, LIT, OUTLINE, SHADOW, SHINE, Sprite, grown, shrunk, spikes
from finds_kit import ellipse, stamp

HALF, HIGH = 28, 76
TURN_MS = (50, 50, 40, 50, 60)
EDGE_MS = (150, 130, 150, 170)
PAWMARK = """
..##...##..
..##...##..
##..###..##
##.#####.##
..#######..
..#######..
...##.##..."""


@dataclass(frozen=True)
class Style:
    ramp: str
    window: str
    rays: str
    window_tone: int
    ray_tone: int


STYLES = {
    "common": Style("card", "cream", "cream", BASE, LIT),
    "rare": Style("mint", "mint", "mint", LIT, SHINE),
    "epic": Style("lavender", "plum", "plum", SHADOW, BASE),
    "legendary": Style("butter", "plum", "lavender", OUTLINE, OUTLINE),
}


def canvas():
    return Sprite(112, 128, 24)


def body(s, squeeze=1.0, grow=0):
    half = HALF * squeeze + grow
    return (s.x + 0.5 > -half) & (s.x + 0.5 < half) & (s.y > -grow) & (s.y <= HIGH + grow)


def corners(s, half, radius, low=0, high=HIGH):
    x, y = np.abs(s.x + 0.5), s.y - 0.5
    return ((x - half) ** 2 + (y - low) ** 2 < radius**2) | ((x - half) ** 2 + (y - high) ** 2 < radius**2)


def shape(s, rarity, squeeze=1.0, grow=0):
    whole = body(s, squeeze, grow)
    half = HALF * squeeze + grow
    x, y = np.abs(s.x + 0.5) / squeeze, s.y - 0.5
    if rarity == "common":
        return whole & ~corners(s, half, 2.4, -grow, HIGH + grow)
    if rarity == "rare":
        middle = (x > HALF + grow - 3) & (np.abs(y - HIGH * 0.17) < 3.4 - grow * 0.4)
        return whole & ~corners(s, half, 7 - grow * 0.5, -grow, HIGH + grow) & ~middle
    if rarity == "epic":
        arch = s.y < HIGH + 6 + grow - (x / (HALF + grow)) ** 2 * 17
        foot = s.y > 4 - grow - (1 - x / (HALF + grow)) * 8
        tall = (np.abs(s.x + 0.5) < half) & (s.y <= HIGH + 8 + grow) & (s.y > -8 - grow)
        return tall & arch & foot
    ears = np.zeros_like(whole)
    for side in (-1, 1):
        points = [(side * 28.6, HIGH - 14), (side * 27.4, HIGH + 14), (side * 25.8, HIGH + 14), (side * 5, HIGH - 2)]
        ears |= s.poly([(px * squeeze, py) for px, py in points], 0)
    for _ in range(grow):
        ears = grown(ears)
    seal = ellipse(s, -0.5, 1, (9 + grow) * squeeze, 9 + grow)
    return (whole & ~corners(s, half, 3.4, -grow, HIGH + grow)) | ears | seal


def bevel(s, mask, ramp):
    s.part(mask, ramp, tone=BASE, line="full")
    inner = mask & ~shrunk(mask)
    s.tone[inner & ((np.roll(~mask, 1, axis=0) & mask) | (np.roll(~mask, 1, axis=1) & mask))] = LIT
    s.tone[inner & ((np.roll(~mask, -1, axis=0) & mask) | (np.roll(~mask, -1, axis=1) & mask))] = SHADOW


def window_of(s, rarity):
    x, y = np.abs(s.x + 0.5), s.y - 0.5
    plain = (x < 24) & (y > 15) & (y < HIGH - 4)
    if rarity == "common":
        return plain
    if rarity == "rare":
        return plain & ~corners(s, 24, 4, 15, HIGH - 4)
    if rarity == "epic":
        return (x < 24) & (y > 15) & (y < HIGH + 2 - (x / 24) ** 2 * 14)
    return plain & ~corners(s, 24, 2, 15, HIGH - 4)


def beams(s, count, turn, width, x=-0.5, y=40):
    phase = (np.arctan2(s.y - y, s.x - x) / (2 * np.pi) * count + turn) % 1
    return phase < width


def twinkle(s, x, y, ramp="butter", big=False):
    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        s.dot(x + dx, y + dy, ramp, LIT)
        if big:
            s.dot(x + 2 * dx, y + 2 * dy, ramp, BASE)
    s.dot(x, y, ramp, SHINE)


def front(rarity):
    style = STYLES[rarity]
    s = canvas()
    mask = shape(s, rarity)
    bevel(s, mask, style.ramp)
    if rarity in ("epic", "legendary"):
        inner = shrunk(shrunk(shrunk(mask)))
        s.tone[inner & ~shrunk(inner)] = SHADOW if rarity == "epic" else LIT
    window = window_of(s, rarity)
    s.part(window, style.window, tone=style.window_tone, line="full")
    if rarity == "common":
        s.paint(window & (s.y < 26), "cream", SHADOW)
    if rarity == "rare":
        s.paint(ellipse(s, -0.5, 46, 21, 24) & window, "mint", SHINE)
        s.paint(window & (s.y < 24), "mint", BASE)
        s.paint(ellipse(s, -0.5, 22, 20, 3.4) & window, "mint", LIT)
    if rarity == "epic":
        s.paint(beams(s, 10, 0.25, 0.5, y=30) & window, "lavender", SHADOW)
        s.paint(ellipse(s, -0.5, 40, 19, 19) & window, "lavender", BASE)
        s.paint(ellipse(s, -0.5, 40, 15, 15) & window, "lavender", LIT)
        s.paint(window & (s.y < 22), "plum", SHADOW)
        s.paint(ellipse(s, -0.5, 21, 21, 3) & window, "plum", LIT)
        for x, y in ((-17, 58), (16, 60), (0, 69)):
            twinkle(s, x, y)
    if rarity == "legendary":
        s.paint(beams(s, 14, 0.25, 0.5, y=38) & window, "lavender", OUTLINE)
        s.paint(ellipse(s, -0.5, 42, 23, 23) & window, "butter", SHADOW)
        s.paint(ellipse(s, -0.5, 42, 20, 20) & window, "butter", BASE)
        s.paint(ellipse(s, -0.5, 42, 16, 16) & window, "butter", LIT)
        s.paint(window & (s.y < 21), "plum", SHADOW)
        s.paint(ellipse(s, -0.5, 20, 22, 3) & window, "plum", LIT)
        for x, y in ((-20, 66), (19, 66), (-21, 24), (20, 24)):
            twinkle(s, x, y)
        for side in (-1, 1):
            ear = s.poly([(side * 24.6, HIGH - 1), (side * 24.4, HIGH + 8), (side * 13, HIGH + 0.5)], 0)
            s.part(ear & mask, "pink", tone=BASE, line="soft")
        s.part(ellipse(s, -0.5, 1, 8, 8), "pink", radius=7, line="full")
        stamp(s, PAWMARK, -6, 4, "cream", SHINE)
    if rarity == "epic":
        for side in (-1, 1):
            twinkle(s, side * 23 - (side > 0), 8)
    if rarity == "rare":
        for x in (-22, 21):
            for y in (9, HIGH - 9):
                s.dot(x, y + (2 if y > 20 else 0), "mint", SHINE)
    return s


def back(squeeze=1.0):
    s = canvas()
    mask = shape(s, "common", squeeze)
    bevel(s, mask, "card")
    across = np.round((s.x + 0.5) / squeeze)
    inner = shrunk(shrunk(mask))
    if squeeze < 0.3:
        s.paint(inner, "pink", BASE)
        return s
    s.paint(inner & ((across * 2 + s.y * 3) % 17 < 1), "card", LIT)
    s.paint(mask & ((np.abs(across) < 3) | (np.abs(s.y - 38) < 3)), "pink", BASE)
    s.tone[mask & ((across == -2) | (s.y == 40)) & (s.material == "pink")] = LIT
    s.tone[mask & ((across == 2) | (s.y == 36)) & (s.material == "pink")] = SHADOW
    for side in (-1, 1):
        loop = s.poly([(0, 40), (side * 9 * squeeze, 52), (side * 17 * squeeze, 49), (side * 14 * squeeze, 40)])
        s.part(loop, "pink", radius=4, line="full")
        tail = s.poly([(0, 38), (side * 5 * squeeze, 22), (side * 11 * squeeze, 25), (side * 4 * squeeze, 38)], 0)
        s.part(tail, "pink", radius=3, line="full")
    s.part(ellipse(s, -0.5, 39, 8.6 * squeeze, 8.6), "butter", radius=7, line="full")
    if squeeze == 1:
        stamp(s, PAWMARK, -6, 42, "butter", OUTLINE)
    else:
        s.paint(ellipse(s, -0.5, 38, 4 * squeeze, 3), "butter", OUTLINE)
    return s


def turning(rarity):
    style = STYLES[rarity]
    frames = [back(0.72), back(0.4), back(0.12)]
    for squeeze in (0.4, 0.75):
        s = canvas()
        bevel(s, shape(s, rarity, squeeze), style.ramp)
        half = 23 * squeeze
        s.part((np.abs(s.x + 0.5) < half) & (s.y > 15) & (s.y < HIGH - 4), style.window, tone=SHINE, line="full")
        frames.append(s)
    return [s.frame() for s in frames]


def edge(rarity, step):
    s = canvas()
    style = STYLES[rarity]
    reach = (2, 3, 4, 3)[step]
    if rarity == "legendary":
        for length, tone in ((17, BASE), (11, LIT), (6, SHINE)):
            star = s.poly(spikes(-0.5, 41, 30, 40, 18, length + step % 2 * 2, start=90 + (step % 2) * 10), 0)
            s.material[star], s.tone[star] = "butter", tone
    for ring in range(reach + 2, 0, -1):
        mask = shape(s, rarity, grow=ring)
        s.material[mask], s.tone[mask] = style.ramp, (SHINE, SHINE, LIT, BASE, SHADOW, SHADOW)[ring - 1]
    if rarity == "epic":
        for x, y in ((-33, 60), (32, 22), (0, HIGH + 14), (-31, 14), (31, 68))[step % 2 :: 2]:
            twinkle(s, x, y, "lavender", big=True)
    hole = shape(s, "common", grow=1)
    s.material[hole] = ""
    return s.frame()


def pip(rarity=None):
    s = Sprite(9, 9, 1)
    ramp = STYLES[rarity].ramp if rarity else "cream"
    s.part(ellipse(s, 0, 3, 2.9, 2.9), ramp, tone=LIT if rarity else SHADOW, line="full")
    if rarity:
        s.dot(-1, 4, ramp, SHINE)
        s.dot(1, 2, ramp, BASE)
    return s.frame()
