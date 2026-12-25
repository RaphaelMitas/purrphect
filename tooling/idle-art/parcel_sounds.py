import numpy as np

from sounds import RATE, chord, melody, mixed, noise, pitch, pulse, seconds, shaped, triangle


def soft(sound, width):
    return np.convolve(sound, np.ones(width) / width, "same")


def rip(seed, length, hold):
    grain = soft(noise(length, hold, seed), 3) * (0.55 + 0.45 * np.sign(np.sin(2 * np.pi * (70 + 9 * seed) * seconds(length))))
    return shaped(grain, attack=0.002, decay=length / 2, sustain=0.15, release=length / 3)


def land():
    return mixed(
        0.2,
        [
            (0, 1, shaped(triangle(pitch("G2"), 0.16, -7), decay=0.05, sustain=0.05, release=0.05)),
            (0, 0.35, shaped(soft(noise(0.07, 6, 4), 9), decay=0.02, sustain=0.02)),
        ],
    )


def give():
    return mixed(
        0.42,
        [
            (0, 0.8, rip(5, 0.2, 2)),
            (0.05, 0.9, shaped(pulse(pitch("C4"), 0.1, 0.5, 12), decay=0.03, sustain=0.05)),
            (0.05, 0.8, shaped(triangle(pitch("C3"), 0.22, -5), decay=0.06, sustain=0.1, release=0.1)),
            (0.12, 0.3, rip(7, 0.24, 3)),
        ],
    )


def slide():
    length = 0.16
    return soft(noise(length, 2, 11), 5) * np.sin(np.pi * seconds(length) / length) ** 2


def turn(note):
    return mixed(
        0.24,
        [
            (0, 0.45, shaped(noise(0.025, 2, 3), decay=0.008, sustain=0)),
            (0.03, 0.8, shaped(triangle(pitch(note), 0.18), decay=0.05, sustain=0.12, release=0.08)),
            (0.03, 0.2, shaped(pulse(pitch(note), 0.12, 0.5), decay=0.03, sustain=0.05, release=0.05)),
        ],
    )


def held_breath(length, low, climb, shimmer):
    t = seconds(length)
    swell = (t / length) ** 2
    pulses = 0.65 + 0.35 * np.sin(2 * np.pi * np.cumsum(5 + 9 * t / length) / RATE)
    tone = triangle(pitch(low), length, climb) + 0.35 * pulse(pitch(low), length, 0.125, climb)
    breath = soft(noise(length, 3, 9), 5) * shimmer
    release = np.clip((length - t) / 0.03, 0, 1)
    return (tone * pulses + breath) * swell * release


def reveal_rare():
    return mixed(0.6, [*melody(("G5", "C6"), 0.07, gain=0.7, duty=0.5, ring=0.3)])


def reveal_epic():
    return mixed(
        1.1,
        [
            (0, 0.8, shaped(triangle(pitch("C3"), 0.6), decay=0.2, sustain=0.2, release=0.3)),
            *melody(("E5", "G5", "C6"), 0.055, gain=0.5, duty=0.5, ring=0.2),
            *chord(("C5", "G5", "E6"), 0.16, 0.85, 0.24),
        ],
    )


def reveal_legendary():
    return mixed(
        2.4,
        [
            (0, 1, shaped(triangle(pitch("C2"), 1.4), decay=0.5, sustain=0.35, release=0.7)),
            (0, 0.35, shaped(soft(noise(0.5, 2, 5), 3), decay=0.1, sustain=0.04, release=0.3)),
            *chord(("C4", "G4", "C5", "E5"), 0, 2.2, 0.22),
            *chord(("G5", "C6"), 0.18, 1.9, 0.16),
            *melody(("E6", "G6", "C7"), 0.12, start=0.3, gain=0.13, duty=0.125, ring=0.35),
        ],
    )


def copy():
    return shaped(triangle(pitch("C6"), 0.09, 2), decay=0.03, sustain=0.1, release=0.03)


def rank():
    return mixed(0.5, melody(("C6", "E6", "G6"), 0.055, gain=0.55, duty=0.5, ring=0.22))


def hop():
    return mixed(
        0.4,
        [
            (0, 0.9, shaped(triangle(pitch("E3"), 0.14, -9), decay=0.04, sustain=0.05, release=0.05)),
            (0.01, 0.5, shaped(soft(noise(0.12, 5, 8), 7), decay=0.03, sustain=0.05)),
            (0.16, 0.22, shaped(soft(noise(0.14, 4, 6), 5), attack=0.03, decay=0.05, sustain=0.05)),
        ],
    )


PARCEL_SOUNDS = {
    "parcel/land": (land, -10),
    "parcel/rip1": (lambda: rip(1, 0.055, 2), -14),
    "parcel/rip2": (lambda: rip(2, 0.06, 2), -13),
    "parcel/rip3": (lambda: rip(3, 0.05, 1), -13),
    "parcel/give": (give, -6),
    "parcel/slide": (slide, -16),
    "parcel/turn": (lambda: turn("E5"), -11),
    "parcel/turnHigher": (lambda: turn("G5"), -10),
    "parcel/hintEpic": (lambda: held_breath(0.64, "G3", 12, 0.5), -12),
    "parcel/hintLegendary": (lambda: held_breath(1.15, "C3", 24, 0.7), -9),
    "parcel/revealRare": (reveal_rare, -9),
    "parcel/revealEpic": (reveal_epic, -7),
    "parcel/revealLegendary": (reveal_legendary, -5),
    "parcel/copy": (copy, -14),
    "parcel/rank": (rank, -10),
    "parcel/hop": (hop, -9),
}
