import numpy as np

from canvas import BASE, LIT, OUTLINE, SHADOW, Sprite, tidy

SMALLEST_TUBE = 0.7
KEPT_WHOLE = 5


class SmallBoard(Sprite):
    scale = 0.64

    def __init__(self, width, height, ground):
        super().__init__(width, height, ground)
        self.x, self.y = self.x / self.scale, self.y / self.scale

    def pixels(self, points):
        return super().pixels([(x * self.scale, y * self.scale) for x, y in points])

    def tube(self, points, radii):
        return super().tube(points, [max(SMALLEST_TUBE, radius * self.scale) for radius in radii])

    def dot(self, x, y, material, tone, only_inside=False):
        super().dot(round(x * self.scale), round(y * self.scale), material, tone, only_inside)

    def whole(self, art, x, y, legend):
        rows = art.strip("\n").split("\n")
        middle = round((x + len(rows[0]) / 2) * self.scale)
        bottom = round((y - len(rows) + 1) * self.scale)
        for down, row in enumerate(rows):
            for across, key in enumerate(row):
                if key in legend:
                    super().dot(middle - len(row) // 2 + across, bottom + len(rows) - 1 - down, *legend[key])

    def grid(self, art, x, y, legend):
        if len(art.strip("\n").split("\n")[0]) <= KEPT_WHOLE:
            self.whole(art, x, y, legend)
        else:
            super().grid(art, x, y, legend)


def drawn(draw, board=Sprite):
    s = board(64, 66, 2)
    draw(s)
    return s


def rect(s, left, low, right, high):
    return (s.x >= left) & (s.x <= right) & (s.y >= low) & (s.y <= high)


def block(s, left, low, right, high, ramp, line="full", cast=0):
    mask = s.part(rect(s, left, low, right, high), ramp, line=line, tone=BASE, cast=cast)
    s.tone[rect(s, right, low, right, high)] = SHADOW
    s.tone[rect(s, left, low, right, low)] = SHADOW
    s.tone[rect(s, left, high, right - 1, high)] = LIT
    s.tone[rect(s, left, low + 1, left, high)] = LIT
    return mask


def dots(s, ramp, tone, *points):
    for x, y in points:
        s.dot(x, y, ramp, tone)


def stroke(s, points, ramp, tone=OUTLINE, width=0.6, within=None):
    mask = s.tube(points, [width])
    s.paint(mask if within is None else mask & within, ramp, tone)


def stamp(s, art, x, y, ramp, tone=OUTLINE):
    s.grid(art, x, y, {"#": (ramp, tone)})


def ellipse(s, x, y, rx, ry):
    mask = ((s.x - x) / rx) ** 2 + ((s.y - y) / ry) ** 2 < 0.97
    return mask if s.scale == 1 or min(rx, ry) < 4 else tidy(mask)


def turned(points, degrees, x=0, y=0):
    angle = np.radians(degrees)
    c, d = np.cos(angle), np.sin(angle)
    return [(x + px * c - py * d, y + px * d + py * c) for px, py in points]


def tag(s, x, y, mark="?"):
    marks = {"?": "##.\n..#\n.#.\n...\n.#.", "!": ".#.\n.#.\n.#.\n...\n.#.", "price": "\n".join(["#.#.#"] * 5)}
    s.part(rect(s, x - 3, y - 7, x + 3, y), "cream", line="full", tone=BASE)
    s.dot(x, y, "cream", OUTLINE)
    stamp(s, marks[mark], x - marks[mark].index("\n") // 2, y - 2, "pink", SHADOW)
