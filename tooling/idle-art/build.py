import json
from pathlib import Path

from app_icon import APP_ICONS
from atlas import write_atlas
from places import PLACES, layout
from sounds import SOUNDS, write_sound
from sprites import build_sheet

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
    sheet = build_sheet()
    size = write_atlas(ASSETS / "sprites", sheet.frames, sheet.animations)
    write_places(ASSETS / "places")
    for name, draw in APP_ICONS.items():
        draw().save(ASSETS / f"{name}.png", optimize=True)
    for name, (make, peak) in SOUNDS.items():
        write_sound(ASSETS / "sounds" / f"{name}.wav", make(), peak)
    print(f"{len(sheet.frames)} frames, {len(sheet.animations)} animations, atlas {size[0]}x{size[1]}")


if __name__ == "__main__":
    main()
