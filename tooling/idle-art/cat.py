from dataclasses import dataclass

from canvas import BASE, LIT, OUTLINE, SHADOW, SHINE, grown


@dataclass(frozen=True)
class Pose:
    breathe: float = 0
    tail: float = 0
    turn: int = 0
    nod: int = 0
    ear: float = 0
    eyes: str = "open"
    mouth: str = "smile"
    act: float = 0
    reach: float = 0
    push: int = 0
    knead: float = 0
    beat: int = 0


EYES = {
    "kitten": """
.LLLLL.
LIKKKIL
oKKKwwo
oKKKwwo
oIKKKIo
oSIIISo
.oSSSo.""",
    "calm": """
.LLLLLL.
LLLLLLLL
oIKKwwIo
oIKKwwIo
oIKKKKIo
oSIIIISo
.oSSSSo.""",
    "sly": """
LL......
LLLLL...
LLLLLLLL
oIKKwwLL
oIKKwwIo
.oIKKIo.
..oSSo..""",
    "glow": """
.LLLLLL.
LLLLLLLL
SIKKwwIS
SIKKwwIS
SIIKKIIS
.SIIIIS.
..SSSS..""",
    "half": """
.......
.......
.LLLLL.
LLLLLLL
oIKKwwo
oSIIISo
.oSSSo.""",
    "shut": """
.......
.......
.......
.......
L.....L
LL...LL
.LLLLL.""",
    "happy": """
.......
.......
..LLL..
.LLLLL.
LL...LL
L.....L""",
    "calmLarge": """
.LLLLLLLL.
LLLLLLLLLL
ooIKKwwIoo
ooIKKwwIoo
ooIKKKKIoo
ooIKKKKIoo
.oSIIIISo.
..oSSSSo..""",
    "slyLarge": """
LLL.......
LLLLLL....
LLLLLLLLL.
ooIKKwwLLL
ooIKKwwIoL
ooIKKKKIoo
.oSIIIISo.
..oSSSSo..""",
    "glowLarge": """
.LLLLLLLL.
LLLLLLLLLL
SSIKKwwISS
SSIKKwwISS
SSIKKKKISS
SSIIKKIISS
.SSIIIISS.
..SSSSSS..""",
    "halfLarge": """
.LLLLLLLL.
LLLLLLLLLL
LLLLLLLLLL
ooIKKwwIoo
.oSIIIISo.
..oSSSSo..""",
    "shutLarge": """
L........L
LL......LL
LLLL..LLLL
.LLLLLLLL.
...LLLL...""",
    "happyLarge": """
...LLLL...
.LLLLLLLL.
LLLL..LLLL
LL......LL
L........L""",
}

MOUTHS = {
    "smile": """
...L...
L..L..L
.LL.LL.""",
    "flat": """
...L...
.LLLLL.""",
    "small": """
..LLL..
.LkkkL.
.LttkL.
..LLL..""",
    "wide": """
..LLLLL..
.LkwkwkL.
LkkkkkkkL
LktttttkL
.LtttttL.
..LLLLL..""",
    "happy": """
.......
L..L..L
LLLLLLL
.LtttL.
..LLL..""",
    "tongue": """
...L...
L..L..L
.LLLLL.
..ttt..
..ttt..
...t...""",
    "lick": """
...L...
L..L...
.LLLLL.
...Lttt
....ttt""",
}

NOSE = """
nnn
.n."""

FACE = {
    "L": ("line", OUTLINE),
    "o": ("white", LIT),
    "w": ("white", SHINE),
    "K": ("iris", OUTLINE),
    "I": ("iris", SHADOW),
    "S": ("iris", BASE),
    "k": ("mouth", OUTLINE),
    "t": ("mouth", BASE),
    "n": ("nose", BASE),
}


def treading(pose, side, height):
    return max(0, pose.knead * side) * height


def aside(art):
    return "\n".join(row[2:] + row[-1] * 2 if row[0] in "oS" else row for row in art.split("\n"))


def grid_width(art):
    return len(art.strip("\n").split("\n")[0])


SMALL_EYES = {
    "open": """
LLL
KKw
KKo
SIS""",
    "aside": """
LLL
Kwo
KKo
ISo""",
    "half": """
...
LLL
KKw
SIS""",
    "shut": """
...
...
L.L
.L.""",
    "happy": """
...
...
.L.
L.L""",
}
SMALL_MOUTHS = {"wide": "LLL\nLtL\n.L.", "small": "L\nt", "tongue": "L\nt", "lick": "Lt", "happy": "L.L\n.L."}


def small_face(sprite, x, y, pose, eye):
    middle, low = round(x * sprite.scale), round(y * sprite.scale)
    apart = max(2, round((12 if eye.endswith("Large") else 7) * sprite.scale * 0.62))
    for side in (-1, 1):
        rows = SMALL_EYES[pose.eyes].strip("\n").split("\n")
        for down, row in enumerate(rows):
            for across, key in enumerate(row):
                if key in FACE:
                    sprite.pixel(
                        middle + side * apart - (3 if side < 0 else 0) + across + (side > 0), low + 3 - down, *FACE[key]
                    )
        sprite.pixel(middle + side * (apart + 2), low - 1, "blush", LIT, only_inside=True)
    sprite.pixel(middle, low - 1, "nose", BASE)
    for down, row in enumerate(SMALL_MOUTHS.get(pose.mouth, "").split("\n")):
        for across, key in enumerate(row):
            if key in FACE:
                sprite.pixel(middle - len(row) // 2 + across, low - 2 - down, *FACE[key])


def face(sprite, x, y, pose, eye, gap):
    if sprite.scale < 1:
        small_face(sprite, x, y, pose, eye)
        return
    awake = pose.eyes in ("open", "aside")
    size = "Large" if eye.endswith("Large") else ""
    art = (EYES[eye] if awake else EYES[pose.eyes + size]).strip("\n")
    width, top = grid_width(art), y + art.count("\n")
    left, right = x - gap // 2 - width, x + gap // 2 + 1
    mirrored = awake and eye.startswith("sly")
    other = "\n".join(row[::-1] for row in art.split("\n")) if mirrored else art
    if pose.eyes == "aside":
        art, other = aside(art), aside(other)
    sprite.grid(art, left, top, FACE)
    sprite.grid(other, right, top, FACE)
    for start in (left - 1, right + width - 2):
        for i in range(3):
            for down in (1, 2):
                sprite.dot(start + i, y - down, "blush", LIT, only_inside=True)
    sprite.grid(NOSE, x - 1, y, FACE)
    mouth = MOUTHS[pose.mouth]
    sprite.grid(mouth, x - grid_width(mouth) // 2, y - 1, FACE)


def whiskers(sprite, x, y, half):
    if sprite.scale < 1:
        return
    for side in (-1, 1):
        for start, bend in ((1, 1), (-2, -1)):
            for i in range(5):
                sprite.dot(x + side * (half + 1 + i), y + start + (bend if i >= 2 else 0), "whisker", SHADOW)


def head_outline(half, height, ear, spread, flick, dip):
    tip = half * 0.90 + spread
    right = [
        (0, 0),
        (half * 0.60, 0),
        (half * 0.99, height * 0.13),
        (half * 1.06, height * 0.38),
        (half * 1.0, height * 0.70),
        (half * 0.96 + spread * 0.5, height * 0.98),
        (tip, height + ear),
        (tip, height + ear),
        (tip - 1.6, height + ear),
        (tip - 1.6, height + ear),
        (half * 0.30, height * 0.98 - dip),
        (0, height * 0.95 - dip),
    ]
    tilt = lambda x, y: (x + flick * max(0, y - height) / max(ear, 1), y)
    return [tilt(x, y) for x, y in right] + [tilt(-x, y) for x, y in reversed(right[1:-1])]


def head(
    sprite,
    x,
    y,
    half,
    height,
    ear,
    pose,
    *,
    eye="calm",
    gap=5,
    spread=0.4,
    dip=0.0,
    nose=5,
    cap=None,
    muzzle=None,
    whiskered=True,
):
    x, y = x + pose.turn, y + pose.nod
    outline = head_outline(half, height, ear, spread, pose.ear, dip)
    mask = sprite.poly([(x + px, y + py) for px, py in outline])
    sprite.part(mask, "body", radius=12, line="full", cast=2)
    if cap:
        hood = sprite.poly(
            [
                (x - 40, y + 70),
                (x - 40, y + nose + 3),
                (x - half * 0.8, y + nose + 5),
                (x - half * 0.34, y + nose + 4),
                (x - 1.6, y + nose + 0.5),
                (x + 1.6, y + nose + 0.5),
                (x + half * 0.34, y + nose + 4),
                (x + half * 0.8, y + nose + 5),
                (x + 40, y + nose + 3),
                (x + 40, y + 70),
            ],
            1,
        )
        sprite.paint(hood & mask, cap)
        ring = grown(mask) & ~mask & (sprite.material == "body") & (sprite.tone == OUTLINE)
        sprite.material[ring & grown(grown(hood & mask))] = cap
    if muzzle:
        sprite.paint(sprite.oval(x, y + nose - 1, half * 0.42, nose * 0.8) & mask, muzzle)
    for side in (-1, 1):
        flick = pose.ear * 0.6
        inner = sprite.poly(
            [
                (x + side * (half * 0.84 + spread * 0.5) + flick, y + height - 1),
                (x + side * (half * 0.83 + spread) + flick, y + height + ear - 2.4),
                (x + side * half * 0.48, y + height - 1),
            ],
            0,
        )
        sprite.paint(inner & mask, "inner", SHADOW if side > 0 else BASE)
    sprite.match_outline()
    if whiskered:
        whiskers(sprite, x, y + nose - 1, round(half * 1.06))
    face(sprite, x, y + nose, pose, eye, gap)
    return mask, x, y


def toes(sprite, x, material, count=2, height=2, gap=2):
    for i in range(count):
        for up in range(1, height + 1):
            sprite.dot(x + (i * 2 - count + 1) * gap // 2, up, material, SHADOW)


def star(sprite, x, y, big=False):
    if sprite.scale < 1:
        for dx, dy in ((0, 0), (1, 0), (-1, 0), (0, 1), (0, -1)):
            sprite.pixel(
                round(x * sprite.scale) + dx, round(y * sprite.scale) + dy, "butter", LIT if dx or dy else SHINE
            )
        return
    row, column = sprite.ground - y, sprite.cx + x
    if sprite.filled[max(0, row - 2) : row + 3, max(0, column - 2) : column + 3].any():
        return
    sprite.dot(x, y, "butter", SHINE)
    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        sprite.dot(x + dx, y + dy, "butter", LIT if big else BASE)
        if big:
            sprite.dot(x + 2 * dx, y + 2 * dy, "butter", BASE)
