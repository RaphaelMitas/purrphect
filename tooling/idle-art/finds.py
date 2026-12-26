from canvas import gilded
from finds_dog import DOG
from finds_human import HUMAN
from finds_kit import SmallBoard, drawn
from finds_mouse import MOUSE
from finds_pigeon import PIGEON
from finds_rabbit import RABBIT
from finds_raccoon import RACCOON
from forms import TOAST

FINDS = {"mouse": MOUSE, "pigeon": PIGEON, "raccoon": RACCOON, "human": HUMAN, "dog": DOG, "rabbit": RABBIT}
RARITIES = ("common",) * 4 + ("rare",) * 2 + ("epic", "legendary")


def ranked(name, find):
    if isinstance(find, tuple):
        return {f"{name}/{rank}": draw for rank, draw in enumerate(find, 1)}
    return {name: find}


def pictures():
    frames = {}
    for animal, finds in FINDS.items():
        for (name, find), rarity in zip(finds.items(), RARITIES, strict=True):
            for path, draw in ranked(f"{animal}/{name}", find).items():
                frames[f"find/{path}"] = highest = drawn(draw).frame(TOAST)
                if rarity in ("epic", "legendary"):
                    frames[f"stand/{path}"] = standing = drawn(draw, SmallBoard).frame(TOAST)
            frames[f"find/{animal}/{name}/gilded"] = gilded(highest)
            if rarity in ("epic", "legendary"):
                frames[f"stand/{animal}/{name}/gilded"] = gilded(standing)
    return frames
