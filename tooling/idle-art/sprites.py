from functools import partial

from atlas import Animation
from cat import Pose
from effects import EFFECTS, EVOLVE_MS, PARTICLES, evolution, glowing, silhouette
from followers import FOLLOWERS, PAT, STEP_MS, human_patting, portrait
from forms import EVOLVES_FROM, FORMS
from glyphs import GLYPHS
from icons import ICONS, digit
from motion import BREATH, HABITS, IDLE, PET, SLIDE, SWIPE
from pile import DUST_MS, FALL_MS, dust, pile, pile_fall


class Sheet:
    def __init__(self):
        self.frames, self.animations = {}, {}

    def add(self, name, frames, ms):
        names = tuple(f"{name}/{i}" for i in range(len(frames)))
        self.frames.update(zip(names, frames))
        self.animations[name] = Animation(names, tuple(ms))

    def animate(self, name, draw, steps):
        poses = list(dict.fromkeys(pose for pose, _ in steps))
        self.frames.update({f"{name}/{i}": draw(pose) for i, pose in enumerate(poses)})
        names = tuple(f"{name}/{poses.index(pose)}" for pose, _ in steps)
        self.animations[name] = Animation(names, tuple(ms for _, ms in steps))


def build_sheet():
    sheet = Sheet()
    for form, draw in FORMS.items():
        sheet.animate(f"cat/{form}/idle", draw, IDLE)
        sheet.animate(f"cat/{form}/pet", draw, PET)
        sheet.animate(f"cat/{form}/habit", draw, HABITS[form])
        sheet.animate(f"cat/{form}/swipe", draw, SWIPE)
        sheet.frames[f"cat/{form}/silhouette"] = silhouette(draw(Pose()))
        if form in EVOLVES_FROM.values():
            ready = [glowing(draw(pose), 1 + i % 3 // 2) for i, (pose, _) in enumerate(BREATH)]
            sheet.add(f"cat/{form}/ready", ready, (ms for _, ms in BREATH))
    for form, before in EVOLVES_FROM.items():
        sheet.add(f"cat/{form}/evolve", evolution(FORMS[before], FORMS[form]), EVOLVE_MS)
    for name, draw in FOLLOWERS.items():
        steps = [(step, STEP_MS) for step in range(4)]
        sheet.animate(f"follower/{name}/carry", draw, steps)
        sheet.animate(f"follower/{name}/leave", partial(draw, loaded=False), steps)
        sheet.frames[f"follower/{name}/portrait"] = portrait(name)
    sheet.animate("follower/human/pat", human_patting, PAT)
    for name, draw in ICONS.items():
        sheet.frames[f"icon/{name}"] = draw()
    for char in GLYPHS:
        sheet.frames[f"digit/{char}"] = digit(char)
    for name, (draw, ms) in EFFECTS.items():
        sheet.add(f"fx/{name}", draw(), ms)
    sheet.animate("fx/pile", pile, SLIDE)
    sheet.add("fx/pileFall", pile_fall(SLIDE[-1][0]), FALL_MS)
    sheet.add("fx/dust", dust(), DUST_MS)
    for name, draw in PARTICLES.items():
        sheet.frames[f"fx/{name}"] = draw()
    return sheet
