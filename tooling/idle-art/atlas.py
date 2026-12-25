import json
from dataclasses import dataclass

from PIL import Image

from canvas import Frame

SIZE = 2048
GAP = 2


@dataclass(frozen=True)
class Animation:
    frames: tuple[str, ...]
    ms: tuple[int, ...]
    loop: bool


def trimmed(frame):
    if not frame.trim:
        return frame
    box = frame.image.getbbox() or (0, 0, 1, 1)
    return Frame(frame.image.crop(box), (frame.anchor[0] - box[0], frame.anchor[1] - box[1]))


def pack(frames):
    trims = {name: trimmed(frame) for name, frame in frames.items()}
    unique = {}
    for name, frame in trims.items():
        unique.setdefault((frame.image.size, frame.image.tobytes()), []).append(name)
    order = sorted(unique.items(), key=lambda item: (-item[0][0][1], -item[0][0][0], item[1][0]))
    sheet = Image.new("RGBA", (SIZE, SIZE))
    x = y = shelf = 0
    placed = {}
    for ((width, height), _), names in order:
        if x + width + GAP > SIZE:
            x, y, shelf = 0, y + shelf, 0
        if y + height + GAP > SIZE:
            raise ValueError("The sprites no longer fit into the atlas")
        sheet.paste(trims[names[0]].image, (x, y))
        for name in names:
            placed[name] = (x, y, width, height, *trims[name].anchor)
        x, shelf = x + width + GAP, max(shelf, height + GAP)
    return sheet.crop((0, 0, SIZE, -(-(y + shelf) // 64) * 64)), placed


def write_atlas(folder, frames, animations):
    folder.mkdir(parents=True, exist_ok=True)
    sheet, placed = pack(frames)
    sheet.save(folder / "atlas.png", optimize=True)
    keys = ("x", "y", "w", "h", "anchorX", "anchorY")
    data = {
        "frames": {name: dict(zip(keys, placed[name])) for name in sorted(placed)},
        "animations": {
            name: {"frames": list(a.frames), "ms": list(a.ms), "loop": a.loop} for name, a in sorted(animations.items())
        },
    }
    (folder / "atlas.json").write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n")
    return sheet.size
