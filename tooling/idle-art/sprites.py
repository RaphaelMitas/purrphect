from atlas import Animation
from cat import Pose
from effects import EFFECTS, EVOLVE_MS, PARTICLES, evolution, glowing, silhouette
from followers import CARRY_MS, FOLLOWERS, portrait
from forms import EVOLVES_FROM, FORMS
from glyphs import GLYPHS
from icons import ICONS, digit
from motion import BREATH, HABITS, IDLE, PET


class Sheet:
    def __init__(self):
        self.frames, self.animations = {}, {}

    def add(self, name, frames, ms, loop):
        names = tuple(f"{name}/{i}" for i in range(len(frames)))
        self.frames.update(zip(names, frames))
        self.animations[name] = Animation(names, tuple(ms), loop)

    def animate(self, name, draw, steps, loop):
        poses = list(dict.fromkeys(pose for pose, _ in steps))
        self.frames.update({f"{name}/{i}": draw(pose) for i, pose in enumerate(poses)})
        names = tuple(f"{name}/{poses.index(pose)}" for pose, _ in steps)
        self.animations[name] = Animation(names, tuple(ms for _, ms in steps), loop)


def build_sheet():
    sheet = Sheet()
    for form, draw in FORMS.items():
        sheet.animate(f"cat/{form}/idle", draw, IDLE, loop=True)
        sheet.animate(f"cat/{form}/pet", draw, PET, loop=True)
        sheet.animate(f"cat/{form}/habit", draw, HABITS[form], loop=False)
        sheet.frames[f"cat/{form}/silhouette"] = silhouette(draw(Pose()))
        if form in EVOLVES_FROM.values():
            ready = [glowing(draw(pose), 1 + i % 3 // 2) for i, (pose, _) in enumerate(BREATH)]
            sheet.add(f"cat/{form}/ready", ready, (ms for _, ms in BREATH), loop=True)
    for form, before in EVOLVES_FROM.items():
        sheet.add(f"cat/{form}/evolve", evolution(FORMS[before], FORMS[form]), EVOLVE_MS, loop=False)
    for name, draw in FOLLOWERS.items():
        sheet.animate(f"follower/{name}/carry", draw, [(step, CARRY_MS) for step in range(4)], loop=True)
        sheet.frames[f"follower/{name}/portrait"] = portrait(name)
    for name, draw in ICONS.items():
        sheet.frames[f"icon/{name}"] = draw()
    for char in GLYPHS:
        sheet.frames[f"digit/{char}"] = digit(char)
    for name, (draw, ms, loop) in EFFECTS.items():
        sheet.add(f"fx/{name}", draw(), ms, loop)
    for name, draw in PARTICLES.items():
        sheet.frames[f"fx/{name}"] = draw()
    return sheet
