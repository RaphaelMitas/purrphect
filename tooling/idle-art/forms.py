from dataclasses import replace

import numpy as np

from canvas import (
    BASE,
    LIT,
    OUTLINE,
    SHADOW,
    SHINE,
    Sprite,
    bezier,
    mirror,
    spikes,
    tidy,
)
from cat import face, head, head_outline, star, toes, treading
from pile import RIGHT_EDGE

TOAST = {
    "body": "cream",
    "belly": "cream",
    "mark": "toast",
    "paw": "toast",
    "line": "toast",
    "inner": "pink",
    "iris": "mint",
    "white": "cream",
    "mouth": "pink",
    "nose": "pink",
    "blush": "pink",
    "whisker": "cream",
}
SCRUFFY = {**TOAST, "body": "toast", "paw": "cream", "line": "brown", "stripe": "brown", "leaf": "mint"}
TIGER = {**SCRUFFY, "body": "orange", "mane": "brown", "flame": "butter"}
SEER = {
    **TOAST,
    "mark": "lavender",
    "paw": "lavender",
    "line": "plum",
    "iris": "butter",
    "whisker": "lavender",
    "veil": "plum",
}
NEBULA = {**SEER, "body": "lavender", "paw": "cream", "line": "lavender"}
NIGHT = {**SEER, "body": "plum", "paw": "lavender", "tip": "lavender", "collar": "lavender"}

SMALL_MOON = """
.bb.
b...
bb..
.bbb"""
MOON = """
..bbb.
.bb...
bb....
bb....
bbb...
.bbbbb
..bbb."""
LEAF = """
.kkk..
kaabk.
kabbbk
.kbbsk
..kkkk"""


def footed(points, up):
    return [(x, y + up if y < 10 else y) for x, y in points]


def pushing_hand(pose, size):
    x = RIGHT_EDGE + size - pose.push
    return x + size * 1.6 * (1 - pose.reach), size - 1 + size * 5 * (1 - pose.reach)


def pushing_arm(s, shoulder, pose, size, drift=0):
    x, y = pushing_hand(pose, size)
    x -= drift
    elbow = ((shoulder[0] + x) / 2 + size * 0.7, (shoulder[1] + y) / 2)
    arm = s.part(s.tube([shoulder, elbow, (x, y)], [size]), "body", radius=size * 1.5, line="full")
    s.paint(s.oval(x, y, size * 1.7, size * 1.4) & arm, "paw")
    for toe in (-1, 1):
        for up in range(round(size / 2)):
            s.dot(round(x + toe * size / 3), round(y - size) + 1 + up, "paw", SHADOW)
    s.match_outline()


def kitten(pose):
    s = Sprite(56, 52)
    lift = pose.act
    curve = bezier([(7, 4), (17, 0), (20, 8), (13 + pose.tail, 12), (18 + pose.tail, 19)])
    tail = s.part(s.tube(curve, [2.7, 2.3]), "body")
    s.paint(s.tube(curve[12:], [3]) & tail, "mark")
    top = 18 - pose.breathe
    s.part(s.poly(mirror([(0, 0), (7, 0), (10.5, 2), (11, 6), (9.4, 11), (7, 15), (6, top)])), "body", radius=8)
    for side in (-1, 1):
        s.part(s.oval(side * 9, 5, 4, 4.6), "body", radius=5, line="soft")
        s.part(s.oval(side * 10.6, 1.9, 3.2, 1.7), "paw", radius=3, line="full")
    for side in (-1, 1):
        if side > 0 and (lift or pose.reach):
            continue
        up = treading(pose, side, 4)
        points = [(0.6, 0), (5.6, 0), (6, 2), (5, 5), (5, 12), (0.6, 12)]
        leg = s.poly([(side * x, y) for x, y in footed(points, up)])
        s.part(leg, "body", radius=4, line="full" if up else "soft")
        s.paint(s.oval(side * 3, up + 1, 4.4, 3.4) & leg, "paw")
        if not up:
            toes(s, round(side * 3.2), "paw", 1)
    s.match_outline()
    _, x, y = head(s, 0, round(12 - pose.breathe), 15, 17, 7.5, pose, eye="kitten", cap="mark")
    if lift:
        hand = (x + 6.4, y + 0.5 + 5.2 * (lift - 1))
        arm = s.part(s.tube([(5.5, 9), (9.5, 8 + 2 * lift), hand], [2.7, 2.6, 2.7]), "body", radius=4, line="full")
        s.paint(s.oval(*hand, 4.6, 4) & arm, "paw")
        s.match_outline()
        if pose.mouth == "lick":
            for dx, dy in ((-2, 2), (-1, 2), (-2, 1), (-1, 1), (0, 2)):
                s.dot(round(hand[0]) + dx, round(hand[1]) + dy, "mouth", BASE)
    if pose.reach:
        pushing_arm(s, (6, 10), pose, 2.7)
    return s.frame(TOAST)


def loaf(pose):
    s = Sprite(76, 52)
    melt = pose.act * 4
    top = 25 - pose.breathe - melt * 1.6
    body = s.poly(
        [
            (-19 - melt, 0),
            (24 + melt, 0),
            (27 + melt, 3),
            (27 + melt, 13 - melt),
            (24 + melt, top - 3),
            (18, top),
            (-8, top),
            (-20 - melt, top - 4),
            (-23 - melt, 9 - melt),
            (-23 - melt, 3),
        ]
    )
    s.part(body, "body", radius=12)
    crust = top - 12
    s.paint(
        s.poly(
            [
                (-34, 44),
                (-34, crust - 2),
                (-20, crust),
                (-6, crust - 1.6),
                (8, crust),
                (20, crust - 2),
                (36, crust),
                (36, 44),
            ],
            1,
        )
        & body,
        "mark",
    )
    for x in (10, 17):
        s.paint(s.tube([(x - 2, top - 3), (x + 3, top - 8 + melt)], [1.0]) & body, "mark", SHINE)
    s.match_outline()
    y = round(top)
    s.part(
        s.poly(
            [
                (11 - melt / 2, y - 1),
                (19 + melt / 2, y - 1),
                (19 + melt / 2, y + 2.4 - melt / 4),
                (11 - melt / 2, y + 2.4 - melt / 4),
            ],
            0,
        ),
        "butter",
    )
    for x, down, tone in ((17, 2, BASE), (17, 3, SHADOW), (12, 2, BASE)):
        s.dot(x, y - down, "butter", tone)
    for x in (-13,) if pose.reach else (-13, -4):
        up = treading(pose, 1 if x > -8 else -1, 4)
        s.part(s.oval(x, up + 1.9, 3.8 + melt / 4, 2), "paw", radius=3, line="full")
        if not up:
            toes(s, x, "paw", 2, 1)
    if pose.reach:
        pushing_arm(s, (6, 9), pose, 2.8)
    head(s, -8, round(8 - pose.breathe - melt), 16, 18, 7.5, pose, cap="mark")
    return s.frame(TOAST)


def quilt(s, area):
    column, row = (s.x + 90) // 9, (s.y + 80) // 8
    seam = area & (((s.x + 90) % 9 == 0) | ((s.y + 80) % 8 == 0))
    pick = (column * 5 + row * 3) % 7
    for number, ramp in ((1, "pink"), (4, "butter"), (6, "cream")):
        s.paint(area & (pick == number), ramp)
    s.tone[seam & (s.tone > OUTLINE)] = SHADOW
    s.paint(area & (s.y <= 2), "pink", SHADOW)
    s.match_outline()
    s.material[(s.material == "mint") & (s.y <= 2)] = "pink"


def duvet(pose):
    s = Sprite(84, 68)
    b = pose.breathe
    train = s.part(s.poly([(8, 0), (33, 0), (36, 2), (33, 5), (24, 9), (12, 20)]), "mint", radius=8)
    cloak = s.poly(
        [
            (-25, 0),
            (24, 0),
            (26, 3),
            (22, 13),
            (17, 25 - b),
            (13, 33 - b),
            (-13, 33 - b),
            (-17, 25 - b),
            (-23, 13),
            (-27, 3),
        ]
    )
    s.part(cloak, "mint", radius=14)
    quilt(s, cloak | train)
    x, y = pose.turn, round(19 - b) + pose.nod
    s.part(
        s.poly([(px + x, py + y - 2) for px, py in head_outline(20, 23, 10, 0.6, pose.ear, 0)]),
        "mint",
        cast=2,
        line="full",
    )
    s.part(s.oval(x, y + 9, 17, 12), "pink", line="full", tone=BASE)
    opening = s.part(s.oval(x, y + 8.6, 15, 10), "body", line="soft")
    hood = [
        (x - 40, y + 40),
        (x - 40, y + 10),
        (x - 11, y + 11.5),
        (x - 5, y + 10),
        (x - 1.6, y + 6.5),
        (x + 1.6, y + 6.5),
        (x + 5, y + 10),
        (x + 11, y + 11.5),
        (x + 40, y + 10),
        (x + 40, y + 40),
    ]
    s.paint(s.poly(hood, 1) & opening, "mark")
    face(s, x, y + 6, pose, "calm", 3)
    rise = round(pose.act * 7)
    if rise:
        pulled = s.oval(x, y + 9, 17, 12) & (s.y < y - 3 + rise)
        s.part(tidy(pulled), "mint", radius=6, line="full")
        s.paint(pulled & (s.y >= y - 5 + rise), "pink", BASE)
    for side in (-1,) if pose.reach else (-1, 1):
        tread = treading(pose, side, 3) - treading(pose, -side, 2)
        s.part(s.oval(x + side * 5, y - 3 + rise + tread, 3.4, 2.4), "paw", radius=3, line="full")
    if pose.reach:
        pushing_arm(s, (10, 15), pose, 3.2)
    return s.frame(TOAST)


def household(pose):
    s = Sprite(128, 104)
    b, beat = pose.breathe, pose.beat
    s.part(s.poly([(33, 46), (41, 46), (41, 66), (33, 66)], 0), "brown", radius=4)
    s.part(s.poly([(31, 65), (43, 65), (43, 68), (31, 68)], 0), "brown", radius=3)
    puff = 1 + pose.act * 0.5
    for i, (x, y, r) in enumerate(((38, 74, 3), (42, 81, 4), (39, 89, 5))):
        sway = (beat + i) % 3 - 1
        s.part(s.oval(x + sway, y + pose.act * 2 * i, (r + 0.4) * puff, r * puff), "cream", radius=4, line="soft")
    body = s.poly(
        [
            (-44, 0),
            (52, 0),
            (56, 4),
            (55, 22),
            (48, 40 - b),
            (34, 54 - b),
            (12, 59 - b),
            (-14, 56 - b),
            (-34, 42),
            (-46, 20),
            (-48, 5),
        ]
    )
    s.part(body, "body", radius=24)
    eaves = 27 + 3 * np.cos(s.x / 5.5)
    roof = body & (s.y > eaves)
    s.paint(roof, "mark")
    s.paint(roof & (s.y <= eaves + 1.5), "mark", SHADOW)
    for row in range(33, 62, 6):
        along = (s.x + 60 + (0 if row // 6 % 2 else 5)) % 10 - 4
        scallop = row + np.maximum(0, np.abs(along) - 2)
        s.paint(roof & (np.abs(along) <= 4) & (s.y == scallop), "mark", SHADOW)
    lights = "butter" if pose.act < 1 else "plum"
    for x in (22, 38):
        s.part(s.poly([(x - 5, 11), (x + 5, 11), (x + 5, 21), (x, 24), (x - 5, 21)], 1), lights, radius=4, line="full")
        for i in range(-4, 5):
            s.dot(x + i, 16, lights, OUTLINE)
        for y in range(11, 23):
            s.dot(x, y, lights, OUTLINE)
    s.match_outline()
    curl = bezier([(50, 6), (60, 5 + pose.tail), (40, 2), (14, 5), (4, 5)])
    if pose.reach:
        x, y = pushing_hand(pose, 4)
        curl = bezier([(50, 6), (62, 8), (40, 0), (x + 14, y * 1.6), (x, y)])
    tail = s.part(s.tube(curl, [5, 4]), "body", line="full", radius=6)
    s.paint(s.tube(curl[14:], [5.4]) & tail, "mark")
    for x in (-33, -17):
        up = treading(pose, 1 if x > -25 else -1, 6)
        s.part(s.oval(x, up + 4, 7, 4.4), "paw", line="full", radius=6)
        if not up:
            toes(s, x, "paw", 2, 3, gap=4)
    s.match_outline()
    head(s, -24, round(12 - b), 24, 27, 12, pose, eye="calmLarge", gap=9, cap="mark", nose=9)
    return s.frame(TOAST)


def cheek_stripes(s, area, x, y, half, heights, length=5):
    for side in (-1, 1):
        for h in heights:
            wedge = [
                (x + side * (half + 3), y + h + 1.5),
                (x + side * (half - length), y + h),
                (x + side * (half + 3), y + h - 1),
            ]
            s.paint(s.poly(wedge, 0) & area, "stripe", SHADOW)


def scruff(pose):
    s = Sprite(92, 74)
    b, puff = pose.breathe, pose.act * 3
    curve = bezier([(6, 4), (34, -4), (29, 20), (21 + pose.tail, 46), (33 + pose.tail, 57)], 30)
    tail = s.tube(curve, [2.4, 2.4, 2.4, 3.4, 5, 6, 5.4, 3.6, 1.2])
    for i, side in ((12, 1), (14, -1), (16, 1), (18, -1), (20, 1), (22, -1), (24, 1)):
        (x, y), (ahead_x, ahead_y) = curve[i], curve[i + 1]
        along = np.array([ahead_x - x, ahead_y - y]) / np.hypot(ahead_x - x, ahead_y - y)
        out = side * np.array([along[1], -along[0]])
        root, tip = np.array([x, y]), np.array([x, y]) + out * (8.4 + puff) + along * 4
        tail |= s.poly([root + out * 3 - along * 4, tip, tip, root + out * 3 + along * 3], 0)
    s.part(tail, "body", radius=6)
    s.paint(s.bands(curve, (0.32, 0.46, 0.6), 9, 1.0) & tail, "stripe", SHADOW)
    s.paint(s.tube(curve[23:], [9]) & tail, "stripe")
    s.part(s.poly(mirror([(0, 0), (9, 0), (12, 1.5), (12.5, 8), (10, 16), (8, 24 - b)])), "body")
    for side in (-1, 1):
        s.part(s.oval(side * 9.4, 5, 4, 4.8), "body", radius=5, line="soft")
    for side in (-1, 1):
        if side > 0 and pose.reach:
            continue
        up = treading(pose, side, 5)
        points = [(0.6, 0), (6.4, 0), (6.8, 3), (5.4, 6), (5.4, 15), (0.6, 15)]
        leg = s.poly([(side * x, y) for x, y in footed(points, up)])
        s.part(leg, "body", radius=5, line="full" if up else "soft")
        s.paint(s.oval(side * 3.5, up + 1.4, 4.4, 3.4) & leg, "paw")
        if not up:
            toes(s, round(side * 3.6), "paw", 2)
    bib = [
        (-8, 22 - b),
        (8, 22 - b),
        (9, 16),
        (9, 16),
        (5.4, 15),
        (4, 10),
        (4, 10),
        (1.6, 13),
        (0, 8),
        (0, 8),
        (-1.6, 13),
        (-4, 10),
        (-4, 10),
        (-5.4, 15),
        (-9, 16),
        (-9, 16),
    ]
    s.part(s.poly(bib, 1), "belly", line="soft")
    if pose.reach:
        pushing_arm(s, (6, 13), pose, 3)
    x, y = pose.turn, round(17 - b) + pose.nod
    cheek = [
        (13, 16),
        (21 + puff, 12),
        (21 + puff, 12),
        (17, 8),
        (22 + puff, 3),
        (22 + puff, 3),
        (16, 1),
        (17 + puff, -5),
        (17 + puff, -5),
        (8, 0),
    ]
    ruff = s.part(s.poly([(px + x, py + y) for px, py in mirror(cheek)], 1), "body", line="full", cast=2)
    mask, x, y = head(
        s, 0, round(17 - b), 14, 17, 10, pose, eye="sly", gap=3, spread=1.6, muzzle="belly", whiskered=False
    )
    tuft = [
        (-5, 15),
        (-6, 21 + puff),
        (-6, 21 + puff),
        (-1, 18),
        (1, 23 + puff),
        (1, 23 + puff),
        (3, 18),
        (7, 20 + puff),
        (7, 20 + puff),
        (5, 14),
        (2, 13),
        (0, 11),
        (0, 11),
        (-2, 14),
    ]
    s.part(s.poly([(px + x, py + y) for px, py in tuft], 1), "body", line="soft")
    cheek_stripes(s, mask | ruff, x, y, 15, (4, 8), 4)
    s.grid(
        LEAF, x + 7, y + 22, {"k": ("leaf", OUTLINE), "a": ("leaf", LIT), "b": ("leaf", BASE), "s": ("leaf", SHADOW)}
    )
    return s.frame(SCRUFFY)


def lynx(pose):
    s = Sprite(112, 78)
    b, bow = pose.breathe, pose.act
    drop = 13 * bow
    lowered = lambda x, y: (x, y - drop * float(np.clip((22 - x) / 40, 0, 1)))
    s.part(s.poly(spikes(42, 36 + pose.tail * 0.6 + 4 * bow, 4, 4.4, 9, 5)), "stripe", line="full", radius=5)
    for x, front in ((24, False),) if pose.reach else ((-2, True), (24, False)):
        if front:
            reach, up = 13 * bow, treading(pose, 1, 6)
            points = [
                (x - 5 - reach, 0),
                (x + 5 - reach, 0),
                (x + 6 - reach, 4),
                (x + 6, 22 - drop),
                (x - 6, 22 - drop),
                (x - 6 - reach, 4),
            ]
            leg = s.poly(footed(points, up) if up else points)
        else:
            up = 0
            leg = s.poly(
                [
                    (x - 7, 24),
                    (x + 8, 24),
                    (x + 7, 14),
                    (x + 3, 9),
                    (x + 4, 0),
                    (x - 7, 0),
                    (x - 6, 5),
                    (x - 3, 10),
                    (x - 7, 16),
                ]
            )
        s.part(leg, "body", line="full", radius=6)
        s.tone[leg & (s.tone > SHADOW)] = SHADOW
        s.paint(leg & (s.y < up + 4), "paw", SHADOW)
    torso = [
        (-22, 20),
        (-18, 12),
        (-6, 11),
        (8, 15),
        (20, 19),
        (34, 18),
        (42, 26),
        (41, 36),
        (33, 42 - b),
        (22, 40 - b),
        (12, 37 - b),
        (0, 40 - b),
        (-12, 43 - b),
        (-22, 36),
    ]
    body = s.part(s.poly([lowered(x, y) for x, y in torso]), "body", radius=12)
    for x, y in ((6, 27), (15, 26), (24, 29)):
        x, y = lowered(x, y)
        s.paint(s.poly([(x - 2.4, y + 16), (x + 2.6, y + 16), (x + 0.6, y), (x + 0.6, y)], 0) & body, "stripe", SHADOW)
    hip = s.part(s.oval(32, 26, 10.4, 12), "body", radius=9, line="soft")
    for x, y in ((42, 33), (43, 27), (43, 21)):
        s.paint(s.poly([(x + 2, y + 1.8), (x - 9, y - 1), (x + 2, y - 1.2)], 0) & hip, "stripe", SHADOW)
    hind = s.poly([(24, 20), (41, 20), (41, 14), (37, 9), (38, 4), (38, 0), (25, 0), (25, 4), (30, 10), (25, 15)])
    s.part(hind, "body", line="soft", radius=6)
    s.paint(hind & (s.y < 5), "paw")
    toes(s, 31, "paw", 2, 2, gap=4)
    shoulder = lowered(-12, 26)
    s.part(s.oval(*shoulder, 11, 12 - 3 * bow), "body", radius=9, line="soft")
    x, reach, up = -19, 17 * bow, treading(pose, -1, 6)
    points = [
        (x - 7 - reach, 0),
        (x + 6 - reach, 0),
        (x + 7 - reach, 4),
        (x + 5 - reach * 0.7, 9),
        (x + 9, 24 - drop),
        (x - 5, 24 - drop),
        (x - 6 - reach * 0.7, 9),
        (x - 8 - reach, 4),
    ]
    leg = s.poly(footed(points, up) if up else points)
    s.part(leg, "body", line="full", radius=7)
    s.paint(leg & (s.y < up + 6), "paw")
    if not up:
        toes(s, round(x - 0.5 - reach), "paw", 3, 2, gap=3)
    if pose.reach:
        pushing_arm(s, (0, 21), pose, 5)
    s.match_outline()
    hx, hy = -15 - round(5 * bow), round(23 - b - drop * 1.1)
    x, y = hx + pose.turn, hy + pose.nod
    ruff = [
        (0, -12),
        (0, -12),
        (3, -5),
        (9, -9),
        (9, -9),
        (12, -3),
        (23, -4),
        (23, -4),
        (20, 3),
        (28, 5),
        (28, 5),
        (21, 10),
        (27, 13),
        (27, 13),
        (18, 18),
    ]
    s.part(s.poly([(px + x, py + y) for px, py in mirror(ruff)], 1), "belly", line="full", cast=3)
    mask, x, y = head(
        s, hx, hy, 18, 21, 11, pose, eye="sly", gap=5, spread=2.4, muzzle="belly", whiskered=False, nose=6
    )
    for side in (-1, 1):
        s.paint(
            s.poly([(x + side * 9, y + 31), (x + side * 22, y + 33), (x + side * 20, y + 25)], 0) & mask,
            "stripe",
            SHADOW,
        )
        for i, out in enumerate((0, 0, 1, 1, 2, 2)):
            for thick in (1, 2):
                s.dot(x + side * (19 - thick + out), y + 31 + i, "stripe", OUTLINE)
    cheek_stripes(s, mask, x, y, 19, (7, 12))
    for dx in (-4, 0, 4):
        s.paint(
            s.tube([(x + dx * 1.2, y + 22), (x + dx * 0.9, y + (15 if dx else 13.6))], [1.0]) & mask, "stripe", SHADOW
        )
    return s.frame(TIGER)


def flame(s, x, y, size, sway):
    outline = [
        (-7, -5),
        (-9, 4),
        (-5, 9),
        (-2 + sway, 18),
        (-2 + sway, 18),
        (3, 9),
        (7, 12),
        (7, 12),
        (9, 2),
        (6, -5),
        (0, -8),
    ]
    s.part(s.poly([(x + px * size, y + py * size) for px, py in outline]), "flame", radius=5)
    core = [(-3, -5), (-4, 3), (0 + sway / 2, 9), (0 + sway / 2, 9), (4, 2), (3, -5)]
    s.paint(s.poly([(x + px * size, y + py * size) for px, py in core]), "flame", SHINE)


def firemane(pose):
    s = Sprite(132, 120)
    b, sway, roar = pose.breathe, pose.tail, pose.act
    for side in (-1, 1):
        curve = bezier(
            [
                (side * 18, 6),
                (side * 60, -8),
                (side * 58, 34),
                (side * (27 + sway / 2), 48),
                (side * (52 + sway / 2), 76),
            ],
            30,
        )
        tail = s.part(s.tube(curve, [5, 4.6, 5, 5.4, 4.6]), "body", radius=7)
        s.paint(s.bands(curve, (0.38, 0.54, 0.7), 9, 1.4) & tail, "stripe", SHADOW)
        flame(s, *curve[-1], 0.85 + 0.25 * roar, (pose.beat % 3 - 1) * 1.5)
    s.part(s.poly(mirror([(0, 0), (22, 0), (30, 3), (31, 14), (26, 28), (24, 46 - b)])), "body", radius=18)
    for side in (-1, 1):
        s.part(s.oval(side * 22, 10, 10, 11), "body", line="soft")
        s.part(s.oval(side * 24, 3.4, 9, 4), "paw", line="full", radius=5)
        toes(s, side * 25, "paw", 2, 2, gap=4)
    for side in (-1,) if pose.reach else (-1, 1):
        up = treading(pose, side, 7)
        points = [(1, 0), (14, 0), (15, 4), (12.6, 9), (14, 40), (1, 40)]
        leg = s.poly([(side * x, y) for x, y in footed(points, up)])
        s.part(leg, "body", line="full" if up else "soft")
        s.paint(s.oval(side * 7.5, up + 2.4, 9.4, 5.4) & leg, "paw")
        if not up:
            toes(s, side * 7, "paw", 3, 2, gap=3)
    if pose.reach:
        pushing_arm(s, (10, 34), pose, 6)
    s.match_outline()
    x, y = pose.turn, round(42 - b) + pose.nod
    locks = [
        (0, 52),
        (0, 52),
        (6, 43),
        (17, 48),
        (17, 48),
        (19, 38),
        (32, 39),
        (32, 39),
        (30, 29),
        (42, 24),
        (42, 24),
        (35, 17),
        (43, 8),
        (43, 8),
        (33, 5),
        (37, -7),
        (37, -7),
        (25, -6),
        (24, -18),
        (24, -18),
        (13, -12),
        (8, -23),
        (8, -23),
        (0, -14),
    ]
    grow = 1 + 0.10 * roar
    s.part(
        s.poly([(x + px * grow + sway * 0.3, y + 12 + (py - 12) * grow) for px, py in mirror(locks)], 1),
        "mane",
        line="full",
        cast=4,
        radius=11,
    )
    s.part(
        s.poly([(x + px * 0.78, y + 12 + (py - 12) * 0.76) for px, py in mirror(locks)], 1),
        "mane",
        line="soft",
        radius=8,
    )
    mask, x, y = head(
        s,
        0,
        round(42 - b),
        22,
        25,
        10,
        pose,
        eye="slyLarge",
        gap=7,
        spread=1.0,
        muzzle="belly",
        whiskered=False,
        nose=8,
    )
    cheek_stripes(s, mask, x, y, 23, (9, 14), 7)
    return s.frame(TIGER)


def oracle(pose):
    s = Sprite(72, 84)
    b = pose.breathe
    up = 5 + round(b) + round(pose.act * 6)
    at = lambda points: [(x, y + up) for x, y in points]
    s.part(s.poly(at(mirror([(0, 0), (8, 0), (12, 1.5), (12.5, 8), (9, 18), (6, 27), (6, 38)]))), "body")
    for side in (-1, 1):
        s.part(s.oval(side * 8.8, 5.4 + up, 4, 5.4), "body", radius=5, line="soft")
        if side > 0 and pose.reach:
            continue
        tread = treading(pose, side, 5)
        points = [(0.5, 0), (5, 0), (5.6, 2), (4, 5), (4, 22), (0.5, 22)]
        leg = s.poly(at([(side * x, y) for x, y in footed(points, tread)]))
        s.part(leg, "body", radius=4, line="full" if tread else "soft")
        s.paint(leg & (s.y < up + tread + 4), "paw")
    sway = pose.tail
    curve = bezier(at([(10, 5), (21, 8), (24, 0), (24, 14), (14 + sway, 18), (24 + sway, 27)]))
    tail = s.part(s.tube(curve, [2.6, 2]), "body", line="full")
    s.paint(s.tube(curve[15:], [3]) & tail, "mark")
    if pose.reach:
        pushing_arm(s, (6, 18 + up), pose, 2.7)
    cloak = [
        (-9, 33),
        (9, 33),
        (13, 24),
        (15, 15),
        (15, 15),
        (9, 18),
        (5, 15),
        (0, 11),
        (0, 11),
        (-5, 15),
        (-9, 18),
        (-15, 15),
        (-15, 15),
        (-13, 24),
    ]
    s.part(s.poly(at(cloak), 1), "veil", line="full", radius=8)
    for x, y in ((-7, 23), (6, 26), (-2, 18), (9, 20)):
        s.dot(x, y + up, "butter", LIT)
    s.part(s.oval(0, 30 + up, 2.4, 2.4), "butter", line="full")
    _, x, y = head(s, 0, 34 + up, 13, 16, 15, pose, eye="glow", gap=3, spread=2.6, dip=1, cap="mark")
    s.grid(SMALL_MOON, x - 1, y + 14, {"b": ("butter", LIT)})
    for i in range(3):
        angle = 2.1 * i + pose.beat * np.pi / 6
        star(s, round(27 * np.cos(angle)), 44 + up + round(9 * np.sin(angle)), big=i == 0 or pose.act > 0)
    return s.frame(SEER)


def comet(pose):
    s = Sprite(104, 96)
    sway = pose.tail
    drift = round(pose.reach * (16 - 1.5 * pose.push))
    up = 9 + round(pose.breathe) + round(pose.act * 9) - round(pose.reach * 4)
    at = lambda points: [(x, y + up) for x, y in points]
    fan = [
        (43, 40 + sway),
        (43, 40 + sway),
        (33, 34),
        (35, 48 + sway),
        (35, 48 + sway),
        (24, 38),
        (21, 52 + sway),
        (21, 52 + sway),
    ]
    trail = s.part(
        s.poly(at([(-22, 6), (-10, 0), (8, 1), (24, 8), (36, 20), *fan, (12, 38), (0, 30), (-8, 22), (-20, 18)])),
        "body",
        radius=13,
    )
    s.paint(s.poly(at([(14, 3), (24, 8), (36, 20), *fan, (13, 40), (24, 26), (18, 14)])) & trail, "veil")
    s.match_outline()
    for x, y in ((27, 20), (33, 30), (24, 31), (30, 40), (22, 44), (38, 36), (28, 13)):
        s.dot(x, y + up, "butter", LIT + (x + pose.beat) % 2, only_inside=True)
    for x, y in ((-17, 2),) if pose.reach else ((-17, 2), (-6, 3)):
        tread = treading(pose, 1 if x > -10 else -1, 3) - treading(pose, -1 if x > -10 else 1, 2)
        s.part(s.oval(x, y + up + tread, 3.8, 3.1), "paw", radius=3, line="full")
    if pose.reach:
        pushing_arm(s, (-3, 9 + up), pose, 3.4, drift)
    _, x, y = head(s, -14, 8 + up, 17, 19, 11, pose, eye="glow", spread=2.0)
    s.grid(MOON, x - 2, y + 18, {"b": ("butter", LIT)})
    star(s, -38, 40 + up + round(sway), big=True)
    star(s, 8, 58 + up - round(sway), big=True)
    star(s, -34, 6 + up - round(sway))
    whole = s.frame(NEBULA)
    return replace(whole, anchor=(whole.anchor[0] - drift, whole.anchor[1]))


def eclipse(pose):
    s = Sprite(136, 136)
    b, sway, rock = pose.breathe, pose.tail, pose.act
    lean = round(rock * 2)
    distance = lambda x, y: np.hypot(s.x + 0.5 - x, s.y + 0.5 - y)
    moon = tidy((distance(-2 + lean, 62) <= 57) & (distance(12 + lean, 77) > 51.5))
    seat = 25
    for curve in (
        [(16, 8), (42, 0), (62, 18), (46 + sway, 34), (58 + sway, 58)],
        [(14, 10), (40, 12), (48, 34), (34 - sway, 46), (46 - sway, 70)],
    ):
        path = bezier([(x + lean, y + seat) for x, y in curve], 26)
        tail = s.part(s.tube(path, [4.4, 4.4, 5, 6.2, 5.6, 3.4, 0.9]), "body", radius=6, line="full")
        s.paint(s.tube(path[15:], [8]) & tail, "tip")
    s.match_outline()
    s.part(moon, "butter", radius=9, line="full")
    for x, y, r in ((-46, 48, 3.4), (-34, 26, 4.4), (-49, 66, 2.2), (-8, 13, 3)):
        s.paint(s.oval(x + lean, y, r, r) & moon, "butter", SHADOW)
    at = lambda points: [(x + 2 + lean, y + seat) for x, y in points]
    s.part(
        s.poly(at(mirror([(0, 0), (18, 0), (25, 3), (26, 13), (20, 26), (15, 38), (13, 48 - b)]))),
        "body",
        radius=16,
        line="full",
    )
    for side in (-1, 1):
        s.part(s.oval(2 + lean + side * 18, seat + 9.4, 8, 9.4), "body", line="soft")
        if side > 0 and pose.reach:
            continue
        tread = treading(pose, side, 6)
        points = [(0.8, 0), (9.6, 0), (10.2, 3), (8, 8), (8, 34), (0.8, 34)]
        leg = s.poly(at([(side * x, y) for x, y in footed(points, tread)]))
        s.part(leg, "body", line="full" if tread else "soft", radius=7)
        s.paint(leg & (s.y < seat + tread + 5), "paw")
        for up in (1, 2) if not tread else ():
            s.dot(2 + lean + side * 4, seat + up, "paw", SHADOW)
            s.dot(2 + lean + side * 7, seat + up, "paw", SHADOW)
    rng = np.random.default_rng(5)
    freckles = zip(rng.integers(-22, 25, 24), rng.integers(6, 36, 24), rng.integers(2, size=24))
    for x, y, blue in freckles:
        row, column = s.ground - (seat + int(y)), s.cx + int(x) + 2 + lean
        if s.material[row, column] == "body":
            s.dot(int(x) + 2 + lean, seat + int(y), "lavender" if blue else "butter", LIT)
    if pose.reach:
        pushing_arm(s, (10 + lean, seat + 28), pose, 5)
    collar = [
        (-17, 45 - b),
        (17, 45 - b),
        (20, 38),
        (15, 32),
        (8, 28),
        (0, 24),
        (0, 24),
        (-8, 28),
        (-15, 32),
        (-20, 38),
    ]
    s.part(s.poly(at(collar)), "collar", line="full", radius=8, cast=2)
    s.part(s.oval(2 + lean, seat + 33, 3.6, 3.6), "butter", line="full", radius=4)
    _, x, y = head(
        s, 2 + lean, round(seat + 42 - b), 19, 21, 14, pose, eye="glowLarge", gap=5, spread=2.6, dip=1, nose=7
    )
    s.grid(SMALL_MOON, x - 1, y + 19, {"b": ("butter", LIT)})
    star(s, 50, 116 + round(sway), big=True)
    star(s, -20, 126 - round(sway))
    star(s, 60, 96 - round(sway))
    return s.frame(NIGHT)


FORMS = {
    "kitten": kitten,
    "loaf": loaf,
    "duvet": duvet,
    "household": household,
    "scruff": scruff,
    "lynx": lynx,
    "firemane": firemane,
    "oracle": oracle,
    "comet": comet,
    "eclipse": eclipse,
}
EVOLVES_FROM = {
    "loaf": "kitten",
    "duvet": "loaf",
    "household": "duvet",
    "scruff": "kitten",
    "lynx": "scruff",
    "firemane": "lynx",
    "oracle": "kitten",
    "comet": "oracle",
    "eclipse": "comet",
}
