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
    spectrum = np.zeros(len(t) // 2 + 1, complex)
    bins = np.arange(len(spectrum)) / 4
    band = np.exp(-(((bins - 420) / 260) ** 2))
    spectrum[:] = band * np.exp(1j * rng.uniform(0, 2 * np.pi, len(spectrum)))
    breath = np.fft.irfft(spectrum, len(t))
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


SOUNDS = {
    "pet": (pet, -9),
    "purr": (purr, -12),
    "buy": (buy, -7),
    "milestone": (milestone, -6),
    "evolve": (evolve, -4),
    "zoomies": (zoomies, -7),
    "return": (welcome, -7),
    "nextLife": (next_life, -5),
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
