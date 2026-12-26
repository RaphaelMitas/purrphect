import numpy as np
from PIL import Image

from canvas import BASE, LIT, OUTLINE, SHADOW, SHINE, Frame, Sprite, bezier, spikes
from cat import Pose, head
from finds_kit import block, dots, ellipse, rect, stamp, stroke, turned
from forms import TOAST

QUIET = ("#A9838F", "#CDAEB6", "#E3CDD1", "#F1E3E4")
SMALL = 0.56


def board():
    return Sprite(48, 48, 4)


def mimi_head(s, x, y, eyes="half", mouth="flat", turn=0):
    whole = Sprite.scale
    small = s
    grid = small.x, small.y
    small.scale, small.x, small.y = SMALL, small.x / SMALL, small.y / SMALL
    head(small, x / SMALL, y / SMALL, 15, 17, 7.5, Pose(eyes=eyes, mouth=mouth, turn=turn), eye="kitten", cap="mark")
    small.scale = whole
    small.x, small.y = grid


def sunbeam(s):
    s.part(s.poly([(-19, 0), (12, 0), (19, 12), (-11, 12)], 0), "butter", tone=LIT, line="full")
    s.part(s.poly(spikes(5, 25, 9.4, 9.4, 11, 5, start=98), 0), "butter", radius=4)
    s.part(ellipse(s, 5, 25, 8, 8), "butter", radius=7, line="full")
    dots(s, "butter", OUTLINE, (0, 26), (1, 25), (2, 26), (7, 26), (8, 25), (9, 26), (3, 22), (4, 21), (5, 21), (6, 22))
    body = s.part(s.oval(3, 6, 12, 4), "body", radius=6)
    s.paint(s.oval(3, 2, 12, 3) & body, "mark")
    for x in (3, 11):
        s.part(s.tube([(x, 9), (x + 1, 13)], [1.7]), "body", radius=2, line="full")
        s.part(ellipse(s, x + 1, 14, 2, 1.8), "paw", tone=BASE, line="full")
    mimi_head(s, -9, 3, eyes="shut", mouth="happy")


def kneading(s):
    block(s, -18, 0, 17, 2, "brown")
    s.part(
        s.poly([(-16, 3), (16, 3), (18, 7), (14, 12), (6, 11), (0, 13), (-6, 11), (-14, 12), (-18, 7)]),
        "cream",
        radius=6,
    )
    mimi_head(s, 0, 15)
    s.part(rect(s, -5, 29, 5, 31), "cream", tone=BASE, line="full")
    s.part(
        ellipse(s, -5, 34, 4.4, 3.8) | ellipse(s, 5, 34, 4.4, 3.8) | ellipse(s, 0, 36, 5, 4),
        "cream",
        radius=5,
        line="full",
    )
    for x, y in ((-6, 9), (6, 12)):
        s.part(s.tube([(x, 14), (x, y)], [2.2]), "body", radius=3, line="full")
        s.part(ellipse(s, x, y, 3.4, 2.6), "paw", radius=3, line="full")
    for x in (-13, 12):
        dots(s, "cream", SHADOW, (x, 7), (x - 2, 9), (x + 2, 9), (x, 10))


def long_lunch(s):
    s.part(ellipse(s, 0, 19, 14.4, 14.4), "sky", radius=5)
    s.part(ellipse(s, 0, 19, 11, 11), "cream", tone=BASE, line="full")
    for i in range(12):
        angle = np.pi * i / 6
        dots(s, "sky" if i % 3 else "plum", SHADOW, (round(12.9 * np.sin(angle)), 19 + round(12.9 * np.cos(angle))))
    s.part(s.tube([(0, 19), (-6, 24)], [0.8]), "plum", tone=OUTLINE, line="none")
    s.part(s.tube([(0, 19), (0, 28)], [0.6]), "plum", tone=OUTLINE, line="none")
    bones = "#.....#.#\n.#...#.##\n##########\n.#...#.##\n#.....#.#"
    stamp(s, bones, -5, 17, "steel", SHADOW)
    s.dot(5, 15, "plum", OUTLINE)
    s.part(rect(s, -19, 3, -18, 18), "steel", tone=LIT)
    s.part(rect(s, -20, 24, -20, 31) | rect(s, -17, 24, -17, 31) | rect(s, -20, 20, -17, 24), "steel", tone=LIT)
    s.part(rect(s, 17, 3, 18, 18), "steel", tone=LIT)
    s.part(s.poly([(17, 19), (20, 19), (21, 28), (17, 33)], 0), "steel", tone=LIT)


def impulse_buyer(s):
    s.part(s.tube(bezier([(12, 16), (20, 20), (15, 30), (20, 33)]), [1.8]), "mark", radius=3)
    for side in (-1, 1):
        handle = bezier([(side * 4 - 1, 20), (side * 5 - 1, 37), (side * 10 - 1, 37), (side * 10 - 1, 20)])
        s.part(s.tube(handle, [0.8]), "pink", tone=SHADOW)
    mimi_head(s, 0, 19, eyes="open")
    s.part(s.poly([(-14, 1), (13, 1), (15, 21), (-16, 21)], 0), "pink", radius=8, line="full")
    s.tone[rect(s, -15, 20, 14, 21) & (s.material == "pink") & (s.tone > OUTLINE)] = LIT
    for x in (-11, 10):
        s.part(ellipse(s, x, 21, 3, 2.6), "paw", radius=3, line="full")
    s.part(s.poly([(-9, 4), (8, 4), (8, 14), (-9, 14)], 0), "cream", tone=BASE, line="soft")
    stamp(s, "##...#\n##..#.\n...#..\n..#...\n.#..##\n#...##", -4, 12, "pink", SHADOW)


def favourite(s):
    s.part(ellipse(s, 1, 36, 1.6, 1.8), "steel", tone=LIT)
    tilt = lambda points: turned(points, -5, 0, 18)
    s.part(s.poly(tilt([(-15, -16), (15, -16), (15, 15), (-15, 15)]), 0), "butter", radius=4)
    s.part(s.poly(tilt([(-12, -13), (12, -13), (12, 12), (-12, 12)]), 0), "lavender", tone=BASE, line="full")
    s.part(ellipse(s, 0, 9, 7.4, 5) & (s.y > 5), "steel", radius=5)
    for x in (-6, 6):
        s.part(ellipse(s, x, 20, 3.6, 3.6), "steel", radius=3)
        s.paint(ellipse(s, x, 20, 2.2, 2.2), "pink", LIT)
    s.part(ellipse(s, 0, 14, 6.4, 5), "steel", radius=5, line="full")
    dots(s, "plum", OUTLINE, (-3, 15), (-3, 16), (3, 15), (3, 16))
    dots(s, "pink", BASE, (0, 12), (1, 12))
    s.part(
        s.poly([(-4, 19), (4, 19), (5, 26), (2, 23), (0, 27), (-2, 23), (-5, 26)], 0), "butter", tone=LIT, line="full"
    )
    s.part(s.poly([(9, -1), (12, 6), (15, 6), (18, -1), (14, 1)], 0), "pink", radius=2)
    s.part(ellipse(s, 13.5, 7, 5, 5), "pink", radius=4, line="full")
    stamp(s, "..#..\n#####\n.###.\n.#.#.", 11, 9, "cream", SHINE)


def old_habits(s):
    block(s, -21, 9, 5, 12, "brown")
    s.part(rect(s, -18, 0, -16, 8), "brown", tone=SHADOW)
    s.part(rect(s, -5, 0, -3, 8), "brown", tone=SHADOW)
    mimi_head(s, -11, 18, eyes="open")
    tilt = lambda points: turned(points, -24, 11, 19)
    cx, cy = tilt([(7, 0)])[0]
    s.part(ellipse(s, cx, cy, 4, 4.4) & ~ellipse(s, cx, cy, 1.9, 2.2), "mint", tone=BASE)
    s.part(s.poly(tilt([(-5, -7), (5, -7), (5, 6), (-5, 6)]), 0), "mint", radius=5, line="full")
    s.part(s.poly(tilt([(-4, 5), (4, 5), (4, 7), (-4, 7)]), 0), "brown", tone=SHADOW, line="full")
    s.part(s.poly(tilt([(-2, -3), (2, -3), (3, 1), (0, 0), (-3, 1)]), 0), "cream", tone=SHINE, line="none")
    s.part(s.tube(bezier([(-13, 16), (-4, 13), (2, 18)]), [2.3]), "body", radius=3, line="full")
    s.part(ellipse(s, 3, 18, 3, 2.8), "paw", radius=3, line="full")
    for x, y in ((19, 29), (21, 25), (16, 32)):
        s.part(ellipse(s, x, y, 1.6, 1.8), "brown", tone=LIT)
    for points, ramp in (
        (((3, 0), (9, 0), (7, 5)), "pink"),
        (((11, 0), (17, 0), (15, 4), (12, 3)), "sky"),
        (((18, 1), (21, 0), (21, 6)), "butter"),
    ):
        s.part(s.poly(points, 0), ramp, tone=BASE)


TRICKS = {
    "sunbeam": sunbeam,
    "kneading": kneading,
    "longLunch": long_lunch,
    "impulseBuyer": impulse_buyer,
    "favourite": favourite,
    "oldHabits": old_habits,
}


def no_hands(s):
    ring = ellipse(s, 0, 19, 18.4, 18.4) & ~ellipse(s, 0, 19, 15, 15)
    s.part(ellipse(s, 0, 19, 16, 16), "cream", tone=SHINE, line="none")
    s.part(s.poly([(-7, 7), (5, 7), (7, 17), (5, 20), (-8, 20), (-9, 14)]), "skin", radius=6, line="full")
    for x, top in ((-7, 26), (-3, 30), (1, 30), (5, 26)):
        s.part(s.tube([(x, 17), (x, top)], [1.6]), "skin", radius=2, line="full")
    s.part(s.tube([(6, 11), (10, 15), (11, 18)], [1.6]), "skin", radius=2, line="full")
    for x in (-6, -3, 0):
        stroke(s, [(x, 17), (x - 2, 11)], "pink", SHADOW, 0.5)
    slash = s.tube([(-11, 30), (11, 8)], [1.5]) & ellipse(s, 0, 19, 16, 16)
    s.part(ring | slash, "pink", radius=3, line="full")


def small_household(s):
    s.part(rect(s, -13, 1, 12, 19), "cream", tone=BASE)
    s.tone[rect(s, 9, 1, 12, 19)] = SHADOW
    s.part(rect(s, 6, 27, 9, 34), "brown", tone=BASE)
    s.part(s.poly([(-18, 18), (0, 35), (17, 18), (14, 16), (0, 29), (-15, 16)], 0), "pink", radius=4)
    s.part(s.poly([(-12, 19), (0, 30), (11, 19)], 0), "cream", tone=BASE, line="none")
    for x, y in ((-7, 12), (6, 12), (-0.5, 22)):
        s.part(ellipse(s, x, y, 4.6, 4.6), "butter", tone=LIT, line="full")
    s.part(ellipse(s, -7, 11, 3, 2.6), "steel", tone=BASE, line="none")
    dots(s, "steel", OUTLINE, (-10, 14), (-9, 14), (-5, 14), (-4, 14))
    dots(s, "plum", OUTLINE, (-8, 12), (-6, 12))
    s.part(ellipse(s, 6, 11, 2.8, 3), "sky", tone=BASE, line="none")
    dots(s, "plum", OUTLINE, (5, 12), (7, 12))
    s.dot(6, 11, "butter", BASE)
    s.part(ellipse(s, -0.5, 21, 3, 2.4), "cream", tone=SHINE, line="none")
    dots(s, "cream", OUTLINE, (-2, 24), (-2, 25), (1, 24), (1, 25))
    dots(s, "plum", OUTLINE, (-2, 22), (1, 22))
    s.part(rect(s, -4, 1, 3, 6), "brown", tone=BASE, line="full")
    stamp(s, "#.#\n.#.\n#.#", -2, 5, "butter", BASE)
    s.part(rect(s, 14, 1, 19, 5), "toast", tone=BASE)
    s.part(rect(s, 16, 7, 17, 7), "toast", tone=BASE)
    s.part(ellipse(s, 16.5, 12, 3.4, 3), "toast", tone=BASE, line="full")
    dots(s, "brown", BASE, (13, 13), (13, 12), (20, 13), (20, 12))
    dots(s, "plum", OUTLINE, (15, 13), (18, 13), (16, 11), (17, 11))


def stage_fright(s):
    s.part(rect(s, -16, 1, 15, 33), "plum", tone=OUTLINE)
    s.paint(ellipse(s, 0, 2, 13, 4), "plum", BASE)
    mimi_head(s, 0, 9, eyes="open")
    for side in (-1, 1):
        for i, (near, far) in enumerate(((9, 13), (13, 17))):
            fold = [
                (side * near, 1),
                (side * far, 1),
                (side * far, 31),
                (side * (near - 1), 31),
                (side * (near + 2), 16),
            ]
            s.part(s.poly(fold, 1), "pink", tone=(BASE, SHADOW)[(i + (side > 0)) % 2], line="full")
        s.part(ellipse(s, side * 9, 8, 2.6, 2.8), "paw", radius=2, line="full")
    s.part(rect(s, -18, 30, 17, 35), "pink", radius=3, line="full")
    for x in range(-15, 17, 6):
        s.part(ellipse(s, x, 29.5, 2.8, 2.6), "butter", radius=2)
    block(s, -19, -1, 18, 1, "brown")


MOODS = {"noHands": no_hands, "smallHousehold": small_household, "stageFright": stage_fright}


def icon(draw):
    s = board()
    draw(s)
    return s.frame(TOAST)


def quiet(frame):
    pixels = np.asarray(frame.image).copy()
    light = pixels[..., :3].astype(float) @ np.array([0.3, 0.59, 0.11])
    steps = np.digitize(light, (96, 165, 225))
    for step, color in enumerate(QUIET):
        chosen = (steps == step) & (pixels[..., 3] > 0)
        pixels[chosen, :3] = [int(color[i : i + 2], 16) for i in (1, 3, 5)]
    return Frame(Image.fromarray(pixels), frame.anchor)
