from functools import partial

from canvas import Sprite, gilded
from card_light import (
    EPIC_MS,
    EPIC_SHINE_MS,
    LEGENDARY_MS,
    LEGENDARY_SHINE_MS,
    epic_burst,
    epic_halo,
    legendary_burst,
    legendary_halo,
)
from cards import EDGE_MS, STYLES, TURN_MS, back, edge, front, pip, turning
from climb import CLIMBS, climbing, coat
from finds import pictures
from followers import FOLLOWERS, STEP_MS
from parcel import (
    TEAR_MS,
    TEARS,
    closed,
    emptied,
    loose_bow,
    loose_tape,
    open_back,
    open_front,
    opened,
    small_parcel,
    tearing,
)
from sprites import Sheet


def waiting():
    s = Sprite(24, 22, 2)
    small_parcel(s, 0, 0, 17, 12)
    return s.frame()


def add_parcel(sheet):
    parts = {
        "closed": closed,
        "open": opened,
        "openBack": open_back,
        "openFront": open_front,
        "empty": emptied,
        "tape": loose_tape,
        "bow": loose_bow,
    }
    sheet.frames.update({f"parcel/{name}": draw().frame() for name, draw in parts.items()})
    sheet.frames["parcel/small"] = waiting()
    sheet.add("parcel/tear", [tearing(step).frame() for step in range(TEARS)], TEAR_MS)
    for name, draw in FOLLOWERS.items():
        steps = [(step, STEP_MS) for step in range(4)]
        sheet.animate(f"follower/{name}/deliver", partial(draw, load="parcel"), steps)
    for form, steps in CLIMBS.items():
        sheet.animate(f"cat/{form}/climb", climbing(form), steps)
        sheet.animate(f"cat/{form}/coat", coat(form), steps)


def add_cards(sheet):
    sheet.frames["card/back"] = back().frame()
    sheet.frames["card/pip/empty"] = pip()
    for rarity in STYLES:
        sheet.frames[f"card/front/{rarity}"] = plain = front(rarity).frame()
        sheet.frames[f"card/front/{rarity}/gilded"] = gilded(plain)
        sheet.frames[f"card/pip/{rarity}"] = pip(rarity)
        sheet.add(f"card/turn/{rarity}", turning(rarity), TURN_MS)
        if rarity != "common":
            glow = [edge(rarity, step) for step in range(len(EDGE_MS))]
            sheet.add(f"card/edge/{rarity}", glow, EDGE_MS)
            sheet.frames[f"card/edge/{rarity}/still"] = glow[2]
    for rarity, burst, halo, burst_ms, shine_ms in (
        ("epic", epic_burst, epic_halo, EPIC_MS, EPIC_SHINE_MS),
        ("legendary", legendary_burst, legendary_halo, LEGENDARY_MS, LEGENDARY_SHINE_MS),
    ):
        shine = [halo(step) for step in range(len(shine_ms))]
        sheet.add(f"light/{rarity}/burst", burst(), burst_ms)
        sheet.add(f"light/{rarity}/shine", shine, shine_ms)
        sheet.frames[f"light/{rarity}/still"] = shine[0]


def build_parcel_sheet():
    sheet = Sheet()
    sheet.frames.update(pictures())
    add_parcel(sheet)
    add_cards(sheet)
    return sheet
