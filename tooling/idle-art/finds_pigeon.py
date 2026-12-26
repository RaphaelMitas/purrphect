import numpy as np

from canvas import BASE, LIT, OUTLINE, SHADOW, SHINE, bezier
from finds_kit import beat, block, dots, ellipse, rect, stamp, stroke, turned
from little import little_pigeon, place


def crust(s):
    loaf = s.poly([(-13, 1), (13, 1), (13, 16), (18, 20), (17, 28), (8, 32), (-8, 32), (-17, 28), (-18, 20), (-13, 16)])
    hole = s.poly([(-8, 6), (8, 6), (8, 18), (12, 21), (11, 25), (5, 27), (-5, 27), (-11, 25), (-12, 21), (-8, 18)])
    s.part(loaf & ~hole, "toast", radius=4)
    dots(s, "toast", LIT, (-9, 4), (-6, 4), (6, 29), (-5, 30), (-15, 24), (14, 24))
    s.part(s.poly([(4, 6), (9, 6), (9, 11)], 0), "cream", tone=BASE)
    dots(s, "cream", SHADOW, (6, 8))
    dots(s, "toast", BASE, (19, 3), (21, 6), (22, 2))


def bus_ticket(s):
    at = lambda points: turned(points, -14, 0, 18)
    paper = s.poly(
        at([(-10, -16), (-6, -14), (-3, -16), (0, -14), (3, -16), (6, -14), (10, -16), (10, 17), (-10, 17)]), 0
    )
    s.part(paper & ~ellipse(s, 5, 9, 3, 3), "cream", radius=3)
    s.paint(s.poly(at([(-10, 9), (10, 9), (10, 17), (-10, 17)]), 0) & paper, "mint", BASE)
    for y, half in ((5, 7), (1, 5), (-3, 7)):
        stroke(s, at([(-7, y), (-7 + half * 2, y)]), "cream", OUTLINE, 0.5, paper)
    bus = "#########.\n#.#.#.#.##\n#.#.#.#.##\n##########\n.##....##."
    stamp(s, bus, -1, 32, "mint", OUTLINE)
    stroke(s, at([(-8, -9), (-1, -7)]), "pink", BASE, 0.9, paper)
    stroke(s, at([(-6, -5), (-3, -11)]), "pink", BASE, 0.9, paper)


def paper_clip(s):
    path = [(-5, 8), (-5, 26), (-4, 29), (0, 31), (4, 29), (5, 26), (5, 7), (4, 4), (1, 2), (-2, 2)]
    path += [(-6, 3), (-9, 7), (-9, 28), (-8, 32), (-4, 36), (1, 36), (7, 35), (10, 30), (10, 11)]
    s.part(s.tube(turned(path, -24, -6, 0), [1.1]), "steel", radius=2)


def feather(s):
    spine = bezier([(-13, 1), (-6, 14), (0, 24), (9, 36)], 30)
    s.part(s.tube(spine[8:], [2, 5, 7.6, 8.6, 8, 5]), "mint", radius=8)
    for i in range(10, 26, 4):
        x, y = spine[i]
        s.paint(s.tube([(x, y), (x - 9, y + 5)], [0.5]), "mint", SHADOW)
        s.paint(s.tube([(x, y), (x + 9, y - 1)], [0.5]), "mint", SHADOW)
    s.part(ellipse(s, 5, 30, 5.4, 5.8), "butter", line="soft", tone=BASE)
    s.part(ellipse(s, 5, 30, 3.6, 4), "sky", line="none", tone=BASE)
    s.part(ellipse(s, 5, 29, 1.8, 2), "plum", line="none", tone=OUTLINE)
    s.part(s.tube(spine[:12], [0.7]), "cream", tone=BASE)
    stroke(s, spine[10:22], "cream", LIT, 0.5)


def someones_letter(s):
    block(s, -18, 2, 18, 26, "cream")
    s.paint(s.poly([(-18, 2), (0, 15), (18, 2)], 0), "cream", SHADOW)
    s.part(s.poly([(-18, 27), (18, 27), (2, 12), (-2, 12)], 0), "cream", tone=LIT, line="soft")
    s.part(ellipse(s, 0, 13, 4.6, 4.6), "pink", radius=4)
    stamp(s, "#.#\n###\n.#.", -1, 14, "pink", OUTLINE)
    foot = "#..#..#\n.#.#.#.\n..###..\n...#..."
    stamp(s, foot, 8, 9, "steel", SHADOW)
    stamp(s, foot, -16, 7, "steel", SHADOW)
    s.part(rect(s, 11, 19, 15, 24), "sky", tone=BASE, line="soft")


def weather_vane(s):
    s.part(s.tube([(0, 1), (0, 25)], [0.9]), "steel", radius=2)
    block(s, -5, 0, 5, 2, "steel")
    s.part(s.tube([(-14, 15), (14, 15)], [0.7]), "steel", tone=BASE)
    for x in (-15, 15):
        s.part(ellipse(s, x, 15, 2, 2), "steel", radius=2)
    s.part(s.tube([(-18, 25), (15, 25)], [0.8]), "butter", tone=BASE)
    s.part(s.poly([(14, 29), (21, 25), (14, 21)], 0), "butter", radius=3)
    s.part(s.poly([(-20, 29), (-15, 29), (-13, 25), (-15, 21), (-20, 21), (-18, 25)], 0), "butter", radius=3)
    bird = [(-12, 38), (-9, 32), (-3, 28), (5, 28), (9, 33), (8, 40), (4, 42), (1, 39), (-2, 34), (-7, 35)]
    s.part(s.poly(bird), "butter", radius=5)
    s.part(s.poly([(8, 39), (13, 37), (8, 36)], 0), "butter", tone=SHADOW)
    dots(s, "butter", OUTLINE, (5, 39))


def street_sign(s):
    block(s, -2, 1, 1, 46, "steel")
    s.part(ellipse(s, -0.5, 47, 2.6, 2.4), "steel", radius=3)
    block(s, -7, 0, 6, 2, "steel")
    upper = s.poly([(-19, 34), (13, 34), (20, 38.5), (13, 43), (-19, 43)], 0)
    s.part(upper, "mint", tone=BASE, line="full", cast=2)
    lower = s.poly([(17, 21), (-15, 21), (-22, 25.5), (-15, 30), (17, 30)], 0)
    s.part(lower, "sky", tone=BASE, line="full", cast=2)
    for mask, ramp in ((upper, "mint"), (lower, "sky")):
        s.tone[mask & ~np.roll(mask, 1, axis=0)] = LIT
        s.tone[mask & ~np.roll(mask, -1, axis=0)] = SHADOW
    fish = "..###...#\n.#####.##\n##.######\n.#####.##\n..###...#"
    stamp(s, fish, -15, 40, "cream", SHINE)
    dots(s, "cream", SHINE, *((x, y) for x in range(-2, 11, 2) for y in (37, 39, 40) if (x + y) % 5))
    bread = ".#####.\n#######\n#######\n.#####.\n.#####."
    stamp(s, bread, 7, 28, "cream", SHINE)
    dots(s, "cream", SHINE, *((x, y) for x in range(-12, 4, 2) for y in (24, 26, 27) if (x * 2 + y) % 5))


def clock(s, hours, minutes, face="cream"):
    block(s, -2, 1, 1, 10, "plum")
    block(s, -8, 0, 7, 2, "plum")
    s.part(rect(s, -5, 9, 4, 11), "butter", tone=BASE, line="full")
    s.part(ellipse(s, -0.5, 27, 16.4, 16.4), "plum", radius=6)
    s.part(ellipse(s, -0.5, 27, 13, 13), face, line="full", tone=BASE)
    s.paint(ellipse(s, -0.5, 27, 13, 13) & ~ellipse(s, 0.6, 25.8, 13, 13), face, LIT)
    for i in range(12):
        angle = np.pi * i / 6
        x, y = -0.5 + 10.6 * np.sin(angle), 27 + 10.6 * np.cos(angle)
        s.dot(round(x), round(y), "plum", OUTLINE if i % 3 == 0 else SHADOW)
    for turn, length, width in ((hours, 6, 1), (minutes, 9.4, 0.6)):
        if turn is None:
            continue
        angle = 2 * np.pi * turn
        stroke(s, [(-0.5, 27), (-0.5 + length * np.sin(angle), 27 + length * np.cos(angle))], "plum", OUTLINE, width)
    s.part(ellipse(s, -0.5, 27, 1.6, 1.6), "pink", tone=BASE, line="none")
    for side in (-1, 1):
        s.part(s.tube(bezier([(side * 4 - 0.5, 7), (side * 13, 7), (side * 11, 13)]), [0.7]), "butter", tone=BASE)


def clock_on_time(s):
    clock(s, 0.83, 0.17 + beat(s, 0, 0.05, 0.1, 0.05))
    s.part(ellipse(s, -0.5, 45, 2.4, 2.2), "butter", radius=2)


def clock_running_late(s):
    clock(s, 0.0, 0.29 + beat(s, 0, 0.03, 0.03, 0))
    little_pigeon(s, 0, 27 - beat(s, 0, 2, 2, 0))


def clock_moved_into(s):
    clock(s, None, None)
    s.part(ellipse(s, -0.5, 26, 7.6, 8.6), "plum", tone=OUTLINE, line="full")
    s.part(rect(s, 7, 17, 11, 34), "butter", radius=3, line="full")
    s.dot(8, 25, "plum", OUTLINE)
    little_pigeon(s, -6 - beat(s, 0, 4, 4, 0), 19, left=True)
    s.part(rect(s, -9, 16, 7, 18), "butter", tone=LIT, line="full")


EGG = """
.kk.
kwwk
kwck
.kk."""


def clock_out_of_service(s):
    clock(s, 0.5, 0.5)
    for x, y in ((-8, 43), (-4, 42), (0, 43), (4, 42), (8, 43)):
        s.part(s.tube([(x - 6, y - 1), (x + 6, y + 2)], [1]), "card", radius=2, line="full")
    little_pigeon(s, -10, 45 + beat(s, 0, 2, 0, 0))
    for x in (6, 9):
        place(s, EGG, x, 45, k=("cream", OUTLINE), w=("cream", SHINE))
    s.part(rect(s, -10, 16, 9, 22), "pink", tone=BASE, line="full", cast=2)
    for x in (-7, 2):
        stamp(
            s,
            "####\n..#.\n.#..\n####",
            x,
            20 + (beat(s, 0, 2, 0, -2) if x < 0 else beat(s, 0, 0, 2, 0)) * (s.beat > 0),
            "cream",
            SHINE,
        )


PIGEON = {
    "crust": crust,
    "busTicket": bus_ticket,
    "paperClip": paper_clip,
    "feather": feather,
    "someonesLetter": someones_letter,
    "weatherVane": weather_vane,
    "streetSign": street_sign,
    "stationClock": (clock_on_time, clock_running_late, clock_moved_into, clock_out_of_service),
}
