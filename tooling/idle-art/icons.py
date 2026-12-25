from dataclasses import replace

from PIL import Image

from canvas import BASE, LIT, OUTLINE, SHADOW, SHINE, Frame, Sprite, grown, shifted
from glyphs import GLYPHS

SHAPES = {
    "cat": """
#..........#
##........##
#.#......#.#
#..######..#
#..........#
#.##....##.#
#.##....##.#
#....##....#
#..........#
.#........#.
..########..""",
    "demands": """
.##########.
#..........#
#....##....#
#....##....#
#....##....#
#..........#
#....##....#
#..........#
.###.######.
...#.#......
...##.......""",
    "album": """
#####..#####
#....##....#
#....##....#
#.##.##.##.#
#.##.##.##.#
#....##....#
#.##.##.##.#
#....##....#
#....##....#
#####..#####
.....##.....""",
    "nextLife": """
...##..##...
...##..##...
.#........#.
##..####..##
##.######.##
..########..
..########..
.##########.
.##########.
..###..###..""",
    "settings": """
.....##.....
.##.####.##.
.##########.
..###..###..
.###....###.
####....####
####....####
.###....###.
..###..###..
.##########.
.##.####.##.
.....##.....""",
    "lock": """
...#####...
..##...##..
..#.....#..
..#.....#..
###########
#.........#
#....#....#
#....#....#
#.........#
###########""",
    "check": """
..........##
.........##.
........##..
##.....##...
.##...##....
..##.##.....
...###......
....#.......""",
    "close": """
##......##
.##....##.
..##..##..
...####...
....##....
...####...
..##..##..
.##....##.
##......##""",
}

FISH_MARKS = [(-5, 7), (-1, 8), (0, 6), (-1, 4)]


def flat(art):
    rows = art.strip("\n").split("\n")
    s = Sprite(len(rows[0]) + 2, len(rows) + 2, 1)
    s.grid(art, -(s.cx - 1), len(rows) - 1, {"#": ("ink", OUTLINE)})
    return s.frame()


def treat():
    s = Sprite(18, 14, 1)
    s.part(s.poly([(3, 6), (8, 10), (8, 10), (7, 6), (8, 2), (8, 2)], 1), "butter", radius=3)
    s.part(s.poly([(-8, 5.4), (-4, 10), (1, 10), (5, 6), (1, 1.6), (-4, 1.6)]), "butter", radius=5)
    for (x, y), tone in zip(FISH_MARKS, (OUTLINE, SHADOW, SHADOW, SHADOW)):
        s.dot(x, y, "butter", tone)
    return s.frame()


def purr_power():
    s = Sprite(16, 16, 1)
    s.part(
        s.poly([(0, 1), (-7, 7), (-7, 12), (-3.5, 13.6), (0, 11), (0, 11), (3.5, 13.6), (7, 12), (7, 7)], 1),
        "pink",
        radius=5,
    )
    for x, y in (
        (-3, 10),
        (-3, 9),
        (3, 10),
        (3, 9),
        (-1, 11),
        (1, 11),
        (-1, 10),
        (1, 10),
        (0, 8),
        *((x, 7) for x in (-1, 0, 1)),
        *((x, 6) for x in range(-2, 3)),
    ):
        s.dot(x, y, "pink", SHINE)
    return s.frame()


def universe_star():
    s = Sprite(16, 16, 1)
    points = [
        (0, 14.4),
        (2.4, 9.4),
        (7.6, 8.8),
        (3.8, 5.2),
        (4.8, 0.4),
        (0, 2.8),
        (-4.8, 0.4),
        (-3.8, 5.2),
        (-7.6, 8.8),
        (-2.4, 9.4),
    ]
    s.part(s.poly(points, 0), "butter", radius=5)
    s.dot(-2, 9, "butter", SHINE)
    return s.frame()


def paw():
    s = Sprite(16, 16, 1)
    s.part(s.oval(0, 4.6, 4.6, 3.8), "toast", radius=4)
    for x, y in ((-5.6, 8), (-2, 11.4), (2, 11.4), (5.6, 8)):
        s.part(s.oval(x, y, 1.8, 2), "toast", radius=2, line="full")
    return s.frame()


def digit(char):
    if char.isspace():
        return Frame(Image.new("RGBA", (4, 11)), (2, 8), trim=False)
    rows = GLYPHS[char].split("/")
    s = Sprite(len(rows[0]) + 2, 11, 3)
    s.grid("\n".join(rows), 1 - s.cx, 6, {"#": ("butter", LIT)})
    inside = s.filled
    s.tone[inside & (s.y < 2)] = BASE
    border = grown(inside) & ~inside
    border |= shifted(border, 0, 1) & ~inside
    s.material[border], s.tone[border] = "butter", OUTLINE
    return replace(s.frame(), trim=False)


ICONS = {
    **{name: (lambda art=art: flat(art)) for name, art in SHAPES.items()},
    "treat": treat,
    "purrPower": purr_power,
    "star": universe_star,
    "paw": paw,
}
