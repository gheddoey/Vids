"""AP9 chalkboard explainer: synthesized SFX track + lo-fi study bed.

Reads tools/scripts/ap9_events.json (made by tools/ap9_events.tsx) and src/ap9/timing.json,
writes public/ap9/sfx.wav and public/ap9/bed.wav (mono 44.1 kHz).
"""
import json
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(__file__))
from make_sfx import SR, band, env, sweep, t_axis  # noqa: E402

ROOT = os.path.join(os.path.dirname(__file__), '..')
rng = np.random.default_rng(11)


def nz(d):
    return rng.standard_normal(int(SR * d))


def add(buf, x, at, g=1.0):
    i = int(SR * at)
    if i < 0:
        x, i = x[-i:], 0
    j = min(len(buf), i + len(x))
    if j > i:
        buf[i:j] += x[: j - i] * g


# ---------------- chalk sounds ----------------
def chalk_stroke(d, lo=1800, hi=7000):
    """One chalk drag: grainy band noise with stick-slip flutter and soft ends."""
    d = max(d, 0.06)
    t = t_axis(d)
    x = band(nz(d), lo, hi)
    f = rng.uniform(28, 55)  # stick-slip grain
    grit = 0.55 + 0.45 * np.abs(np.sin(2 * np.pi * f * t + rng.uniform(0, 6)))
    edge = np.clip(t / 0.02, 0, 1) * np.clip((d - t) / 0.04, 0, 1)
    return x * grit * edge


def chalk_write(d):
    """Handwriting: a burst of short strokes with tiny gaps, like letters."""
    out = np.zeros(int(SR * (d + 0.2)))
    at = 0.0
    while at < d:
        s = rng.uniform(0.05, 0.16)
        add(out, chalk_stroke(s, rng.uniform(1600, 2400), rng.uniform(5500, 8000)), at, rng.uniform(0.5, 1.0))
        at += s + rng.uniform(0.015, 0.06)
    return out


def chalk_line():
    d = rng.uniform(0.35, 0.6)
    x = chalk_stroke(d, 1400, 6000)
    return x * np.linspace(0.7, 1.0, len(x))


def chalk_draw():
    out = np.zeros(int(SR * 0.8))
    at = 0
    for _ in range(rng.integers(2, 4)):
        s = rng.uniform(0.12, 0.25)
        add(out, chalk_stroke(s, 1500, 6500), at, rng.uniform(0.6, 1.0))
        at += s + rng.uniform(0.03, 0.08)
    return out


def tap():
    """Chalk tip hitting the board."""
    d = 0.05
    return band(nz(d), 1200, 6000) * env(d, 0.0005, 0.008)


def pop():
    d = 0.12
    s = sweep(rng.uniform(380, 460), rng.uniform(820, 980), d, 0.5) * env(d, 0.002, 0.035)
    tp = tap()
    s[: len(tp)] += tp * 0.5
    return s * 0.7


def bell(f, d=0.9, g=1.0):
    t = t_axis(d)
    x = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 2.01 * t) * np.exp(-t / 0.12)
    return x * env(d, 0.003, 0.28) * g


def check():
    out = np.zeros(int(SR * 1.0))
    add(out, chalk_stroke(0.07, 1800, 7000), 0)
    add(out, chalk_stroke(0.16, 1800, 7000), 0.09)
    add(out, bell(1318.5, 0.8, 0.22), 0.2)
    add(out, bell(1975.5, 0.7, 0.15), 0.2)
    return out


def cross():
    out = np.zeros(int(SR * 0.5))
    add(out, chalk_stroke(0.13, 1500, 6000), 0)
    add(out, chalk_stroke(0.13, 1500, 6000), 0.2)
    add(out, sweep(300, 180, 0.18, 1) * env(0.18, 0.002, 0.06) * 0.25, 0.2)
    return out


def count():
    out = np.zeros(int(SR * 1.0))
    for k in range(8):
        add(out, bell(1500 + k * 40, 0.06, 0.25) + band(nz(0.06), 3000, 9000) * env(0.06, 0.0005, 0.01) * 0.2, k * 0.09)
    return out


def erase():
    """Felt eraser sweeping: soft low-mid rub with back-and-forth swells."""
    d = 0.75
    t = t_axis(d)
    x = band(nz(d), 250, 2200)
    am = 0.35 + 0.65 * np.abs(np.sin(np.pi * t / 0.19))
    return x * am * np.clip(t / 0.05, 0, 1) * np.clip((d - t) / 0.15, 0, 1) * 0.8


def chapter():
    d = 0.9
    t = t_axis(d)
    w = band(nz(d), 300, 3500) * np.sin(np.pi * np.clip(t / 0.55, 0, 1)) ** 2 * 0.5
    w[int(SR * 0.55):] = 0
    out = np.zeros(int(SR * 1.6))
    add(out, w, 0)
    for f, at in ((783.99, 0.45), (1046.5, 0.53), (1318.5, 0.61)):
        add(out, bell(f, 0.9, 0.18), at)
    return out


GAIN = {'write': 0.22, 'line': 0.24, 'draw': 0.22, 'pop': 0.32, 'check': 0.45, 'cross': 0.32, 'count': 0.35, 'erase': 0.42, 'chapter': 0.6}


def sfx(events, dur):
    buf = np.zeros(int(SR * (dur + 2)))
    last = {}
    for e in events:
        k, t = e['k'], e['t']
        # don't machine-gun identical sounds
        if t - last.get(k, -9) < 0.12:
            continue
        last[k] = t
        if k == 'write':
            x = chalk_write(min(e.get('d', 0.6), 1.5))
        elif k == 'line':
            x = chalk_line()
        elif k == 'draw':
            x = chalk_draw()
        else:
            x = globals()[k]()
        add(buf, x, t, GAIN[k] * rng.uniform(0.85, 1.1))
    return buf


# ---------------- lo-fi study bed ----------------
def midi(n):
    return 440.0 * 2 ** ((n - 69) / 12)


def epiano(f, d, g):
    t = t_axis(d)
    x = np.sin(2 * np.pi * f * t + 0.6 * np.sin(2 * np.pi * f * 2 * t) * np.exp(-t / 0.4))
    x += 0.15 * np.sin(2 * np.pi * f * 3 * t) * np.exp(-t / 0.2)
    x *= 1 + 0.08 * np.sin(2 * np.pi * 4.5 * t)  # soft tremolo
    return x * env(d, 0.01, 1.1, 0.25) * g


def bed(dur, sec_starts):
    bpm = 78
    beat = 60 / bpm
    bar = beat * 4
    out = np.zeros(int(SR * (dur + 2)))
    # four gentle progressions (maj7 / min7 voicings), one per section in rotation
    progs = [
        [(48, [52, 55, 59, 62]), (45, [48, 52, 55, 59]), (41, [45, 48, 52, 55]), (43, [47, 50, 53, 57])],  # Cmaj9 Am7 Fmaj7 G7
        [(41, [45, 48, 52, 55]), (40, [43, 47, 50, 55]), (38, [41, 45, 48, 52]), (43, [47, 50, 53, 55])],  # Fmaj7 Em7 Dm7 G
        [(45, [48, 52, 55, 59]), (41, [45, 48, 52, 57]), (48, [52, 55, 59, 62]), (43, [47, 50, 55, 59])],  # Am7 F C G
        [(38, [41, 45, 48, 52]), (43, [47, 50, 53, 57]), (48, [52, 55, 59, 64]), (45, [48, 52, 55, 60])],  # Dm7 G7 Cmaj7 Am
    ]
    starts = sorted(sec_starts)

    def section(t):
        return sum(1 for s in starts if s <= t)

    nbars = int(dur / bar) + 1
    for b in range(nbars):
        t0 = b * bar
        sec = section(t0)
        prog = progs[sec % 4]
        root, chord = prog[b % 4]
        # chord stab on 1 and a lighter echo on the "and" of 3
        for n in chord:
            add(out, epiano(midi(n), bar * 0.95, 0.05), t0 + rng.uniform(0, 0.02))
            add(out, epiano(midi(n), bar * 0.45, 0.025), t0 + beat * 2.5 + rng.uniform(0, 0.02))
        # bass: root on 1, fifth on 3
        tb = t_axis(beat * 1.8)
        for n, at in ((root - 12, 0), (root - 5, beat * 2)):
            f = midi(n)
            add(out, np.sin(2 * np.pi * f * tb) * env(beat * 1.8, 0.01, 0.6, 0.1) * 0.16, t0 + at)
        # small melody notes every other bar (pentatonic over the chord)
        if b % 2 == 1:
            for k in range(3):
                n = chord[rng.integers(0, 4)] + 12
                add(out, epiano(midi(n), beat, 0.02), t0 + beat * (k + 1) + rng.uniform(-0.02, 0.02))
        # drums: soft kick, brushed snare, hats (swing)
        for k in range(4):
            at = t0 + k * beat
            if k in (0, 2) or (k == 3 and b % 2):
                d = 0.25
                add(out, sweep(95, 45, d, 0.4) * env(d, 0.002, 0.08) * 0.32, at + (beat * 0.5 if k == 3 else 0))
            if k in (1, 3):
                d = 0.2
                add(out, band(nz(d), 800, 5000) * env(d, 0.003, 0.06) * 0.12, at)
            for h in (0, 0.58):
                d = 0.05
                add(out, band(nz(d), 6000, 12000) * env(d, 0.0008, 0.015) * (0.05 if h else 0.035), at + h * beat)
    # vinyl crackle + soft room noise
    n = len(out)
    crackle = (rng.random(n) < 6 / SR) * rng.uniform(-1, 1, n)
    out += band(crackle, 1000, 8000) * 0.12
    out += band(rng.standard_normal(n), 200, 3000) * 0.004
    # breath at each new section: drums+music dip under the chapter whoosh, then return
    g = np.ones(n)
    for s in starts:
        a, b, c = int(SR * (s - 0.6)), int(SR * (s + 0.4)), int(SR * (s + 2.2))
        if a < 0 or c > n:
            continue
        g[a:b] = np.minimum(g[a:b], np.linspace(1, 0.35, b - a))
        g[b:c] = np.minimum(g[b:c], np.linspace(0.35, 1, c - b))
    out *= g
    # fade in / out
    fi, fo = int(SR * 2), int(SR * 4)
    out[:fi] *= np.linspace(0, 1, fi)
    end = int(SR * (dur + 0.5))
    out[end - fo:end] *= np.linspace(1, 0, fo)
    out[end:] = 0
    return out


def write(path, x, peak):
    import wave
    x = x / (np.max(np.abs(x)) or 1) * peak
    with wave.open(path, 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())


if __name__ == '__main__':
    ev = json.load(open(os.path.join(ROOT, 'tools/scripts/ap9_events.json')))
    dur = ev['duration']
    secs = sorted({e['t'] + 0.25 for e in ev['events'] if e['k'] == 'chapter'})
    write(os.path.join(ROOT, 'public/ap9/sfx.wav'), sfx(ev['events'], dur), 0.9)
    write(os.path.join(ROOT, 'public/ap9/bed.wav'), bed(dur, secs), 0.8)
    for n in ('sfx', 'bed'):  # compact mp3 for the repo
        w = os.path.join(ROOT, f'public/ap9/{n}.wav')
        os.system(f'ffmpeg -y -loglevel error -i {w} -c:a libmp3lame -b:a 128k {w[:-4]}.mp3 && rm {w}')
    print('ok', dur, len(ev['events']), 'events', len(secs), 'sections')
