import numpy as np
from PIL import Image

from canvas import Frame, gilded, grown
from closed_rooms import OPENING_MS, PEEK_MS, closed, opening
from finds import FINDS, STANDING
from finds_kit import drawn
from forms import TOAST
from home_animals import AT_HOME
from house import (
    LAWN,
    OUTER,
    PLAN,
    ROOF,
    SKY_TILE,
    TALL,
    corner,
    fence,
    flowers,
    hedge,
    lantern,
    letterbox,
    moon,
    path,
    shell,
    sky,
    slope,
    smoke,
    tree,
    vane,
)
from palette import DUSK, ROOM, TEAL, rgb
from room_kit import CELLAR, GARDEN, HEIGHT, SPACE, WIDTH
from rooms import ROOMS
from small_cats import POSES, REST, SIZES, small_form, small_pose
from sprites import Sheet
from squeezed_in import FACE_MS, FACES, PAW_MS, PAWS

RAMPS = {"pigeon": TEAL, "mouse": CELLAR, "raccoon": DUSK, "human": ROOM, "dog": GARDEN, "rabbit": SPACE}
LOOP_MS = {
    "entireCheese": ((420,) * 4, (900, 260, 500, 260), (380,) * 4, (900, 500, 500, 500)),
    "stationClock": ((900, 120, 900, 120), (1400, 160, 300, 160), (1500, 400, 500, 160), (1100, 200, 700, 300)),
    "safe": ((2200, 90, 120, 90), (1300, 400, 90, 700), (2400, 90, 120, 90), (900, 700, 900, 700)),
    "catTree": ((700, 240, 700, 240), (600, 220, 300, 220), (900, 200, 500, 400), (800, 700, 800, 700)),
    "largerStick": ((260,) * 4, (260,) * 4, (320,) * 4, (2600, 60, 140, 80)),
    "spareMoon": ((1500, 160, 700, 160), (260,) * 4, (420,) * 4, (900, 700, 900, 700)),
}
MIMI_INSIDE = {"safe": 4, "catTree": 4, "spareMoon": 4}
LEGENDARY, EPIC, FRONT = (19, 58), (66, 58), (42, 66)
ROOMIER = {"pigeon": ((19, 63), (67, 64)), "rabbit": ((18, 60), (65, 50))}
ANIMALS = {
    "pigeon": (69, 28),
    "mouse": FRONT,
    "raccoon": FRONT,
    "human": (46, 66),
    "dog": (42, 67),
    "rabbit": (46, 66),
}
SPOTS = {
    "pigeon": (("loaf", 15, 21, "back", None), ("away", 43, 56, "back", None), ("sprawl", 43, 67, "front", None)),
    "mouse": (("loaf", 19, 25, "back", None), ("loaf", 67, 50, "front", "epic"), ("away", 42, 56, "back", None)),
    "raccoon": (("peek", 66, 40, "front", "epic"), ("sit", 70, 42, "back", None), ("sleep", 34, 35, "back", None)),
    "human": (("sit", 66, 50, "front", "epic"), ("sleep", 66, 27, "front", "epic"), ("sprawl", 58, 67, "front", None)),
    "dog": (("peek", 65, 58, "front", "epic"), ("away", 42, 54, "back", None), ("sprawl", 24, 67, "front", None)),
    "rabbit": (("loaf", 64, 32, "front", "epic"), ("peek", 72, 67, "front", None)),
}
VISITS = {
    "pigeon": {"small": ((43, 56, "back", None), (42, 67, "front", None)), "large": ((43, 60, "back", None),)},
    "mouse": {"small": ((42, 52, "back", None), (67, 50, "front", "epic")), "large": ((42, 54, "back", None),)},
    "raccoon": {"small": ((34, 35, "back", None), (66, 50, "front", "epic")), "large": ((42, 48, "back", None),)},
    "human": {"small": ((40, 54, "back", None), (66, 50, "front", "epic")), "large": ((44, 54, "back", None),)},
    "dog": {"small": ((42, 54, "back", None), (22, 67, "front", None)), "large": ((43, 52, "back", None),)},
    "rabbit": {"small": ((66, 67, "front", None),), "large": ((59, 67, "front", None),)},
}
PAW_HARD_TO_READ_IN = {"firemane": ["human"], "comet": ["rabbit"], "eclipse": ["rabbit"]}
BOTTOM = TALL - LAWN
OUTSIDE = {
    "kitten": ((-38, slope(-38) + 3), (-26, BOTTOM + 24)),
    "loaf": ((-40, slope(-40) + 3), (-24, BOTTOM + 24)),
    "duvet": ((-44, slope(-44) + 4), (4, BOTTOM + 26)),
    "household": ((-10, BOTTOM + 28),),
    "scruff": ((-36, slope(-36) + 3), (28, BOTTOM + 22)),
    "lynx": ((-38, slope(-38) + 5), (0, BOTTOM + 26)),
    "firemane": ((-12, BOTTOM + 28),),
    "oracle": ((-30, slope(-30) + 3), (-52, BOTTOM + 22)),
    "comet": ((-52, 46), (24, 26)),
    "eclipse": ((-66, 62), (-10, BOTTOM + 28)),
}


QUESTION = """
.kkkkk.
k#####k
k##k##k
.kk##k.
.k##k..
.k##k..
.kkkk..
.k##k..
.kkkk.."""


def missing(frame, ramp):
    pad = Image.new("RGBA", (frame.image.width + 2, frame.image.height + 2))
    pad.paste(frame.image, (1, 1))
    mask = np.asarray(pad)[..., 3] > 0
    pixels = np.zeros((*mask.shape, 4), np.uint8)
    ring = grown(mask) & ~mask
    rows, columns = np.nonzero(ring)
    pixels[rows, columns] = (*rgb(ramp[1]), 255)
    dashes = (rows + columns) % 7 < 4
    pixels[rows[dashes], columns[dashes]] = (*rgb(ramp[6]), 255)
    inside_rows, inside_columns = np.nonzero(mask)
    top, left = round(inside_rows.mean()) - 4, round(inside_columns.mean()) - 2
    for down, row in enumerate(QUESTION.strip("\n").split("\n")):
        for across, key in enumerate(row):
            if key != ".":
                pixels[top + down, left + across] = (*rgb(ramp[6] if key == "#" else ramp[1]), 255)
    return Frame(Image.fromarray(pixels), (frame.anchor[0] + 1, frame.anchor[1] + 1))


def add_room(sheet, animal):
    sheet.frames[f"room/{animal}/open"] = ROOMS[animal]().frame()
    sheet.add(f"room/{animal}/closed", [closed(animal, step).frame() for step in range(4)], PEEK_MS)
    sheet.add(f"room/{animal}/opening", opening(animal), OPENING_MS)
    draw, ms = AT_HOME[animal]
    sheet.add(f"home/{animal}", [draw(step) for step in range(4)], ms)
    epic, legendary = list(FINDS[animal].items())[6:]
    stand = drawn(epic[1], STANDING).frame(TOAST)
    sheet.frames[f"stand/{animal}/{epic[0]}"] = stand
    sheet.frames[f"stand/{animal}/{epic[0]}/gilded"] = gilded(stand)
    sheet.frames[f"stand/{animal}/{epic[0]}/missing"] = missing(stand, RAMPS[animal])
    name, ranks = legendary
    sheet.frames[f"stand/{animal}/{name}/missing"] = missing(drawn(ranks[0], STANDING).frame(TOAST), RAMPS[animal])
    for rank, (find, ms) in enumerate(zip(ranks, LOOP_MS[name]), 1):
        frames = [drawn(find, STANDING, beat).frame(TOAST) for beat in range(4)]
        if rank == len(ranks):
            sheet.add(f"stand/{animal}/{name}/gilded", [gilded(frame) for frame in frames], ms)
        else:
            sheet.add(f"stand/{animal}/{name}/{rank}", frames, ms)


def add_mimi(sheet):
    for form in SIZES:
        sheet.animate(f"mimi/{form}/sit", small_form(form), REST)
    for pose, (_, steps) in POSES.items():
        sheet.animate(f"mimi/kitten/{pose}", small_pose(pose), steps)
    for part, pictures, ms in (("face", FACES, FACE_MS), ("paw", PAWS, PAW_MS)):
        for form, draw in pictures.items():
            sheet.add(f"mimi/{form}/{part}", [draw(moved) for moved in range(len(ms))], ms)


def add_house(sheet):
    still = {
        "shell": shell,
        "sky": sky,
        "moon": moon,
        "vane": vane,
        "letterbox": letterbox,
        "hedge": hedge,
        "flowers": flowers,
        "path": path,
        "tree": tree,
        "fence": fence,
    }
    sheet.frames.update({f"house/{name}": draw() for name, draw in still.items()})
    sheet.add("house/smoke", [smoke(step) for step in range(4)], (320,) * 4)
    sheet.add("house/lantern", [lantern(step) for step in range(4)], (1700, 80, 600, 90))


def build_home_sheet():
    sheet = Sheet()
    for animal in PLAN:
        add_room(sheet, animal)
    add_mimi(sheet)
    add_house(sheet)
    return sheet


def spot(x, y):
    return {"x": x, "y": y}


def plan():
    rooms = {}
    for animal in PLAN:
        legendary = list(FINDS[animal])[-1]
        left, right = ROOMIER.get(animal, (LEGENDARY, EPIC))
        rooms[animal] = {
            **spot(*corner(animal)),
            "epic": spot(*right),
            "legendary": {**spot(*left), "mimiInsideAtRank": MIMI_INSIDE.get(legendary)},
            "animal": spot(*ANIMALS[animal]),
            "mimi": [
                {"pose": pose, **spot(x, y), "layer": layer, "needs": needs}
                for pose, x, y, layer, needs in SPOTS[animal]
            ],
            "visits": {
                size: [{**spot(x, y), "layer": layer, "needs": needs} for x, y, layer, needs in spots]
                for size, spots in VISITS[animal].items()
            },
        }
    return {
        "width": OUTER + 2,
        "height": TALL,
        "skyTile": SKY_TILE,
        "room": {"width": WIDTH, "height": HEIGHT},
        "behind": [
            {"sprite": "house/moon", **spot(-66, 40)},
            {"sprite": "house/tree", **spot(-126, BOTTOM + 12)},
            {"sprite": "house/tree", **spot(142, BOTTOM + 10)},
        ],
        "house": [
            {"sprite": "house/smoke", **spot(47, slope(47) + 1)},
            {"sprite": "house/shell", **spot(0, 0)},
            {"sprite": "house/vane", **spot(0, ROOF - 44)},
        ],
        "rooms": rooms,
        "garden": [
            {"sprite": "house/fence", **spot(-118, BOTTOM + 22)},
            {"sprite": "house/fence", **spot(118, BOTTOM + 22)},
            {"sprite": "house/path", **spot(0, BOTTOM + 22)},
            {"sprite": "house/letterbox", **spot(-74, BOTTOM + 27)},
            {"sprite": "house/flowers", **spot(-46, BOTTOM + 18)},
            {"sprite": "house/lantern", **spot(33, BOTTOM + 26)},
            {"sprite": "house/hedge", **spot(66, BOTTOM + 24)},
        ],
        "inside": {
            form: {
                "face": {**spot(0, 0), "layer": "wall", "notIn": []},
                "paw": {**spot(0, 0), "layer": "front", "notIn": PAW_HARD_TO_READ_IN.get(form, [])},
            }
            for form in FACES
        },
        "outside": {form: [spot(*place) for place in places] for form, places in OUTSIDE.items()},
    }
