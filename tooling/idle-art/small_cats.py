from dataclasses import replace

from canvas import SHADOW, Sprite, bezier, drawn_at, mirror
from cat import Pose, head
from finds_kit import stamp
from forms import FORMS, TOAST

SIZES = {
    "kitten": 0.56,
    "loaf": 0.56,
    "duvet": 0.5,
    "household": 0.38,
    "scruff": 0.52,
    "lynx": 0.46,
    "firemane": 0.38,
    "oracle": 0.48,
    "comet": 0.48,
    "eclipse": 0.36,
}
AWAKE = Pose(mouth="flat")
REST = [
    (AWAKE, 1500),
    (replace(AWAKE, breathe=1.6, tail=2), 700),
    (replace(AWAKE, eyes="shut", breathe=1.6, tail=2), 130),
    (replace(AWAKE, breathe=0, tail=3), 700),
]


def face_forward(s, x, y, pose):
    head(s, x, y, 15, 17, 7.5, pose, eye="kitten", cap="mark")


def loafing(s, pose):
    body = s.part(s.oval(3, 8, 22, 9 + pose.breathe), "body", radius=10)
    s.paint(s.oval(8, 17 + pose.breathe, 22, 8) & body, "mark")
    face_forward(s, -9, 6, pose)
    for x in (-15, -4):
        s.part(s.oval(x, 2, 4, 2.2), "paw", radius=3, line="full")


def curled(s, pose):
    body = s.part(s.oval(4, 10, 21, 11 + pose.breathe * 1.4), "body", radius=12)
    s.paint(s.oval(9, 20 + pose.breathe, 21, 10) & body, "mark")
    tail = bezier([(24, 8), (30, -1), (6, 1), (-6, 3)])
    s.part(s.tube(tail, [3.6]), "body", radius=4, line="full")
    s.paint(s.tube(tail[12:], [4.4]) & s.tube(tail, [3.6]), "mark")
    face_forward(s, -9, 2, replace(pose, eyes="shut"))
    if pose.breathe:
        stamp(s, "###\n.#.\n###", 14, 34, "whisker", SHADOW)


def peeking(s, pose):
    face_forward(s, 0, 4, replace(pose, nod=round(pose.breathe * 1.4)))
    for side in (-1, 1):
        s.part(s.oval(side * 14, 2, 4.4, 3), "paw", radius=3, line="full")


def turned_away(s, pose):
    tail = bezier([(4, 4), (18, -2), (24 + pose.tail * 2, 8), (18 + pose.tail * 3, 22)])
    s.part(s.tube(tail, [3.2, 2.8]), "mark", radius=4, line="full")
    top = 26 + pose.breathe
    body = s.part(s.poly(mirror([(0, 0), (12, 0), (15, 5), (13, 14), (9, top)])), "body", radius=12)
    s.paint(s.oval(0, 17, 9, 10) & body, "mark")
    outline = [
        (-15, 26),
        (-15, 34),
        (-14, 46),
        (-13, 46),
        (-5, 38),
        (5, 38),
        (13, 46),
        (14, 46),
        (15, 34),
        (15, 26),
        (8, 20),
        (-8, 20),
    ]
    skull = s.part(s.poly([(x, y + pose.breathe) for x, y in outline], 1), "body", radius=11, line="full")
    s.paint(s.poly([(-20, 26), (20, 26), (20, 60), (-20, 60)], 0) & skull, "mark")
    s.match_outline()


def sprawled(s, pose):
    kick = pose.tail
    tail = bezier([(20, 5), (32, 2), (34, 10 + kick), (30, 16 + kick)])
    s.part(s.tube(tail, [3]), "mark", radius=4, line="full")
    body = s.part(s.oval(6, 8, 19, 8 + pose.breathe), "body", radius=9)
    s.paint((s.oval(6, 1, 20, 4)) & body, "mark")
    for x, lean in ((0, -3), (17, 3)):
        paw = (x + lean, 21 + (kick if lean > 0 else 0))
        s.part(s.tube([(x, 12), paw], [3]), "body", radius=4, line="full")
        s.part(s.oval(paw[0], paw[1] + 1, 3.6, 3.2), "paw", radius=3, line="full")
    face_forward(s, -15, 1, pose)


POSES = {
    "loaf": (loafing, REST),
    "sleep": (curled, [(Pose(), 900), (Pose(breathe=1), 900), (Pose(breathe=2), 900), (Pose(breathe=1), 900)]),
    "peek": (
        peeking,
        [
            (AWAKE, 1600),
            (replace(AWAKE, eyes="aside"), 900),
            (replace(AWAKE, eyes="shut"), 130),
            (replace(AWAKE, breathe=-2), 900),
        ],
    ),
    "away": (
        turned_away,
        [(Pose(), 800), (Pose(tail=1), 260), (Pose(tail=2, breathe=1), 500), (Pose(tail=1, breathe=1), 260)],
    ),
    "sprawl": (
        sprawled,
        [
            (replace(AWAKE, eyes="half"), 1200),
            (replace(AWAKE, eyes="half", breathe=1.5, tail=2), 700),
            (replace(AWAKE, eyes="shut", breathe=1.5, tail=2), 600),
            (replace(AWAKE, eyes="half", tail=0), 700),
        ],
    ),
}


def small_form(form):
    def draw(pose):
        with drawn_at(SIZES[form]):
            return FORMS[form](pose)

    return draw


def small_pose(name):
    paint = POSES[name][0]

    def draw(pose):
        with drawn_at(SIZES["kitten"]):
            s = Sprite(84, 64)
            paint(s, pose)
            return s.frame(TOAST)

    return draw
