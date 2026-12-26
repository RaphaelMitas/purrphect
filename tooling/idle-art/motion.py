from dataclasses import replace

from cat import Pose

BREATH = [
    (Pose(), 260),
    (Pose(breathe=0.5, tail=1.4), 220),
    (Pose(breathe=1, tail=3, beat=1), 260),
    (Pose(breathe=1, tail=3.4, beat=1), 220),
    (Pose(breathe=0.5, tail=2, beat=2), 220),
    (Pose(tail=0.4, beat=2), 260),
]
BLINK = [(Pose(eyes="half"), 60), (Pose(eyes="shut"), 90), (Pose(eyes="half", ear=1), 60)]
IDLE = BREATH * 2 + BLINK + BREATH * 3 + BLINK + BLINK

PET = [
    (Pose(eyes="half", nod=-1), 90),
    (Pose(eyes="happy", nod=-2, turn=-1, breathe=0.5, tail=1), 130),
    (Pose(eyes="happy", nod=-1, turn=-1, tail=2, mouth="happy"), 130),
    (Pose(eyes="happy", nod=-2, breathe=0.5, tail=1), 130),
    (Pose(eyes="happy", nod=-1, turn=1, mouth="happy"), 130),
    (Pose(eyes="happy", nod=-2, turn=1, breathe=0.5, tail=-1), 130),
]

BORED = (Pose(eyes="half", mouth="flat"), 220)
SETTLE = (Pose(eyes="half", mouth="flat", breathe=1), 260)

LICK_STROKE = [
    (Pose(act=1, eyes="shut", mouth="lick", nod=-2, turn=2, tail=1), 150),
    (Pose(act=1, eyes="shut", mouth="lick", nod=-1, turn=1, tail=2, breathe=0.5), 150),
    (Pose(act=1, eyes="shut", mouth="flat", tail=1), 130),
]
LICK = [
    BORED,
    (Pose(act=0.4, eyes="half", mouth="flat", nod=-1), 130),
    *LICK_STROKE * 3,
    (Pose(act=1, eyes="half", mouth="tongue"), 520),
    (Pose(act=0.4, eyes="half", mouth="flat"), 130),
    SETTLE,
]

YAWN = [
    (Pose(eyes="half", mouth="small", nod=1), 140),
    (Pose(eyes="shut", mouth="wide", nod=2, ear=-1, tail=2), 220),
    (Pose(eyes="shut", mouth="wide", nod=2, ear=-1, tail=3), 460),
    (Pose(eyes="shut", mouth="small", nod=1, tail=2), 140),
]


def reaching(steps, act):
    return [(replace(pose, act=act), ms) for pose, ms in steps]


def there_and_back(peak, hold, steps=(0.35, 0.75), pace=120):
    rise = [(replace(peak, act=act, mouth="flat"), pace) for act in steps]
    return [BORED, *rise, *hold, *reversed(rise), SETTLE]


MELT = there_and_back(
    Pose(eyes="shut"),
    [
        (Pose(act=1, eyes="shut", mouth="flat"), 700),
        (Pose(act=0.9, eyes="shut", mouth="flat", breathe=0.5), 500),
        (Pose(act=1, eyes="shut", mouth="flat"), 700),
        (Pose(act=1, eyes="half", mouth="tongue"), 500),
    ],
    pace=160,
)
HIDE = there_and_back(
    Pose(eyes="half"),
    [
        (Pose(act=1, eyes="half"), 500),
        (Pose(act=1, eyes="shut"), 900),
        (Pose(act=1), 700),
        (Pose(act=1, eyes="half"), 200),
    ],
)
LIGHTS_OUT = [
    BORED,
    *reaching(YAWN, 0.5),
    (Pose(act=1, eyes="shut", mouth="flat", beat=1), 400),
    (Pose(act=1, eyes="shut", mouth="flat", breathe=1, beat=2), 600),
    (Pose(act=1, eyes="shut", mouth="flat", beat=3), 600),
    (Pose(act=0.5, eyes="half", mouth="flat", beat=4), 300),
    SETTLE,
]
FLUFF = there_and_back(
    Pose(eyes="shut"),
    [(Pose(act=1, eyes="shut", mouth="flat", turn=turn, tail=2 * turn, ear=turn), 80) for turn in (1, -1) * 4]
    + [(Pose(act=1, eyes="open", mouth="flat"), 500)],
    steps=(0.5,),
    pace=90,
)
STRETCH = there_and_back(
    Pose(eyes="half"),
    [
        (Pose(act=1, eyes="shut", mouth="wide", tail=2), 260),
        (Pose(act=1, eyes="shut", mouth="wide", tail=4), 520),
        (Pose(act=1, eyes="shut", mouth="small", tail=2), 160),
        (Pose(act=1, eyes="half", mouth="tongue"), 300),
    ],
)
ROAR = [
    BORED,
    (Pose(act=0.3, eyes="half", mouth="small", nod=1), 160),
    (Pose(act=0.8, eyes="shut", mouth="wide", nod=2, tail=1, beat=1), 120),
    (Pose(act=1, eyes="shut", mouth="wide", nod=2, tail=2, beat=2), 160),
    (Pose(act=0.9, eyes="shut", mouth="wide", nod=2, tail=1, beat=3), 160),
    (Pose(act=1, eyes="shut", mouth="wide", nod=2, beat=4), 160),
    (Pose(act=0.4, eyes="half", mouth="small", nod=1), 160),
    (Pose(eyes="half", mouth="tongue"), 520),
    SETTLE,
]
HOVER = there_and_back(
    Pose(eyes="shut"),
    [
        (Pose(act=1, eyes="shut", mouth="flat", beat=beat, tail=beat % 3, breathe=(beat % 2) / 2), 170)
        for beat in range(12)
    ],
)
SWOOP = there_and_back(
    Pose(eyes="half"),
    [
        (Pose(act=act, eyes="happy", tail=tail, beat=beat), 150)
        for beat, (act, tail) in enumerate(((1, 3), (0.8, 1), (0.4, -2), (0.6, -3), (1, 0), (0.8, 3)))
    ],
)
CRADLE = [
    BORED,
    *[
        (Pose(act=act, eyes="shut", mouth="flat", tail=tail), 240)
        for act, tail in ((0.5, 1), (1, 3), (0.5, 1), (0, -1), (-0.5, -2), (-1, -3), (-0.5, -1), (0, 1))
    ],
    *YAWN,
    SETTLE,
]

WATCHED = Pose(mouth="flat")
SWIPE = [
    (Pose(), 360),
    (Pose(eyes="aside", mouth="flat", turn=-2, nod=-2, ear=-1), 340),
    (WATCHED, 280),
    (replace(WATCHED, reach=0.5, tail=1), 120),
    (replace(WATCHED, reach=1), 200),
    (replace(WATCHED, reach=1, push=2, tail=1), 260),
    (replace(WATCHED, reach=1, push=4, tail=2), 260),
    (replace(WATCHED, reach=1, push=6, tail=3), 260),
    (replace(WATCHED, reach=1, push=8, tail=3, ear=1), 360),
    (replace(WATCHED, reach=1, push=4, tail=2, turn=1), 90),
    (replace(WATCHED, reach=1, push=20, tail=-2, turn=-1), 320),
    (replace(WATCHED, reach=0.5, push=10, eyes="half", tail=-1), 130),
    SETTLE,
]
STRIKE = next(i for i, (pose, _) in enumerate(SWIPE) if pose.push > 10)
SLIDE = [(max(pose.push for pose, _ in SWIPE[: i + 1]), ms) for i, (_, ms) in enumerate(SWIPE[:STRIKE])]
DROWSY = Pose(eyes="half", mouth="flat")
PRESS = replace(DROWSY, nod=-1, breathe=1, tail=2)
LEFT_PAW, RIGHT_PAW = replace(DROWSY, knead=-1, turn=1, tail=1), replace(DROWSY, knead=1, turn=-1, tail=3)
KNEAD = [
    (LEFT_PAW, 440),
    (PRESS, 220),
    (RIGHT_PAW, 440),
    (PRESS, 220),
    (replace(LEFT_PAW, eyes="shut"), 520),
    (replace(PRESS, eyes="shut"), 260),
    (replace(RIGHT_PAW, eyes="shut"), 520),
    (PRESS, 260),
]

HABITS = {
    "kitten": LICK,
    "loaf": MELT,
    "duvet": HIDE,
    "household": LIGHTS_OUT,
    "scruff": FLUFF,
    "lynx": STRETCH,
    "firemane": ROAR,
    "oracle": HOVER,
    "comet": SWOOP,
    "eclipse": CRADLE,
}
