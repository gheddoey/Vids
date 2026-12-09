"""Sounds for the Term 2 chalkboard explainer (synthesized, no samples).

Writes public/sfx/t2_*.wav. Run: python3 tools/make_sfx_term2.py [duration_s]
"""
import sys

import numpy as np

from make_sfx import SR, band, env, noise, place, save, sweep, t_axis, rng


def chalk_tap():
    d = 0.16
    x = band(noise(d), 1800, 7500) * env(d, 0.001, 0.025)
    x += band(noise(d), 300, 1200) * env(d, 0.001, 0.01) * 0.6
    return x


def chalk_write(d=0.55, rate=9.0):
    t = t_axis(d)
    strokes = 0.35 + 0.65 * np.abs(np.sin(2 * np.pi * rate * t + rng.uniform(0, 3))) ** 2
    grit = (rng.random(len(t)) < 0.004).astype(float) * rng.uniform(1, 3, len(t))
    x = band(noise(d), 2200, 8000) * strokes + band(grit, 1500, 9000) * 0.8
    return x * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 0.6


def erase():
    d = 0.6
    t = t_axis(d)
    x = band(noise(d), 300, 2500) * (0.5 + 0.5 * np.sin(2 * np.pi * 5 * t) ** 2)
    return x * np.sin(np.pi * t / d) ** 1.2


def pop():
    d = 0.14
    return sweep(500, 900, d, 0.5) * env(d, 0.002, 0.04) + band(noise(d), 2000, 6000) * env(d, 0.0005, 0.005) * 0.3


def chime():
    d = 1.6
    t = t_axis(d)
    out = np.zeros_like(t)
    for k, f in enumerate([784, 988, 1175, 1568]):
        tt = np.clip(t - k * 0.07, 0, None)
        out += np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.5) * (tt > 0) * (0.8 - k * 0.12)
    return out


def bed(dur):
    """Calm study bed: soft major-7 pad, light lo-fi beat, sparse plucks."""
    bpm = 84
    beat = 60 / bpm
    out = np.zeros(int(SR * (dur + 2)))
    chords = [(261.6, 329.6, 392.0, 493.9), (220.0, 261.6, 329.6, 392.0), (174.6, 220.0, 261.6, 329.6), (196.0, 246.9, 293.7, 349.2)]
    bar = beat * 4
    n = int(dur / bar) + 1
    for i in range(n):
        c = chords[i % 4]
        tt = t_axis(bar + 0.6)
        tone = sum(np.sin(2 * np.pi * f * tt) * 0.6 + 0.2 * np.sin(2 * np.pi * f * 2.003 * tt) for f in c)
        tone += 0.5 * np.sin(2 * np.pi * c[0] / 2 * tt)
        tone *= np.clip(tt / 0.4, 0, 1) * np.clip((bar + 0.6 - tt) / 0.6, 0, 1) * 0.05
        place(out, tone, i * bar)
        # sparse pluck melody
        for k in range(4):
            if rng.random() < 0.55:
                f = c[rng.integers(0, 4)] * 2
                d = 0.9
                pl = np.sin(2 * np.pi * f * t_axis(d)) * env(d, 0.003, 0.22) * 0.05
                place(out, pl, i * bar + k * beat + (beat / 2 if rng.random() < 0.3 else 0))
    k = 0
    while k * beat < dur:
        at = k * beat
        if k % 4 in (0, 2) or (k % 8 == 7):
            place(out, sweep(95, 45, 0.25, 0.3) * env(0.25, 0.002, 0.06) * 0.22, at)
        if k % 4 in (1, 3):
            place(out, band(noise(0.15), 1200, 6000) * env(0.15, 0.002, 0.05) * 0.06, at)
        place(out, band(noise(0.04), 7000, 12000) * env(0.04, 0.0005, 0.01) * 0.035, at + beat / 2)
        k += 1
    vinyl = band(noise(len(out) / SR), 800, 5000) * 0.004
    out += vinyl
    out = out[: int(SR * dur)]
    f = int(SR * 2)
    out[:f] *= np.linspace(0, 1, f)
    out[-f * 2 :] *= np.linspace(1, 0, f * 2)
    return out


if __name__ == '__main__':
    dur = float(sys.argv[1]) if len(sys.argv) > 1 else 410
    save('t2_tap', chalk_tap(), 0.7)
    for i in range(3):
        save(f't2_write{i}', chalk_write(0.45 + 0.15 * i, 8 + 2 * i), 0.6)
    save('t2_erase', erase(), 0.6)
    save('t2_pop', pop(), 0.6)
    save('t2_chime', chime(), 0.7)
    save('t2_bed', bed(dur), 0.7)
    print('ok')
