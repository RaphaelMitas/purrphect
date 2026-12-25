from dataclasses import dataclass, replace

import numpy as np
from PIL import Image

from canvas import Frame, Sprite
from cat import Pose
from forms import FORMS, NEBULA, NIGHT, TIGER, TOAST, pushing_arm
from parcel import TEAR_LOW, open_back, open_front

SIZE, FOOT = 220, 180
BOX_BELOW_CAT = -14
RIM = BOX_BELOW_CAT + TEAR_LOW
MARK = (255, 0, 255, 255)


@dataclass(frozen=True)
class Step:
    pose: Pose
    up: int = 0
    place: str = "behind"


CALM = Pose(mouth="flat")
LOOK = Pose(eyes="aside", mouth="flat", turn=-1, nod=-2, ear=-1)
HOP = Pose(eyes="open", mouth="flat", nod=1, tail=2)


def climb_in(hidden, peek):
    return [
        (Step(LOOK), 420),
        (Step(CALM), 340),
        (Step(replace(CALM, nod=-2, breathe=1), -2), 130),
        (Step(HOP, 12), 80),
        (Step(replace(HOP, tail=3), 18, "inside"), 100),
        (Step(replace(CALM, nod=-1), peek + 4, "inside"), 70),
        (Step(replace(CALM, nod=-2), hidden, "inside"), 620),
        (Step(replace(CALM, nod=-2, ear=1), hidden + 1, "inside"), 90),
        (Step(replace(CALM, nod=-2, ear=-1), hidden, "inside"), 260),
        (Step(CALM, peek - 6, "inside"), 130),
        (Step(CALM, peek, "inside"), 700),
        (Step(replace(CALM, eyes="half", breathe=1), peek + 3, "inside"), 160),
        (Step(Pose(eyes="shut", breathe=1), peek + 6, "inside"), 1100),
    ]


FLOAT_IN = [
    (Step(LOOK), 420),
    (Step(CALM), 340),
    (Step(replace(CALM, act=0.5, beat=1), 4), 140),
    (Step(replace(CALM, act=1, beat=2, tail=1), 6, "inside"), 240),
    (Step(replace(CALM, act=0.6, beat=3, tail=2), -4, "inside"), 160),
    (Step(replace(CALM, eyes="half", beat=4), -18, "inside"), 160),
    (Step(replace(CALM, eyes="shut", beat=5), -48, "inside"), 620),
    (Step(replace(CALM, eyes="shut", beat=6, ear=1), -47, "inside"), 100),
    (Step(replace(CALM, beat=7), -34, "inside"), 700),
    (Step(Pose(eyes="shut", beat=8, breathe=1), -35, "inside"), 1100),
]
POUR_IN = [
    (Step(LOOK), 420),
    (Step(CALM), 340),
    (Step(replace(CALM, nod=-2, breathe=1)), 130),
    (Step(HOP, 10), 90),
    (Step(replace(HOP, nod=0), 18, "over"), 100),
    (Step(replace(CALM, eyes="shut", act=0.5), 3, "over"), 90),
    (Step(replace(CALM, act=0.2), 5, "over"), 420),
    (Step(replace(CALM, eyes="half", act=0.4), 4, "over"), 200),
    (Step(replace(CALM, eyes="half", act=0.7), 3, "over"), 260),
    (Step(Pose(eyes="shut", mouth="flat", act=1), 2, "over"), 1100),
]
PAW_IN = [
    (Step(LOOK), 420),
    (Step(CALM), 340),
    (Step(replace(CALM, reach=0.4), 0, "paw"), 150),
    (Step(replace(CALM, reach=0.6, push=4), 0, "paw"), 150),
    (Step(replace(CALM, reach=1, push=6), 0, "paw"), 420),
    (Step(replace(CALM, reach=0.85, push=9, eyes="aside", turn=-1), 0, "paw"), 220),
    (Step(replace(CALM, reach=1, push=4, eyes="half"), 0, "paw"), 220),
    (Step(Pose(reach=1, push=6, eyes="shut", breathe=1), 0, "paw"), 1100),
]
PAWS = {
    "duvet": (TOAST, (10, 15), 3.2),
    "household": (TOAST, (8, 16), 5),
    "lynx": (TIGER, (0, 21), 5),
    "firemane": (TIGER, (10, 34), 6),
    "comet": (NEBULA, (-3, 18), 3.4),
    "eclipse": (NIGHT, (10, 53), 5),
}
CLIMBS = {
    "kitten": climb_in(-23, -9),
    "loaf": POUR_IN,
    "scruff": climb_in(-34, -13),
    "oracle": FLOAT_IN,
    **{form: PAW_IN for form in PAWS},
}


BESIDE = {"scruff": -7}


def paste(whole, frame, x, up, above=-FOOT):
    image = frame.image.copy()
    sunk = frame.anchor[1] + up - above
    if sunk < image.height:
        image.paste((0, 0, 0, 0), (0, max(0, sunk), image.width, image.height))
    whole.alpha_composite(image, (SIZE // 2 + x - frame.anchor[0], FOOT - up - frame.anchor[1]))


def paw(form, pose):
    colors, shoulder, size = PAWS[form]
    s = Sprite(120, 100, 10)
    pushing_arm(s, shoulder, pose, size)
    return s.frame(colors)


def as_it_is(frame):
    return frame


def marked(frame):
    image = frame.image.copy()
    image.paste(MARK, mask=frame.image.getchannel("A").point(lambda alpha: 255 * (alpha > 0)))
    return replace(frame, image=image)


def coat(form):
    whole, cat_marked = climbing(form), climbing(form, marked)

    def draw(step):
        frame = whole(step)
        pixels = np.array(frame.image)
        pixels[(np.array(cat_marked(step).image) != MARK).any(axis=2)] = 0
        return replace(frame, image=Image.fromarray(pixels))

    return draw


def climbing(form, seen=as_it_is):
    box = -8 if form in PAWS else 0
    aside = BESIDE.get(form, 0)
    back, front = open_back(lit=False, lid=False).frame(), open_front().frame()

    def draw(step):
        whole = Image.new("RGBA", (SIZE, SIZE))
        cat = seen(FORMS[form](replace(step.pose, reach=0, push=0)))
        if step.place == "inside":
            paste(whole, back, box, BOX_BELOW_CAT)
            paste(whole, cat, aside, step.up, above=RIM)
            paste(whole, front, box, BOX_BELOW_CAT)
            return Frame(whole, (SIZE // 2, FOOT))
        if step.place == "over":
            paste(whole, back, box, BOX_BELOW_CAT)
            paste(whole, front, box, BOX_BELOW_CAT)
            paste(whole, cat, aside, step.up)
            return Frame(whole, (SIZE // 2, FOOT))
        paste(whole, cat, aside, step.up)
        paste(whole, back, box, BOX_BELOW_CAT)
        if step.pose.reach:
            paste(whole, seen(paw(form, step.pose)), 0, 0)
        paste(whole, front, box, BOX_BELOW_CAT)
        return Frame(whole, (SIZE // 2, FOOT))

    return draw
