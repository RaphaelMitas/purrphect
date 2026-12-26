from forms import FORMS
from mood_signs import CLEAR_MS, FALL_MS, SIGNS, SWAY_MS, cleared, falling, hanging
from motion import KNEAD
from sprites import Sheet
from sunbeam import BEAM_MS, LARGE, SMALL, beam, floor_patch
from trick_icons import MOODS, TRICKS, icon, quiet

CLEARED_STILL = 7


def build_trick_sheet():
    sheet = Sheet()
    for name, draw in TRICKS.items():
        picture = icon(draw)
        sheet.frames[f"trick/{name}"] = picture
        sheet.frames[f"trick/{name}/quiet"] = quiet(picture)
    for name, draw in MOODS.items():
        sheet.frames[f"mood/{name}"] = icon(draw)
    for form, draw in FORMS.items():
        sheet.animate(f"cat/{form}/knead", draw, KNEAD)
    for name, size in (("small", SMALL), ("large", LARGE)):
        sheet.add(f"fx/sunbeam/{name}", [beam(size, step) for step in range(len(BEAM_MS))], BEAM_MS)
        sheet.frames[f"fx/sunbeam/{name}/floor"] = floor_patch(size)
    for name in SIGNS:
        sheet.add(f"sign/{name}", [hanging(name, step) for step in range(len(SWAY_MS))], SWAY_MS)
        sheet.add(f"sign/{name}/fall", [falling(name, step) for step in range(len(FALL_MS))], FALL_MS)
    celebration = [cleared(step) for step in range(len(CLEAR_MS))]
    sheet.add("fx/moodCleared", celebration, CLEAR_MS)
    sheet.frames["fx/moodCleared/still"] = celebration[CLEARED_STILL]
    return sheet
