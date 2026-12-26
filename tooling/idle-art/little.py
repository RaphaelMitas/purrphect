from canvas import BASE, LIT, OUTLINE, SHADOW, SHINE, bezier
from cat import Pose, head

MOUSE = """
.....kk.....
....kPPk....
..kkkPPkkk..
.kabbkkbbbk.
kabbbbbbEbk.
kbbbbbbbbbbN
.kkkkkkkkkk.
..f..f..f..."""
PIGEON = """
......ccc...
.....cuuuc..
.....cuEuOo.
....kcuuuc..
.kkkkmmmmk..
kaabbbbbbk..
.kaabbbssk..
..kkbbbsk...
....kkkk....
....f..f...."""
MIMI_ASLEEP = """
...TT.....TT...........
..TttT...TttT..TTTTT...
..TttTTTTTttTTTtttttT..
..TttttcttttTttttttttT.
..TtttcccctttTtcccccctT
..TcEEcccEEccTccccccctT
..TccccnccccTTcccccctT.
..TpccccccccpTccctttT..
...TTTTTTTTTTTTTTTTT..."""
MIMI_BREATHES = """
...............TTTTT...
...TT.....TT..TtttttT..
..TttT...TttTTttttttT..
..TttTTTTTttTttttttttT.
..TttttcttttTttttttttT.
..TtttcccctttTtcccccctT
..TcEEcccEEccTccccccctT
..TccccnccccTTcccccctT.
..TpccccccccpTccctttT..
...TTTTTTTTTTTTTTTTT..."""
DOG = """
...DDDD......
..DTttttTT...
.DDTttEtttN..
.DDTtttcccN..
.DDTttcccT...
..DTTTTTT....
TTtttttttT...
.TttttttttT..
.TttttttttT..
.TtTTTTTtTT..
.TT.....TT..."""
RABBIT = """
..kk.kk....
.kwpkwpk...
.kwpkwpk...
.kwpkwpk...
.kwwwwwwk..
kwwwwwEwwk.
kwwwwwwwnk.
.kpwwwwwk..
.kuuuuuuk..
kuuuuuuuuk.
kwkuuuukwk.
.kkkkkkkk.."""
COLOURS = {
    "k": ("steel", OUTLINE),
    "a": ("steel", LIT),
    "b": ("steel", BASE),
    "s": ("steel", SHADOW),
    "P": ("pink", LIT),
    "p": ("pink", LIT),
    "N": ("pink", BASE),
    "n": ("pink", BASE),
    "f": ("pink", SHADOW),
    "E": ("plum", OUTLINE),
    "L": ("plum", OUTLINE),
    "c": ("cream", BASE),
    "w": ("cream", SHINE),
    "u": ("sky", BASE),
    "m": ("mint", BASE),
    "O": ("steel", SHINE),
    "o": ("butter", BASE),
    "T": ("toast", OUTLINE),
    "t": ("toast", BASE),
    "D": ("brown", BASE),
}


def place(s, art, x, y, **changes):
    top = y + art.strip("\n").count("\n")
    legend = COLOURS | changes
    if s.scale == 1:
        s.grid(art, x, top, legend)
    else:
        s.whole(art, x, top, legend)


def mirrored(art):
    return "\n".join(row[::-1] for row in art.strip("\n").split("\n"))


def little_mouse(s, x, y, left=False):
    place(s, mirrored(MOUSE) if left else MOUSE, x, y)


def little_pigeon(s, x, y, left=False):
    place(s, mirrored(PIGEON) if left else PIGEON, x, y, c=("sky", OUTLINE))


def little_mimi(s, x, y):
    place(s, MIMI_BREATHES if s.beat % 4 in (1, 2) else MIMI_ASLEEP, x, y)


def little_dog(s, x, y, left=False):
    art = DOG
    if s.beat % 2:
        art = (
            DOG.replace("TTtttttttT...", ".TtttttttT...")
            .replace("..DTTTTTT....", "T.DTTTTTT....")
            .replace(".TttttttttT..", "TTttttttttT..", 1)
        )
    place(s, mirrored(art) if left else art, x, y, N=("plum", OUTLINE))


def little_rabbit(s, x, y, left=False):
    place(s, mirrored(RABBIT) if left else RABBIT, x, y, k=("cream", OUTLINE), w=("cream", BASE))


def sleeping_mimi(s, x, y):
    if s.scale < 1:
        little_mimi(s, x - 9, y)
        return
    body = s.part(s.oval(x + 5, y + 7, 11, 7.4), "body", radius=8)
    s.paint(s.oval(x + 7, y + 13, 11, 6) & body, "mark")
    tail = bezier([(x + 15, y + 6), (x + 17, y), (x + 6, y), (x - 1, y + 2)])
    s.part(s.tube(tail, [2.2]), "body", radius=3, line="full")
    s.paint(s.tube(tail[12:], [2.8]) & s.tube(tail, [2.2]), "mark")
    head(s, x - 5, y + 1, 10, 11, 5, Pose(eyes="shut", mouth="flat"), gap=1, nose=4, cap="mark", whiskered=False)
