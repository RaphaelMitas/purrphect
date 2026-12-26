import numpy as np
from PIL import Image

from canvas import BASE, LIT, SHADOW, SHINE, Frame, Sprite, bezier
from palette import RAMPS
from scene import CENTRE, Layer

WIDTH, HEIGHT, FLOOR = 84, 68, 50
HALF = WIDTH // 2
BUTTER, PINK, MINT, CREAM, BROWN, TOAST, STEEL, SKY, PLUM, CARD, LAVENDER, ORANGE = (
    RAMPS[name]
    for name in (
        "butter",
        "pink",
        "mint",
        "cream",
        "brown",
        "toast",
        "steel",
        "sky",
        "plum",
        "card",
        "lavender",
        "orange",
    )
)
CELLAR = ("#1C1228", "#2E1D3A", "#452D4C", "#5F405C", "#7C566A", "#9F7980", "#C6A59C", "#E8D3C0")
GARDEN = ("#14232E", "#1D3A3F", "#295450", "#3B7060", "#588F74", "#83B58D", "#B5D9AC", "#E4F3D2")
SPACE = ("#120F2B", "#1F1A47", "#312B6B", "#4A4293", "#6C64B8", "#958ED8", "#C0BBF0", "#E7E4FF")


class Room(Layer):
    def image(self):
        left = CENTRE - HALF
        return Image.fromarray(self.pixels).crop((left, 0, left + WIDTH, HEIGHT))

    def frame(self):
        return Frame(self.image(), (0, 0), trim=False)

    def wall(self, color):
        self.rect(-HALF, 0, HALF, FLOOR, color)

    def floor(self, color, edge):
        self.rect(-HALF, FLOOR, HALF, HEIGHT, color)
        self.rect(-HALF, FLOOR, HALF, FLOOR + 1, edge)

    def shelf(self, left, right, y, ramp=BROWN):
        self.rect(left, y, right, y + 1, ramp[3])
        self.rect(left, y + 1, right, y + 2, ramp[2])
        self.rect(left, y + 2, right, y + 3, ramp[0])

    def framed(self, x, y, width, height, mount, edge=BUTTER[1]):
        self.rect(x - 2, y - 2, x + width + 2, y + height + 2, BROWN[0])
        self.rect(x - 1, y - 1, x + width + 1, y + height + 1, edge)
        self.rect(x, y, x + width, y + height, mount)

    def light(self, x, y, reach):
        self.brighten(self.disc(x, y, reach))
        self.brighten(self.disc(x, y, reach * 0.6))


def small(width, height, draw, ground=2):
    s = Sprite(width, height, ground)
    draw(s)
    return s.frame()


def bulb(ramp="butter"):
    def draw(s):
        s.part(s.oval(0, 3, 2.4, 2.6), ramp, tone=LIT, line="full")
        s.dot(-1, 4, ramp, SHINE)
        s.part((s.x >= -1) & (s.x <= 1) & (s.y == 7), "steel", tone=BASE)

    return small(12, 14, draw)


def cheese_wheel(slice_only=False):
    def draw(s):
        if slice_only:
            s.part(s.poly([(-5, 0), (5, 0), (5, 4), (-5, 6)], 0), "butter", tone=BASE)
            for x, y in ((-2, 2), (2, 2)):
                s.dot(x, y, "butter", SHADOW)
            return
        s.part((np.abs(s.x) <= 6) & (s.y >= 1) & (s.y <= 5), "pink", tone=BASE)
        s.part((np.abs(s.x) <= 6) & (s.y >= 5) & (s.y <= 6), "butter", tone=LIT, line="soft")
        s.dot(-2, 5, "butter", SHADOW)
        s.dot(3, 6, "butter", SHADOW)

    return small(18, 12, draw)


def candle(ramp="mint"):
    def draw(s):
        s.part((np.abs(s.x) <= 2) & (s.y >= 1) & (s.y <= 6), ramp, tone=BASE)
        s.part((np.abs(s.x) <= 1) & (s.y >= 7) & (s.y <= 11), "cream", tone=BASE)
        s.part(s.poly([(-1.5, 13), (2, 13), (0.5, 18)], 1), "butter", tone=LIT, line="none")
        s.dot(0, 14, "butter", SHINE)

    return small(12, 22, draw)


def bottle(ramp):
    def draw(s):
        s.part((np.abs(s.x) <= 2) & (s.y >= 1) & (s.y <= 6), ramp, tone=BASE)
        s.part((s.x == 0) & (s.y >= 7) & (s.y <= 9), ramp, tone=LIT)
        s.dot(-1, 5, ramp, SHINE)

    return small(10, 14, draw)


def jar(ramp):
    def draw(s):
        s.part((np.abs(s.x) <= 2) & (s.y >= 1) & (s.y <= 5), ramp, tone=BASE)
        s.dot(-1, 4, ramp, SHINE)
        s.part((np.abs(s.x) <= 2) & (s.y == 7), "brown", tone=LIT)

    return small(10, 12, draw)


def pot_plant(ramp="toast"):
    def draw(s):
        for tip in ((-5, 13), (0, 16), (5, 13), (-6, 8), (6, 9)):
            s.part(s.tube(bezier([(0, 5), (tip[0] * 0.4, tip[1]), tip]), [0.8, 1.8, 0.7]), "mint", radius=3)
        s.part(s.poly([(-3, 0), (3, 0), (4, 6), (-4, 6)], 0), ramp, radius=4)

    return small(22, 24, draw)


def lamp_shade(ramp="butter"):
    def draw(s):
        s.part((s.x == 0) & (s.y >= 7) & (s.y <= 9), "brown", tone=SHADOW)
        s.part(s.poly([(-6, 1), (6, 1), (3, 7), (-3, 7)], 0), ramp, radius=4)
        s.part((np.abs(s.x) <= 2) & (s.y == 0), ramp, tone=SHINE, line="none")

    return small(20, 18, draw, ground=3)


def outlined(ramp, points, radius=5, width=40, height=40):
    def draw(s):
        s.part(s.poly(points, 1), ramp, radius=radius)

    return small(width, height, draw)
