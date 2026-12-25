from dataclasses import dataclass

from canvas import BASE, LIT, OUTLINE, SHADOW, SHINE, Sprite

CENTRE, RIGHT_EDGE = -12, 6
TABLE, FLOOR = -8, -13
SCATTER = (-58, -21)
FALL_MS = (60, 70, 70, 80, 80, 90, 120, 430)
DUST_MS = (60, 80, 90, 110, 130)

FISH = """
...kkkk...kk
.kkaaabkkkbk
kaobbbbbkbsk
kabbbbbbbbsk
.kkbbsskkksk
...kkkk...kk"""
STANDING_FISH = """
kkk.kk
kbkkbk
.kbbk.
.kbsk.
kabbsk
kabbsk
kabbsk
kaobsk
.kbsk.
..kk.."""
TREAT = """
..kkk..
.kaabk.
kaabbsk
kabbssk
.kkkkk."""
STAR = """
...kk...
..kabk..
kkkabkkk
kaabbbsk
.kabbsk.
.kabbsk.
kabkksbk
kkk..kkk"""
YARN = """
..kkk..
.kaask.
kaasbbk
kassbsk
kbbssbk
.kbbsk.
..kkk.."""
GEM = """
..kkkkk..
.kahabsk.
kaahabssk
.kabbssk.
..kabsk..
...kbk...
....k...."""
KEYS = {"k": OUTLINE, "o": OUTLINE, "s": SHADOW, "b": BASE, "a": LIT, "h": SHINE}


@dataclass(frozen=True)
class Piece:
    art: str
    ramp: str
    x: int
    y: int
    tumbled: str = ""


def fish(ramp, x, y):
    return Piece(FISH, ramp, x, y, STANDING_FISH)


def treat(x, y):
    return Piece(TREAT, "butter", x, y)


PIECES = (
    Piece(STAR, "butter", 0, 9),
    treat(-6, 8),
    fish("butter", 5, 7),
    Piece(GEM, "mint", -9, 5),
    treat(0, 7),
    treat(10, 6),
    Piece(YARN, "pink", -13, 3),
    fish("butter", -4, 4),
    fish("sky", 6, 4),
    treat(13, 2),
    treat(-16, 0),
    treat(1, 2),
    fish("butter", -9, 0),
    treat(-1, -1),
    fish("butter", 10, -1),
    treat(4, -1),
)
FARTHEST_FIRST = sorted(PIECES, key=lambda piece: piece.x - 2.4 * piece.y)


def put(s, piece, x, y, tumbling=False):
    rows = (piece.tumbled if tumbling and piece.tumbled else piece.art).strip("\n").split("\n")
    legend = {key: (piece.ramp, tone) for key, tone in KEYS.items()}
    s.grid("\n".join(rows), round(x) - len(rows[0]) // 2, round(y) + len(rows) - 1, legend)


def blank():
    return Sprite(150, 80, 26)


def pile(slid):
    s = blank()
    for piece in PIECES:
        put(s, piece, CENTRE - slid + piece.x, TABLE + piece.y)
    return s.frame()


def flight(piece, slid, step):
    rank = FARTHEST_FIRST.index(piece)
    start = CENTRE - slid + piece.x
    first, last = SCATTER
    end = first + (last - first) * rank / (len(PIECES) - 1)
    floor = FLOOR + (0, 5, -2, 3)[rank % 4]
    airtime = 3.4 + piece.y / 5
    done = step / airtime
    if done >= 1:
        hop = 3 if done < 1.35 else 0
        return end, floor + hop
    arc = (4 + piece.y * 1.1) * 4 * done * (1 - done)
    return start + (end - start) * done, (TABLE + piece.y) * (1 - done) + floor * done + arc


def pile_fall(slid):
    frames = []
    for step in range(1, len(FALL_MS) + 1):
        s = blank()
        places = [(piece, *flight(piece, slid, step)) for piece in PIECES]
        for i, (piece, x, y) in enumerate(sorted(places, key=lambda place: -place[2]) if step > 3 else places):
            put(s, piece, x, y, tumbling=step < 6 and (step + PIECES.index(piece)) % 3 == 0)
        frames.append(s.frame())
    return frames


def puffs(step):
    s = blank()
    first, last = SCATTER
    middle, reach = (first + last) / 2, (last - first) / 2
    for i in range(9):
        side = (i - 4) / 4
        size = max(1.2, (2.6, 4.2, 4.6, 3.2, 1.8)[step] * (1 - 0.35 * abs(side)) * (1.15 if i % 2 else 0.85))
        x = middle + side * (reach + 2 + step * 2.4)
        y = FLOOR - 1 + size * 0.7 + step * (1.6 if i % 2 else 0.8)
        s.part(s.oval(x, y, size * 1.15, size), "cream", radius=4, line="none" if step > 2 else "soft")
    return s.frame()


def dust():
    return [puffs(step) for step in range(len(DUST_MS))]
