import json
from pathlib import Path

from app_icon import APP_ICONS
from atlas import write_atlas
from home_sheet import build_home_sheet, plan
from parcel_sheet import build_parcel_sheet
from places import PLACES, layout
from sounds import SOUNDS, write_sound
from sprites import build_sheet
from trick_sheet import build_trick_sheet

ASSETS = Path(__file__).parents[2] / "apps" / "idle" / "assets"


def write_places(folder):
    folder.mkdir(parents=True, exist_ok=True)
    for name, layers in PLACES.items():
        back, front = (draw().image() for draw in layers)
        if back.getextrema()[3][0] < 255:
            raise ValueError(f"The back layer of {name} has holes")
        back.convert("RGB").save(folder / f"{name}-back.png", optimize=True)
        front.save(folder / f"{name}-front.png", optimize=True)
    (folder / "places.json").write_text(json.dumps(layout(), indent=2) + "\n")


def main():
    sheets = {
        "sprites": build_sheet,
        "parcels": build_parcel_sheet,
        "rooms": build_home_sheet,
        "tricks": build_trick_sheet,
    }
    for folder, build in sheets.items():
        sheet = build()
        size = write_atlas(ASSETS / folder, sheet.frames, sheet.animations)
        print(f"{folder}: {len(sheet.frames)} frames, {len(sheet.animations)} animations, atlas {size[0]}x{size[1]}")
    (ASSETS / "rooms" / "rooms.json").write_text(json.dumps(plan(), indent=2) + "\n")
    write_places(ASSETS / "places")
    for name, draw in APP_ICONS.items():
        draw().save(ASSETS / f"{name}.png", optimize=True)
    for name, (make, peak) in SOUNDS.items():
        write_sound(ASSETS / "sounds" / f"{name}.wav", make(), peak)


if __name__ == "__main__":
    main()
