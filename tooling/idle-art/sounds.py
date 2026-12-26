import wave

import numpy as np

RATE = 44100
NOTES = {name: i for i, name in enumerate(("C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"))}


def pitch(note):
    return 440 * 2 ** ((NOTES[note[:-1]] + 12 * (int(note[-1]) + 1) - 69) / 12)


def seconds(length):
    return np.arange(round(length * RATE)) / RATE


def sweep(start, length, semitones=0, vibrato=0):
    t = seconds(length)
    wobble = 1 + vibrato * np.sin(2 * np.pi * 5.5 * t) * np.clip(t / 0.15 - 1, 0, 1)
    return np.cumsum(start * 2 ** (semitones * t / length / 12) * wobble) / RATE


def pulse(start, length, duty=0.25, semitones=0, vibrato=0):
    phase = sweep(start, length, semitones, vibrato)
    highest = start * 2 ** (max(semitones, 0) / 12)
    harmonics = range(1, min(24, int(15000 / highest)) + 1)
    return sum(
        2 / (k * np.pi) * np.sin(np.pi * k * duty) * np.cos(2 * np.pi * k * (phase - duty / 2)) for k in harmonics
    )


def triangle(start, length, semitones=0):
    wave_shape = 2 * np.abs(2 * (sweep(start, length, semitones) % 1) - 1) - 1
    return np.round(7.5 * wave_shape) / 7.5


def noise(length, hold, seed):
    count = round(length * RATE)
    return np.repeat(np.random.default_rng(seed).uniform(-1, 1, count // hold + 1), hold)[:count]


def shaped(sound, attack=0.003, decay=0.08, sustain=0.3, release=0.03):
    t = np.arange(len(sound)) / RATE
    level = np.where(t < attack, t / attack, sustain + (1 - sustain) * np.exp(-(t - attack) / decay))
    tail = min(round(release * RATE), len(sound))
    level[len(sound) - tail :] *= np.linspace(1, 0, tail)
    return sound * level


def mixed(length, parts):
    out = np.zeros(round(length * RATE))
    for start, gain, sound in parts:
        at = round(start * RATE)
        out[at : at + len(sound)] += gain * sound[: len(out) - at]
    return out


def melody(notes, step, start=0.0, gain=0.6, duty=0.25, ring=0.12):
    return [
        (start + i * step, gain, shaped(pulse(pitch(note), step + ring, duty), decay=0.06, sustain=0.25, release=0.05))
        for i, note in enumerate(notes)
    ]


def chord(notes, start, length, gain=0.33):
    return [
        (start, gain, shaped(pulse(pitch(note), length, vibrato=0.005), decay=0.2, sustain=0.4, release=length / 2))
        for note in notes
    ]


def pet():
    return shaped(triangle(pitch("A5"), 0.07, 7), decay=0.02, sustain=0.1, release=0.02)


def purr():
    t = seconds(4)
    rng = np.random.default_rng(8)
    rumble = sum(
        np.sin(2 * np.pi * 26 * k * t + rng.uniform(0, 2 * np.pi)) * np.exp(-(((26 * k - 230) / 190) ** 2))
        for k in range(2, 26)
    )
    bins = np.arange(len(t) // 2 + 1) / 4
    band = np.exp(-(((bins - 420) / 260) ** 2))
    breath = np.fft.irfft(band * np.exp(1j * rng.uniform(0, 2 * np.pi, len(bins))), len(t))
    flutter = (0.5 + 0.5 * np.cos(2 * np.pi * 26 * t)) ** 3
    breathing = 0.62 + 0.38 * np.cos(2 * np.pi * t / 2) + 0.10 * np.cos(2 * np.pi * t)
    return (rumble / rumble.std() + 1.6 * breath / breath.std() * flutter) * breathing


def buy():
    return mixed(
        0.28,
        [
            (0, 0.9, shaped(pulse(pitch("E5"), 0.07), decay=0.03)),
            (0.06, 1, shaped(pulse(pitch("B5"), 0.2), decay=0.06, sustain=0.2, release=0.08)),
            (0, 0.25, shaped(noise(0.03, 3, 2), decay=0.01, sustain=0)),
        ],
    )


def milestone():
    return mixed(
        0.8,
        [
            *melody(("C5", "E5", "G5", "C6"), 0.075),
            (0.3, 0.5, shaped(pulse(pitch("E6"), 0.45, 0.5, vibrato=0.006), decay=0.15, release=0.22)),
            (0.3, 0.5, shaped(triangle(pitch("C4"), 0.45), decay=0.2, release=0.22)),
        ],
    )


BURST = 1.27


def evolve():
    climb = ("C4", "E4", "G4", "A4", "C5", "E5", "G5", "A5", "C6", "D6", "E6", "G6")
    return mixed(
        3.2,
        [
            (0, 0.16, shaped(pulse(pitch("C3"), BURST, 0.125, 24), attack=0.8, decay=1, sustain=0.9, release=0.03)),
            (0.3, 0.10, shaped(noise(BURST - 0.3, 4, 3), attack=0.9, decay=1, sustain=0.9, release=0.03)),
            *melody(climb, (BURST - 0.25) / len(climb), start=0.25, gain=0.28, ring=0.05),
            *chord(("C5", "E5", "G5", "C6"), BURST, 1.8, 0.28),
            (BURST, 0.7, shaped(triangle(pitch("C3"), 1.4), decay=0.4, sustain=0.4, release=0.7)),
            (BURST, 0.30, shaped(noise(0.6, 2, 5), decay=0.12, sustain=0.03, release=0.3)),
            *melody(("G6", "C7", "E7", "G6", "C7", "E7"), 0.09, start=BURST + 0.2, gain=0.14, duty=0.125, ring=0.2),
        ],
    )


def zoomies():
    steps = [
        (i * 0.052, 0.5, shaped(triangle(pitch(note), 0.05, 5), decay=0.02, sustain=0.1, release=0.01))
        for i, note in enumerate(("C5", "G5", "D5", "A5", "E5", "B5", "F#5", "C6", "G5", "D6"))
    ]
    return mixed(
        0.85, [*steps, (0.5, 0.45, shaped(pulse(pitch("C5"), 0.3, 0.25, 24), decay=0.3, sustain=0.5, release=0.12))]
    )


def welcome():
    return mixed(
        1.3,
        [*melody(("G4", "C5", "E5"), 0.14, gain=0.5, duty=0.5, ring=0.3), *chord(("C5", "E5", "G5"), 0.42, 0.85, 0.22)],
    )


def next_life():
    clatter = []
    for i, start in enumerate((0.45, 0.52, 0.63, 0.70, 0.84, 0.97, 1.02, 1.21)):
        tone = shaped(triangle(620 - 47 * i, 0.12, -14), decay=0.03, sustain=0.05, release=0.03)
        knock = shaped(noise(0.06, 2 + i % 3, 10 + i), decay=0.015, sustain=0.02, release=0.02)
        clatter += [(start, 0.75 - 0.06 * i, tone), (start, 0.40 - 0.03 * i, knock)]
    return mixed(
        3.4,
        [
            (0, 0.35, shaped(pulse(pitch("E5"), 0.42, 0.125, -17), decay=0.4, sustain=0.6, release=0.05)),
            *clatter,
            *melody(("E5", "G5"), 0.16, start=1.95, gain=0.4, duty=0.5, ring=0.25),
            *chord(("C5", "E5", "A5"), 2.27, 1.1, 0.24),
        ],
    )


def between(sound, low, high):
    hertz = np.fft.rfftfreq(len(sound), 1 / RATE)
    keeps = 1 / (1 + (low / np.maximum(hertz, 1)) ** 6) / (1 + (hertz / high) ** 6)
    kept = np.fft.irfft(np.fft.rfft(sound) * keeps, len(sound))
    return kept / np.abs(kept).max()


def paper(length, low, high, seed, crackles=0):
    rng = np.random.default_rng(seed)
    hiss = rng.uniform(-1, 1, round(length * RATE))
    grain = np.full(len(hiss), 0.25 if crackles else 1.0)
    for at in rng.integers(0, len(hiss), crackles):
        fade = np.exp(-np.arange(len(hiss) - at) / RATE / 0.004)
        grain[at:] = np.maximum(grain[at:], fade * rng.uniform(0.5, 1))
    return between(hiss * grain, low, high)


def thump(start, end, length):
    t = seconds(length)
    low = np.sin(2 * np.pi * np.cumsum(end + (start - end) * np.exp(-t / 0.018)) / RATE)
    return (0.55 * low + 0.45 * np.tanh(5 * low)) * np.exp(-t / (length / 4))


def bell(note, length, gain=1.0):
    t = seconds(length)
    partials = ((1, 1, 1), (2, 0.5, 0.6), (3.01, 0.22, 0.35), (4.98, 0.12, 0.2))
    rings = sum(loud * np.sin(2 * np.pi * pitch(note) * k * t) * np.exp(-t * 4 / (length * lasts)) for k, loud, lasts in partials)
    return shaped(gain * rings, attack=0.002, decay=length, sustain=1, release=length / 4)


def rumbling(length):
    t = seconds(length)
    rolls = 0.35 + 0.65 * np.maximum(0, np.sin(2 * np.pi * np.cumsum(22 + 9 * t / length) / RATE)) ** 2
    throat = sum(np.sin(2 * np.pi * 66 * k * t + k * k) / k**0.6 for k in range(1, 9))
    breath = between(np.random.default_rng(12).uniform(-1, 1, len(t)), 250, 1400)
    return (throat / np.abs(throat).max() + 0.7 * breath) * rolls


def meow(length):
    t = seconds(length)
    way = t / length
    hertz = 430 + 330 * np.sin(np.pi * way**0.7) + 7 * np.sin(2 * np.pi * 6 * t) * way
    phase = np.cumsum(hertz) / RATE
    opens = 700 + 900 * np.sin(np.pi * np.clip(way * 1.15, 0, 1))
    voice = sum(
        np.exp(-(((hertz * k - opens) / 420) ** 2)) * np.sin(2 * np.pi * k * phase)
        + 0.3 * np.exp(-(((hertz * k - 2600) / 600) ** 2)) * np.sin(2 * np.pi * k * phase)
        for k in range(1, 9)
    )
    return shaped(voice / np.abs(voice).max(), attack=0.05, decay=length, sustain=1, release=length / 3)


def parcel_lands():
    return mixed(
        0.26,
        [
            (0, 0.6, thump(260, 95, 0.24)),
            (0, 1.3, shaped(paper(0.11, 350, 1500, 4), decay=0.025, sustain=0.06)),
            (0.045, 0.16, shaped(paper(0.12, 900, 3500, 6, crackles=5), decay=0.04, sustain=0.05)),
        ],
    )


def rip(step):
    low = 900 + 500 * step
    return shaped(paper(0.075, low, low * 6, 20 + step, crackles=9), attack=0.002, decay=0.05, sustain=0.2, release=0.03)


def paper_gives():
    return mixed(
        0.5,
        [
            (0, 0.6, shaped(paper(0.16, 1400, 9000, 31, crackles=30), decay=0.07, sustain=0.2, release=0.05)),
            (0.055, 1.1, shaped(pulse(pitch("E4"), 0.13, 0.5, 14), decay=0.05, sustain=0.1, release=0.04)),
            (0.055, 0.45, thump(260, 90, 0.3)),
            (0.09, 0.3, shaped(paper(0.36, 300, 2600, 33, crackles=8), decay=0.12, sustain=0.1, release=0.2)),
        ],
    )


def card_slides():
    length = 0.2
    return paper(length, 1800, 7000, 41) * np.sin(np.pi * (seconds(length) / length) ** 0.7) ** 2


def card_turns(note):
    return mixed(
        0.35,
        [
            (0, 0.5, shaped(paper(0.05, 1500, 8000, 43), decay=0.012, sustain=0.05)),
            (0.14, 0.35, shaped(paper(0.03, 2500, 9000, 44), decay=0.006, sustain=0)),
            (0.14, 0.8, shaped(triangle(pitch(note), 0.2), decay=0.05, sustain=0.1, release=0.1)),
            (0.14, 0.25, bell(note, 0.2)),
        ],
    )


def swelling(sound, start=0.06):
    way = np.linspace(0, 1, len(sound))
    return sound * (start + (1 - start) * way**1.8) * np.clip((1 - way) * len(sound) / RATE / 0.03, 0, 1)


def epic_waits(length):
    t = seconds(length)
    beats = 0.7 + 0.3 * np.sin(2 * np.pi * np.cumsum(5 + 8 * t / length) / RATE)
    hum = 0.6 * triangle(pitch("G3"), length, 5) + 0.8 * triangle(pitch("D5"), length, 5)
    glimmer = 0.16 * pulse(pitch("G5"), length, 0.125, 5) + 0.12 * paper(length, 4000, 9000, 51)
    return swelling(hum * beats + glimmer * (t / length))


def legendary_waits(length):
    t = seconds(length)
    warmth = triangle(pitch("C3"), length, 7) + triangle(pitch("G4"), length, 7) + 0.8 * triangle(pitch("E5"), length, 7)
    return swelling(1.2 * rumbling(length) + 0.55 * warmth * (t / length))


def rare_shows():
    return mixed(0.75, [(0, 0.8, bell("G5", 0.45)), (0.075, 1, bell("C6", 0.65)), (0, 0.3, shaped(triangle(pitch("C5"), 0.3)))])


def epic_shows():
    return mixed(
        1.4,
        [
            (0, 0.9, shaped(triangle(pitch("C3"), 0.9), decay=0.3, sustain=0.3, release=0.4)),
            *[(i * 0.05, 0.5, bell(note, 0.8)) for i, note in enumerate(("C5", "E5", "G5", "C6"))],
            *chord(("G4", "C5", "E5"), 0.16, 1.1, 0.16),
            (0.26, 0.35, bell("E6", 1)),
        ],
    )


def legendary_shows():
    return mixed(
        2.8,
        [
            (0, 0.5, thump(200, 80, 0.5)),
            (0, 0.6, shaped(triangle(pitch("C3"), 2), decay=0.7, sustain=0.45, release=1)),
            (0, 0.6, shaped(triangle(pitch("G3"), 2), decay=0.7, sustain=0.4, release=1)),
            *chord(("C4", "E4", "G4", "C5", "E5", "G5"), 0, 2.5, 0.2),
            *[(0.14 + i * 0.09, 0.3, bell(note, 1.1)) for i, note in enumerate(("G5", "C6", "E6", "G6"))],
            (0.75, 0.75, meow(0.62)),
            (1.42, 0.35, bell("C7", 0.9)),
        ],
    )


def copy_counts():
    return mixed(0.1, [(0, 1, shaped(triangle(pitch("G5"), 0.08, -2), decay=0.014, sustain=0.05)), (0, 0.4, bell("G6", 0.08))])


def find_ranks_up():
    return mixed(0.6, [(0, 0.8, bell("G5", 0.3)), (0.11, 1, bell("D6", 0.48)), *melody(("G5", "D6"), 0.11, gain=0.18, ring=0.1)])


def mimi_lands():
    return mixed(
        0.55,
        [
            (0, 0.6, thump(240, 95, 0.22)),
            (0, 1.2, shaped(paper(0.15, 300, 1300, 61), decay=0.04, sustain=0.06)),
            (0.12, 0.22, shaped(paper(0.2, 500, 2600, 62, crackles=7), decay=0.08, sustain=0.1, release=0.1)),
            (0.3, 0.18, shaped(rumbling(0.24), attack=0.05, decay=0.2, sustain=0.6, release=0.1)),
        ],
    )


SOUNDS = {
    "pet": (pet, -9),
    "purr": (purr, -12),
    "buy": (buy, -7),
    "milestone": (milestone, -6),
    "evolve": (evolve, -4),
    "zoomies": (zoomies, -7),
    "return": (welcome, -7),
    "nextLife": (next_life, -5),
    "parcel/land": (parcel_lands, -7),
    "parcel/rip1": (lambda: rip(0), -13),
    "parcel/rip2": (lambda: rip(1), -11.5),
    "parcel/rip3": (lambda: rip(2), -10.5),
    "parcel/give": (paper_gives, -5),
    "parcel/slide": (card_slides, -16),
    "parcel/turn": (lambda: card_turns("E5"), -10),
    "parcel/turnHigher": (lambda: card_turns("G5"), -10),
    "parcel/hintEpic": (lambda: epic_waits(0.64), -11),
    "parcel/hintEpicLong": (lambda: epic_waits(1.4), -11),
    "parcel/hintLegendary": (lambda: legendary_waits(1.15), -8),
    "parcel/hintLegendaryLong": (lambda: legendary_waits(2.5), -8),
    "parcel/revealRare": (rare_shows, -9),
    "parcel/revealEpic": (epic_shows, -6),
    "parcel/revealLegendary": (legendary_shows, -3),
    "parcel/copy": (copy_counts, -13),
    "parcel/rank": (find_ranks_up, -9),
    "parcel/hop": (mimi_lands, -6),
}


def write_sound(path, sound, peak):
    path.parent.mkdir(parents=True, exist_ok=True)
    sound = sound - sound.mean()
    samples = np.round(sound * 10 ** (peak / 20) / np.abs(sound).max() * 32767).astype("<i2")
    with wave.open(str(path), "wb") as file:
        file.setnchannels(1)
        file.setsampwidth(2)
        file.setframerate(RATE)
        file.writeframes(samples.tobytes())
