import numpy as np

from canvas import BASE, LIT, OUTLINE, SHADOW, Sprite, drawn_at, tidy

KEPT_WHOLE = 5
STANDING = 0.64


def drawn(draw, scale=1, beat=0):
    with drawn_at(scale, beat):
        s = Sprite(64, 66, 2)
        draw(s)
    return s


def beat(s, *offsets):
    return offsets[s.beat % len(offsets)]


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
    width = len(art.strip("\n").split("\n")[0])
    put = s.whole if s.scale < 1 and width <= KEPT_WHOLE else s.grid
    put(art, x, y, {"#": (ramp, tone)})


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
