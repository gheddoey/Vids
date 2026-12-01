"""Synthesize the sound effects for "The Last Slice" into public/sfx/*.wav.

Everything is generated from sine waves and filtered noise, so there are no
third-party samples or licences to worry about. Run: python3 tools/make_sfx.py
"""

import os
import wave

import numpy as np

SR = 44100
OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'sfx')
rng = np.random.default_rng(7)


def t_axis(dur):
    return np.arange(int(SR * dur)) / SR


def env(dur, attack=0.005, decay=None, release=None):
    """Attack then exponential decay (decay = time constant in seconds)."""
    t = t_axis(dur)
    a = np.clip(t / max(attack, 1e-4), 0, 1)
    d = np.exp(-t / decay) if decay else np.ones_like(t)
    e = a * d
    if release:
        r = np.clip((dur - t) / release, 0, 1)
        e *= r
    return e


def band(x, lo, hi):
    """FFT band-pass filter (lo/hi in Hz, soft edges)."""
    n = len(x)
    f = np.fft.rfftfreq(n, 1 / SR)
    X = np.fft.rfft(x)
    g = 1 / (1 + (lo / np.maximum(f, 1)) ** 4) if lo else 1
    g = g * (1 / (1 + (f / hi) ** 4) if hi else 1)
    return np.fft.irfft(X * g, n)


def noise(dur):
    return rng.standard_normal(int(SR * dur))


def sweep(f0, f1, dur, curve=1.0):
    t = t_axis(dur)
    f = f0 + (f1 - f0) * (t / dur) ** curve
    return np.sin(2 * np.pi * np.cumsum(f) / SR)


def norm(x, peak=0.9):
    m = np.max(np.abs(x)) or 1
    return x / m * peak


def save(name, x, peak=0.9):
    x = norm(x, peak)
    data = (x * 32767).astype(np.int16)
    with wave.open(os.path.join(OUT, name + '.wav'), 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(data.tobytes())


def pad(x, dur):
    out = np.zeros(int(SR * dur))
    out[: len(x)] = x[: len(out)]
    return out


def place(buf, x, at):
    i = int(SR * at)
    j = min(len(buf), i + len(x))
    buf[i:j] += x[: j - i]


# --- Park ambience: soft wind plus occasional birds (22 s) ---
def ambience():
    dur = 22.5
    wind = band(noise(dur), 80, 700)
    t = t_axis(dur)
    wind *= 0.6 + 0.4 * np.sin(2 * np.pi * t / 7.3) * np.sin(2 * np.pi * t / 3.1 + 1)
    out = norm(wind, 0.25)
    for at in [0.8, 1.05, 4.2, 6.9, 7.1, 11.5, 14.8, 15.0, 18.6, 20.9]:
        d = 0.09
        f0 = rng.uniform(2800, 3600)
        chirp = sweep(f0, f0 * rng.uniform(1.3, 1.6), d, 0.6) * env(d, 0.004, 0.04)
        place(out, chirp * 0.16, at)
    return out


# --- Short percussive hit for each close-up ---
def hit():
    d = 0.4
    body = sweep(140, 60, d, 0.4) * env(d, 0.002, 0.11)
    click = band(noise(0.02), 1500, 8000) * env(0.02, 0.0005, 0.004)
    return body + pad(click, d) * 0.6


# --- Everyone notices the slice: low "dun" with a rising swish ---
def notice():
    d = 1.2
    dun = (sweep(75, 52, d, 0.5) + 0.5 * sweep(150, 104, d, 0.5)) * env(d, 0.01, 0.35)
    sw = band(noise(0.35), 600, 4000) * np.linspace(0, 1, int(SR * 0.35)) ** 2
    out = np.zeros(int(SR * d))
    place(out, sw * 0.5, 0)
    place(out, dun, 0.08)
    return out


# --- Standoff tension: wavering high whistle over wind (3 s) ---
def tension():
    d = 3.2
    t = t_axis(d)
    vib = 1 + 0.006 * np.sin(2 * np.pi * 5.5 * t)
    f = 880 + 60 * (t / d)
    tone = np.sin(2 * np.pi * np.cumsum(f * vib) / SR) + 0.3 * np.sin(2 * np.pi * np.cumsum(1.5 * f * vib) / SR)
    tone *= np.clip(t / 1.2, 0, 1) * np.clip((d - t) / 0.4, 0, 1) * 0.35
    wind = band(noise(d), 200, 1200) * (0.5 + 0.5 * np.sin(2 * np.pi * t / 1.6)) * 0.4
    return tone + norm(wind, 0.3)


def click():
    d = 0.03
    return band(noise(d), 2500, 9000) * env(d, 0.0005, 0.005)


def swish():
    d = 0.3
    t = t_axis(d)
    x = band(noise(d), 900, 5000)
    return x * np.sin(np.pi * t / d) ** 2


def whoosh():
    d = 0.7
    t = t_axis(d)
    parts = [band(noise(d), lo, lo * 2.2) * np.exp(-((t - c) ** 2) / 0.012) for lo, c in [(250, 0.15), (500, 0.28), (1000, 0.4), (2000, 0.5)]]
    return sum(parts)


# --- The bonk: hollow wood knock + low thump ---
def bonk():
    d = 0.9
    knock = sum(a * np.sin(2 * np.pi * f * t_axis(d)) for f, a in [(520, 1), (1040, 0.55), (1630, 0.35), (2400, 0.2)])
    knock *= env(d, 0.001, 0.07)
    thump = sweep(160, 55, d, 0.3) * env(d, 0.001, 0.18)
    crack = band(noise(0.03), 1500, 7000) * env(0.03, 0.0003, 0.006)
    return knock * 0.9 + thump * 1.2 + pad(crack, d) * 0.7


# --- Dizzy cartoon ring after the bonk ---
def ring():
    d = 1.4
    t = t_axis(d)
    f = 1500 * (1 + 0.05 * np.sin(2 * np.pi * 9 * t))
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.4 * np.sin(2 * np.pi * np.cumsum(f * 2.01) / SR)
    return tone * env(d, 0.01, 0.45)


def thud():
    d = 0.35
    body = sweep(110, 45, d, 0.4) * env(d, 0.002, 0.08)
    dirt = band(noise(d), 60, 500) * env(d, 0.002, 0.05)
    return body + dirt * 0.8


def step():
    d = 0.12
    f = rng.uniform(0.9, 1.1)
    return band(noise(d), 80 * f, 900 * f) * env(d, 0.002, 0.025) + sweep(120, 70, d) * env(d, 0.001, 0.02) * 0.4


def rustle():
    d = 0.45
    t = t_axis(d)
    jitter = np.abs(band(noise(d), 0, 40))
    jitter /= jitter.max()
    return band(noise(d), 1200, 6000) * jitter * np.sin(np.pi * t / d)


# --- Bite crunch: crackle bursts with a little body ---
def crunch():
    d = 0.32
    out = np.zeros(int(SR * d))
    for at in np.sort(rng.uniform(0, 0.22, 26)):
        dd = 0.012
        place(out, band(noise(dd), 1800, 9000) * env(dd, 0.0003, 0.003) * rng.uniform(0.4, 1), at)
    body = band(noise(d), 150, 900) * env(d, 0.002, 0.06)
    return out + body * 0.5


def munch():
    d = 0.16
    return band(noise(d), 120, 900) * np.sin(np.pi * t_axis(d) / d) ** 2


def gulp():
    d = 0.22
    return sweep(320, 110, d, 0.6) * np.sin(np.pi * t_axis(d) / d) ** 1.5


# --- Sad trombone: four falling notes, the last one wobbling ---
def sadtrombone():
    notes = [(233.1, 0.42), (220.0, 0.42), (207.7, 0.42), (196.0, 1.3)]
    out = []
    for i, (f, d) in enumerate(notes):
        t = t_axis(d)
        vib = 1 + (0.025 * np.sin(2 * np.pi * 5 * t) if i == 3 else 0)
        bright = np.clip(t / 0.12, 0, 1)  # "wah": brighter after the attack
        phase = 2 * np.pi * np.cumsum(f * vib) / SR
        tone = sum((1 / n) * (bright if n > 2 else 1) * np.sin(n * phase) for n in range(1, 9))
        tone *= np.clip(t / 0.03, 0, 1) * np.clip((d - t) / 0.08, 0, 1)
        out.append(tone)
    return np.concatenate(out)


# --- Bar: low room tone, a fan hum, and desert wind leaking through the door ---
def bar_ambience():
    dur = 22.5
    t = t_axis(dur)
    room = band(noise(dur), 40, 300) * 0.5
    hum = 0.08 * np.sin(2 * np.pi * 60 * t) * (1 + 0.3 * np.sin(2 * np.pi * 0.5 * t))
    wind = band(noise(dur), 300, 1500) * (0.4 + 0.3 * np.sin(2 * np.pi * t / 6.1))
    return norm(room, 0.3) + hum + norm(wind, 0.12)


def coins():
    """Three coins dropped and slid on stone."""
    d = 0.7
    out = np.zeros(int(SR * d))
    for i, at in enumerate([0.0, 0.07, 0.13]):
        x = sum(a * np.sin(2 * np.pi * f * t_axis(0.35)) for f, a in [(2900 + i * 230, 1), (4700 + i * 310, 0.6), (6900, 0.3)])
        place(out, x * env(0.35, 0.001, 0.08), at)
    slide = band(noise(0.3), 1500, 6000) * np.linspace(1, 0, int(SR * 0.3)) * 0.25
    place(out, slide, 0.2)
    return out


def pour():
    d = 0.45
    t = t_axis(d)
    x = band(noise(d), 300, 2500) * (0.6 + 0.4 * np.sin(2 * np.pi * 23 * t))
    rising = sweep(500, 900, d) * 0.15
    return (x + rising) * np.clip(t / 0.03, 0, 1) * np.clip((d - t) / 0.08, 0, 1)


def ice():
    d = 0.4
    out = np.zeros(int(SR * d))
    for at in [0.0, 0.06, 0.15]:
        f = rng.uniform(3000, 4500)
        place(out, (np.sin(2 * np.pi * f * t_axis(0.12)) + 0.5 * np.sin(2 * np.pi * f * 1.7 * t_axis(0.12))) * env(0.12, 0.0005, 0.025), at)
    return out


def glass():
    d = 0.3
    x = sum(a * np.sin(2 * np.pi * f * t_axis(d)) for f, a in [(1900, 1), (3300, 0.5), (5200, 0.25)])
    return x * env(d, 0.0005, 0.06)


# ======================= LeBron short =======================
def crowd():
    """Arena crowd swelling into a roar, with scattered claps."""
    d = 4.0
    t = t_axis(d)
    roar = band(noise(d), 250, 2500) * (0.25 + 0.75 * np.clip(t / 0.6, 0, 1)) * np.clip((d - t) / 1.5, 0, 1)
    out = norm(roar, 0.6)
    for at in rng.uniform(0.2, 3.2, 70):
        place(out, band(noise(0.03), 900, 5000) * env(0.03, 0.001, 0.008) * rng.uniform(0.1, 0.35), at)
    return out


def buzzer():
    d = 0.9
    t = t_axis(d)
    sq = np.sign(np.sin(2 * np.pi * 196 * t)) * 0.5 + np.sign(np.sin(2 * np.pi * 247 * t)) * 0.3
    return band(sq, 100, 3000) * np.clip(t / 0.01, 0, 1) * np.clip((d - t) / 0.05, 0, 1)


def netswish():
    d = 0.35
    return band(noise(d), 2500, 9000) * env(d, 0.01, 0.09) + band(noise(d), 600, 2000) * env(d, 0.005, 0.05) * 0.4


def bounce():
    d = 0.18
    return sweep(150, 80, d, 0.4) * env(d, 0.001, 0.035) + band(noise(d), 800, 3000) * env(d, 0.0005, 0.006) * 0.5


def shutter():
    d = 0.25
    out = np.zeros(int(SR * d))
    for at in (0.0, 0.05):
        place(out, band(noise(0.02), 1500, 8000) * env(0.02, 0.0005, 0.005), at)
    place(out, sweep(3000, 2200, 0.15) * env(0.15, 0.002, 0.03) * 0.2, 0.02)
    return out


def riser():
    d = 2.0
    t = t_axis(d)
    tone = sweep(120, 900, d, 2.0) * 0.4
    hiss = band(noise(d), 1500, 8000) * (t / d) ** 2
    return (tone + hiss) * np.clip((t / d) ** 1.5, 0, 1)


def boom():
    d = 2.2
    sub = sweep(70, 32, d, 0.3) * env(d, 0.002, 0.6)
    hit = band(noise(0.15), 60, 600) * env(0.15, 0.001, 0.05)
    tail = band(noise(d), 100, 900) * env(d, 0.01, 0.5) * 0.25
    return sub * 1.3 + pad(hit, d) + tail


def alarm():
    d = 0.9
    out = np.zeros(int(SR * d))
    for at in (0.0, 0.2, 0.45, 0.65):
        place(out, np.sign(np.sin(2 * np.pi * 2100 * t_axis(0.12))) * env(0.12, 0.001, 0.08) * 0.4, at)
    return out


def bed():
    """Quiet, steady beat that builds: kick, off-beat hat, soft minor pad. 41 s at 92 bpm."""
    dur, bpm = 42.0, 92
    beat = 60 / bpm
    out = np.zeros(int(SR * dur))
    t = t_axis(dur)
    # Pad: Am - F - C - G, one chord per 2 bars
    chords = [(220.0, 261.6, 329.6), (174.6, 220.0, 261.6), (196.0, 261.6, 329.6), (196.0, 246.9, 293.7)]
    bar = beat * 4
    for i in range(int(dur / (bar * 2)) + 1):
        c = chords[i % 4]
        s0 = i * bar * 2
        n = int(SR * bar * 2)
        tt = t_axis(bar * 2)
        tone = sum(np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(2 * np.pi * f * 2 * tt) for f in c)
        tone *= np.clip(tt / 0.4, 0, 1) * np.clip((bar * 2 - tt) / 0.4, 0, 1) * 0.08
        place(out, tone, s0)
    # Drums come in after the hook and get busier toward the reveal
    k = 0
    while k * beat < dur:
        at = k * beat
        if at > 3.6:
            place(out, (sweep(110, 45, 0.3, 0.3) * env(0.3, 0.001, 0.07)) * 0.55, at)
            if at > 10.8:
                place(out, band(noise(0.05), 6000, 12000) * env(0.05, 0.0005, 0.012) * 0.25, at + beat / 2)
            if at > 23.5 and k % 2 == 1:
                place(out, band(noise(0.12), 900, 5000) * env(0.12, 0.001, 0.04) * 0.35, at)
        k += 1
    # Duck everything right before the name drop, then let it land
    fade = np.ones_like(out)
    a, b = int(SR * 37.0), int(SR * 37.4)
    fade[a:b] = np.linspace(1, 0.1, b - a)
    fade[b:] = 0.1
    c = int(SR * 38.25)
    fade[c:] = 1.0
    return out * fade


# ======================= Messi short =======================
def whistle():
    d = 0.6
    t = t_axis(d)
    f = 2800 * (1 + 0.04 * np.sign(np.sin(2 * np.pi * 28 * t)))
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) + band(noise(d), 2400, 3600) * 0.3
    return tone * np.clip(t / 0.02, 0, 1) * np.clip((d - t) / 0.06, 0, 1)


def clang():
    d = 1.4
    x = sum(a * np.sin(2 * np.pi * f * t_axis(d)) * env(d, 0.001, dk) for f, a, dk in [(220, 1, 0.5), (563, 0.7, 0.35), (1180, 0.5, 0.2), (2310, 0.3, 0.12)])
    return x + pad(band(noise(0.04), 1500, 8000) * env(0.04, 0.0005, 0.01), d) * 0.8


def crickets():
    d = 4.0
    out = np.zeros(int(SR * d))
    for at in np.arange(0, d - 0.2, 0.42):
        for k in range(3):
            place(out, np.sin(2 * np.pi * 4600 * t_axis(0.025)) * env(0.025, 0.002, 0.008) * 0.5, at + k * 0.045)
    return out + band(noise(d), 100, 500) * 0.05


def engine():
    d = 2.2
    t = t_axis(d)
    hum = band(noise(d), 80, 900) * (0.6 + 0.4 * np.sin(np.pi * t / d))
    return hum + 0.2 * np.sin(2 * np.pi * 110 * t) * np.sin(np.pi * t / d)


def kick():
    d = 0.2
    return sweep(180, 70, d, 0.4) * env(d, 0.001, 0.03) + band(noise(d), 500, 2500) * env(d, 0.0005, 0.01) * 0.6


def rain():
    d = 3.0
    out = band(noise(d), 1500, 9000) * 0.25
    for at in rng.uniform(0, d - 0.05, 160):
        place(out, band(noise(0.01), 2000, 8000) * env(0.01, 0.0003, 0.003) * rng.uniform(0.1, 0.4), at)
    t = t_axis(d)
    return out * np.clip(t / 0.3, 0, 1) * np.clip((d - t) / 0.4, 0, 1)


def firework():
    d = 2.0
    out = boom()[: int(SR * d)] * 0.5
    for at in rng.uniform(0.15, 1.5, 50):
        place(out, band(noise(0.015), 2000, 9000) * env(0.015, 0.0003, 0.004) * rng.uniform(0.1, 0.4), at)
    return out


def ding():
    d = 0.9
    return sum(a * np.sin(2 * np.pi * f * t_axis(d)) for f, a in [(1568, 1), (3136, 0.3), (4704, 0.12)]) * env(d, 0.002, 0.3)


def tick():
    d = 0.06
    return band(noise(d), 2000, 7000) * env(d, 0.0005, 0.006)


def scribble():
    d = 0.6
    t = t_axis(d)
    return band(noise(d), 1500, 6000) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 7 * t))) * np.sin(np.pi * t / d) * 0.6


def bed_messi():
    """Emotional bed: minor pad; drums from the move to Spain; a dip for the heartbreak;
    a full lift at the World Cup; silence before the name; resolve after."""
    dur, bpm = 61.0, 88
    beat = 60 / bpm
    out = np.zeros(int(SR * dur))
    chords = [(220.0, 261.6, 329.6), (174.6, 220.0, 261.6), (261.6, 329.6, 392.0), (196.0, 246.9, 293.7)]
    bar = beat * 4
    for i in range(int(dur / (bar * 2)) + 1):
        c = chords[i % 4]
        tt = t_axis(bar * 2)
        tone = sum(np.sin(2 * np.pi * f * tt) + 0.25 * np.sin(2 * np.pi * f * 2 * tt) + 0.12 * np.sin(2 * np.pi * f / 2 * tt) for f in c)
        tone *= np.clip(tt / 0.5, 0, 1) * np.clip((bar * 2 - tt) / 0.5, 0, 1) * 0.07
        place(out, tone, i * bar * 2)
    k = 0
    while k * beat < dur:
        at = k * beat
        in_drums = (22.55 <= at < 36.54) or (45.74 <= at < 51.90)
        if in_drums:
            place(out, (sweep(110, 45, 0.3, 0.3) * env(0.3, 0.001, 0.07)) * 0.55, at)
            place(out, band(noise(0.05), 6000, 12000) * env(0.05, 0.0005, 0.012) * 0.22, at + beat / 2)
            if k % 2 == 1:
                place(out, band(noise(0.12), 900, 5000) * env(0.12, 0.001, 0.04) * 0.3, at)
            if at >= 45.74:
                place(out, band(noise(0.05), 6000, 12000) * env(0.05, 0.0005, 0.01) * 0.15, at + beat / 4)
        k += 1
    g = np.ones_like(out)
    seg = lambda a, b, v0, v1: g.__setitem__(slice(int(SR * a), int(SR * b)), np.linspace(v0, v1, int(SR * b) - int(SR * a)))
    seg(36.34, 37.14, 1.0, 0.55)  # heartbreak: thinner
    g[int(SR * 37.14) : int(SR * 45.54)] = 0.55
    seg(45.54, 45.94, 0.55, 1.25)  # the lift
    g[int(SR * 45.94) : int(SR * 51.80)] = 1.25
    seg(51.80, 52.15, 1.25, 0.0)  # silence before the name
    g[int(SR * 52.15) : int(SR * 54.40)] = 0.0
    g[int(SR * 54.40) :] = 0.9
    tail = int(SR * 57.39)
    g[tail:] *= np.linspace(1, 0, len(g) - tail)
    return out * g


# ---------- Retro test short (PS1 look) ----------

def square(f, dur, duty=0.5):
    ph = (np.cumsum(np.full(int(SR * dur), f)) / SR) % 1
    return np.where(ph < duty, 1.0, -1.0)


def blip():
    d = 0.14
    t = t_axis(d)
    f = np.where(t < 0.05, 988, 1319)
    return np.where((np.cumsum(f) / SR) % 1 < 0.5, 1.0, -1.0) * env(d, 0.001, 0.08) * 0.5


def glitch():
    d = 0.35
    x = noise(d)
    x = np.repeat(x[::40], 40)[: int(SR * d)]  # sample-and-hold "bit crush"
    x = x * square(60, d, 0.3) * 0.6 + square(180, d, 0.25) * 0.25 * (t_axis(d) % 0.07 < 0.035)
    return x * env(d, 0.001, 0.15)


def laser():
    d = 0.5
    return (square(1, d) * 0 + np.sign(sweep(2400, 300, d, 0.6))) * env(d, 0.002, 0.25) * 0.4 + band(noise(d), 3000, 9000) * env(d, 0.001, 0.05) * 0.3


def shrink():
    d = 0.45
    return np.sign(sweep(900, 120, d, 0.7)) * env(d, 0.002, 0.25) * 0.35


def bed_ps1():
    """Chiptune bed timed to src/ps1/timing.json: arpeggio intro, drums from rule one,
    thinner for the slice, a lift through the pose run, a little resolve at the end."""
    import json
    tm = json.load(open(os.path.join(os.path.dirname(__file__), '..', 'src', 'ps1', 'timing.json')))
    L = [l['s'] for l in tm['lines']]
    dur = tm['duration'] + 1.0
    bpm = 132
    step = 60 / bpm / 4
    out = np.zeros(int(SR * dur))
    prog = [(220.0, 261.6, 329.6), (174.6, 220.0, 261.6), (196.0, 246.9, 293.7), (164.8, 207.7, 246.9)]
    n = int(dur / step)
    for i in range(n):
        at = i * step
        if at > L[10] + 0.9:
            break
        bar = int(i // 16)
        c = prog[bar % 4]
        note = c[[0, 1, 2, 1][i % 4]] * (2 if (i // 4) % 2 else 1)
        thin = L[5] <= at < L[6]
        place(out, square(note, step * 0.9, 0.25) * env(step * 0.9, 0.001, 0.06) * (0.05 if thin else 0.08), at)
        if i % 8 == 0:
            place(out, square(c[0] / 2, step * 6, 0.5) * env(step * 6, 0.002, 0.3) * 0.09, at)
        drums = L[1] - 0.05 <= at < L[10] - 0.1 and not thin
        if drums:
            if i % 8 == 0:
                place(out, sweep(150, 45, 0.18, 0.4) * env(0.18, 0.001, 0.05) * 0.5, at)
            if i % 8 == 4:
                place(out, band(noise(0.1), 1200, 6000) * env(0.1, 0.001, 0.03) * 0.3, at)
            if i % 2 == 0:
                place(out, band(noise(0.03), 7000, 12000) * env(0.03, 0.0005, 0.008) * 0.12, at)
    # Resolve jingle on the last line.
    for k, f in enumerate([523.3, 659.3, 784.0, 1046.5]):
        place(out, square(f, 0.25, 0.25) * env(0.25, 0.001, 0.12) * 0.12, L[10] + 0.95 + k * 0.09)
    tail = int(SR * (dur - 0.6))
    out[tail:] *= np.linspace(1, 0, len(out) - tail)
    return out


# ---------- LeBron remake ----------

def beep():
    d = 0.12
    return np.sin(2 * np.pi * 1760 * t_axis(d)) * env(d, 0.002, 0.08, 0.02) * 0.5


def hum():
    d = 2.0
    t = t_axis(d)
    x = sum(np.sin(2 * np.pi * f * t) * a for f, a in [(60, 1), (120, 0.5), (180, 0.25)]) + band(noise(d), 100, 400) * 0.3
    return x * np.clip(t / 0.3, 0, 1) * np.clip((d - t) / 0.4, 0, 1) * 0.4


def buzz():
    d = 1.4
    t = t_axis(d)
    x = np.sign(np.sin(2 * np.pi * 120 * t)) * 0.2 + band(noise(d), 2000, 6000) * 0.15
    gate = np.where((t % 0.23) < 0.16, 1.0, 0.15)
    return x * gate * np.clip((d - t) / 0.3, 0, 1)


def brakes():
    d = 1.0
    x = band(noise(d), 2500, 7000) * env(d, 0.05, 0.4) * 0.6 + sweep(1900, 1500, d, 1) * env(d, 0.05, 0.3) * 0.15
    return x + band(noise(d), 80, 400) * env(d, 0.3, 0.3) * 0.5


def bell():
    d = 1.6
    t = t_axis(d)
    ring = np.sign(np.sin(2 * np.pi * 22 * t)) * 0.5 + 0.5
    tone = sum(np.sin(2 * np.pi * f * t) * a for f, a in [(1320, 1), (2650, 0.5), (3960, 0.25)])
    return tone * ring * env(d, 0.002, 1.0, 0.3) * 0.5


def wind():
    d = 2.0
    t = t_axis(d)
    return band(noise(d), 300, 1400) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.7 * t)) * np.clip(t / 0.4, 0, 1) * np.clip((d - t) / 0.6, 0, 1) * 0.5


def bed_lebron2():
    """Lo-fi bed timed to src/lebron/timing.json: soft minor pad + square-wave arp (retro), drums from
    the coach, a lift at the cover, thin for 3-1, full lift on "He won", silence before "LeBron",
    boom on the name, resolve. Room reverb via pedalboard."""
    import json
    tm = json.load(open(os.path.join(os.path.dirname(__file__), '..', 'src', 'lebron', 'timing.json')))
    L = [l['s'] for l in tm['lines']]
    name_t = tm['lines'][16]['words'][3]['s']
    dur = tm['duration'] + 1.0
    bpm = 90
    beat = 60 / bpm
    step = beat / 4
    out = np.zeros(int(SR * dur))
    chords = [(220.0, 261.6, 329.6), (174.6, 220.0, 261.6), (196.0, 246.9, 293.7), (164.8, 207.7, 246.9)]
    bar = beat * 4
    for i in range(int(dur / bar) + 1):
        c = chords[i % 4]
        tt = t_axis(bar)
        tone = sum(np.sin(2 * np.pi * f * tt) + 0.2 * np.sin(2 * np.pi * f * 2 * tt) for f in c)
        tone *= np.clip(tt / 0.3, 0, 1) * np.clip((bar - tt) / 0.3, 0, 1) * 0.06
        place(out, tone, i * bar)
    n = int(dur / step)
    for i in range(n):
        at = i * step
        c = chords[int(at / bar) % 4]
        arp = L[5] - 0.1 <= at
        if arp:
            note = c[[0, 1, 2, 1][i % 4]] * 2
            ph = (np.cumsum(np.full(int(SR * step * 0.85), note)) / SR) % 1
            sq = np.where(ph < 0.25, 1.0, -1.0) * env(step * 0.85, 0.001, 0.05)
            place(out, sq * 0.035, at)
        drums = (L[5] - 0.05 <= at < L[11]) or (L[12] - 0.05 <= at < name_t - 0.9)
        full = L[12] - 0.05 <= at < name_t - 0.9 or L[7] - 0.05 <= at < L[11]
        if drums and i % 4 == 0:
            if (i // 4) % 4 in (0, 2):
                place(out, sweep(120, 45, 0.3, 0.3) * env(0.3, 0.001, 0.07) * 0.55, at)
            else:
                place(out, band(noise(0.14), 900, 5000) * env(0.14, 0.001, 0.05) * 0.3, at)
        if drums and full and i % 2 == 1:
            place(out, band(noise(0.04), 7000, 12000) * env(0.04, 0.0005, 0.01) * 0.15, at)
        if L[11] <= at < L[12] - 0.05 and i % 8 == 0:  # heartbeat for 3-1
            place(out, sweep(70, 40, 0.2, 0.5) * env(0.2, 0.001, 0.06) * 0.5, at)
            place(out, sweep(70, 40, 0.2, 0.5) * env(0.2, 0.001, 0.06) * 0.35, at + 0.22)
    g = np.ones_like(out)
    a, b = int(SR * (name_t - 0.75)), int(SR * (name_t - 0.35))
    g[a:b] = np.linspace(1, 0, b - a)
    g[b : int(SR * name_t)] = 0
    g[int(SR * name_t) :] = 1.0
    out = out * g
    tail = int(SR * (dur - 0.8))
    out[tail:] *= np.linspace(1, 0, len(out) - tail)
    try:
        from pedalboard import Pedalboard, Reverb, Compressor, HighpassFilter
        out = Pedalboard([HighpassFilter(40), Reverb(room_size=0.45, wet_level=0.18, dry_level=0.9), Compressor(threshold_db=-16, ratio=2.5)])(out.astype(np.float32)[None, :], SR)[0]
    except ImportError:
        pass
    return out


# ---------- Escobar ----------

def pluck(f, dur, bright=0.5, seed=1):
    """Karplus-Strong plucked string (nylon guitar)."""
    n = int(SR * dur)
    p = max(2, int(SR / f))
    r = np.random.default_rng(seed)
    buf = r.uniform(-1, 1, p)
    out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]
        buf[i % p] = (buf[i % p] + buf[(i + 1) % p]) * 0.5 * (0.994 + 0.005 * bright)
    return out * env(dur, 0.002, dur * 0.5)


def river():
    d = 4.0
    t = t_axis(d)
    w = band(noise(d), 200, 1800) * (0.5 + 0.2 * np.sin(2 * np.pi * 0.3 * t))
    for k, at in enumerate([0.6, 1.9, 2.7, 3.4]):
        place(w, sweep(2600 + k * 300, 3400 + k * 200, 0.12, 1) * env(0.12, 0.005, 0.05) * 0.35, at)
    return w * np.clip(t / 0.4, 0, 1) * np.clip((d - t) / 0.8, 0, 1)


def grunt():
    d = 0.7
    t = t_axis(d)
    x = np.sin(2 * np.pi * np.cumsum(70 + 25 * np.sin(2 * np.pi * 9 * t)) / SR) + band(noise(d), 80, 500) * 0.8
    return x * env(d, 0.04, 0.25) * 0.8


def creak():
    d = 0.9
    t = t_axis(d)
    x = np.sign(np.sin(2 * np.pi * np.cumsum(300 + 120 * np.sin(2 * np.pi * 2 * t)) / SR)) * (np.sin(2 * np.pi * 40 * t) > 0.2)
    return band(x, 400, 3000) * env(d, 0.05, 0.4) * 0.4


def rooster():
    d = 1.3
    out = np.zeros(int(SR * d))
    for k, (f0, f1, at, ln) in enumerate([(600, 900, 0, 0.18), (900, 1100, 0.2, 0.18), (1100, 700, 0.42, 0.6)]):
        place(out, np.sign(sweep(f0, f1, ln)) * env(ln, 0.01, ln * 0.6) * 0.3, at)
    return band(out, 400, 4000)


def slam():
    d = 0.8
    return (sweep(120, 40, d, 0.3) * env(d, 0.001, 0.15) + band(noise(d), 300, 3000) * env(d, 0.001, 0.05) * 0.8 + np.sign(np.sin(2 * np.pi * 180 * t_axis(d))) * env(d, 0.001, 0.2) * 0.2)


def prop():
    d = 2.4
    t = t_axis(d)
    rate = 18 + 30 * np.clip(t / 1.8, 0, 1)
    x = (np.sin(2 * np.pi * np.cumsum(rate) / SR) > 0.6) * band(noise(d), 80, 900) * 1.2 + np.sin(2 * np.pi * np.cumsum(rate * 4) / SR) * 0.3
    return x * np.clip(t / 0.3, 0, 1) * np.clip((d - t) / 0.6, 0, 1)


def flip():
    d = 0.18
    return band(noise(d), 1500, 7000) * env(d, 0.01, 0.05) * 0.6


def whirr():
    d = 2.0
    t = t_axis(d)
    x = band(noise(d), 1200, 5000) * (0.6 + 0.4 * (np.sin(2 * np.pi * 28 * t) > 0)) + np.sin(2 * np.pi * 220 * t) * 0.1
    return x * np.clip(t / 0.2, 0, 1) * np.clip((d - t) / 0.4, 0, 1) * 0.5


def pop():
    d = 0.2
    return sweep(300, 900, d, 0.5) * env(d, 0.002, 0.06) * 0.6


def gavel():
    d = 0.5
    x = np.zeros(int(SR * d))
    for at in (0, 0.18):
        place(x, (band(noise(0.15), 400, 3000) + sweep(500, 200, 0.15)) * env(0.15, 0.0005, 0.03), at)
    return x


def siren():
    d = 3.0
    t = t_axis(d)
    f = 700 + 250 * (np.sin(2 * np.pi * 0.8 * t) > 0)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.3 * np.clip(t / 0.5, 0, 1) * np.clip((d - t) / 0.8, 0, 1)


def heli():
    d = 3.0
    t = t_axis(d)
    return band(noise(d), 60, 600) * (0.3 + 0.7 * (np.sin(2 * np.pi * 11 * t) > 0.3)) * np.clip(t / 0.6, 0, 1) * np.clip((d - t) / 0.8, 0, 1)


def blow():
    d = 0.9
    return band(noise(d), 300, 2500) * env(d, 0.05, 0.25) * 0.6


def bed_escobar():
    """Latin guitar bed timed to src/escobar/timing.json: sparse nylon arpeggios (Am-Dm-E), a
    shaker + low drum from 'Cocaine', fuller through the money, thinned to a heartbeat for
    'built on blood', silence before the name, boom, one last low note under the hippos."""
    import json
    tm = json.load(open(os.path.join(os.path.dirname(__file__), '..', 'src', 'escobar', 'timing.json')))
    L = [l['s'] for l in tm['lines']]
    name_t = tm['lines'][20]['words'][3]['s']
    dur = tm['duration'] + 1.2
    bpm = 96
    beat = 60 / bpm
    out = np.zeros(int(SR * dur))
    prog = [(110.0, 220.0, 261.6, 329.6), (146.8, 220.0, 293.7, 349.2), (82.4, 207.7, 246.9, 329.6), (110.0, 220.0, 261.6, 329.6)]
    pat = [0, 2, 1, 3, 2, 1]
    step = beat / 2
    i = 0
    while i * step < dur - 1:
        at = i * step
        if name_t - 0.8 <= at < name_t + 0.1:
            i += 1
            continue
        thin = L[13] - 0.05 <= at < L[17]
        bar = int(at / (beat * 4)) % 4
        if not thin or i % 4 == 0:
            note = prog[bar][pat[i % len(pat)]]
            place(out, pluck(note, 1.4, seed=i) * (0.18 if not thin else 0.1), at)
        drums = L[5] - 0.05 <= at < L[13] or L[17] <= at < name_t - 0.8
        if drums:
            if i % 4 == 0:
                place(out, sweep(110, 45, 0.25, 0.3) * env(0.25, 0.001, 0.07) * 0.5, at)
            place(out, band(noise(0.06), 5000, 11000) * env(0.06, 0.003, 0.02) * (0.12 if i % 2 else 0.07), at)
            if L[8] <= at < L[12] and i % 4 == 2:
                place(out, band(noise(0.1), 200, 900) * env(0.1, 0.001, 0.04) * 0.35, at)
        if thin and i % 4 == 0:
            place(out, sweep(70, 40, 0.2, 0.5) * env(0.2, 0.001, 0.06) * 0.45, at)
        i += 1
    # last low note under "The hippos didn't."
    place(out, pluck(55.0, 2.5, seed=99) * 0.4, L[22])
    tail = int(SR * (dur - 1.0))
    out[tail:] *= np.linspace(1, 0, len(out) - tail)
    try:
        from pedalboard import Pedalboard, Reverb, Compressor, HighpassFilter
        out = Pedalboard([HighpassFilter(40), Reverb(room_size=0.55, wet_level=0.22, dry_level=0.85), Compressor(threshold_db=-16, ratio=2.5)])(out.astype(np.float32)[None, :], SR)[0]
    except ImportError:
        pass
    return out


# ---------- D.B. Cooper ----------

def _lp(x, hi):
    return band(x, 0, hi)


def storm():
    """Wind roar + rain hiss at altitude (6 s, loopable feel)."""
    d = 6.0
    t = t_axis(d)
    roar = band(noise(d), 60, 700) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.23 * t) * np.sin(2 * np.pi * 0.07 * t + 1))
    hiss = band(noise(d), 3000, 12000) * 0.35
    return (roar + hiss) * np.clip(t / 0.3, 0, 1) * np.clip((d - t) / 0.8, 0, 1)


def jet():
    d = 5.0
    t = t_axis(d)
    whine = sum(np.sin(2 * np.pi * f * t + k) * a for k, (f, a) in enumerate([(820, 0.12), (1640, 0.05), (410, 0.08)]))
    rumble = band(noise(d), 40, 300) * 0.9
    return (rumble + whine) * np.clip(t / 0.3, 0, 1) * np.clip((d - t) / 1.0, 0, 1)


def thunder():
    d = 3.5
    t = t_axis(d)
    crack = band(noise(d), 800, 6000) * env(d, 0.002, 0.08)
    roll = band(noise(d), 30, 260) * env(d, 0.05, 1.2) * (1 + 0.5 * np.sin(2 * np.pi * 3 * t))
    return crack * 0.6 + roll * 1.4


def gust():
    d = 1.6
    t = t_axis(d)
    return band(noise(d), 200, 2500) * np.sin(np.pi * t / d) ** 2 * (1 + 0.3 * np.sin(2 * np.pi * 7 * t))


def chime():
    """Airport PA ding-dong."""
    d = 1.6
    out = np.zeros(int(SR * d))
    for f, at in ((659.3, 0), (523.3, 0.45)):
        x = sum(np.sin(2 * np.pi * f * m * t_axis(1.1)) * a for m, a in ((1, 1), (2, 0.3), (3, 0.1)))
        place(out, x * env(1.1, 0.005, 0.4) * 0.5, at)
    return out


def stamp():
    d = 0.3
    return band(noise(d), 100, 1500) * env(d, 0.001, 0.03) + sweep(160, 60, d, 0.4) * env(d, 0.001, 0.04) * 0.6


def cabin():
    """Jet cabin hum (4 s)."""
    d = 4.0
    t = t_axis(d)
    return (band(noise(d), 80, 500) + np.sin(2 * np.pi * 115 * t) * 0.15) * np.clip(t / 0.4, 0, 1) * np.clip((d - t) / 0.6, 0, 1)


def paper():
    d = 0.45
    return band(noise(d), 1500, 7000) * env(d, 0.02, 0.12) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 30 * t_axis(d))))


def sting():
    """Low brass-ish stab + cymbal swell for 'I have a bomb'."""
    d = 2.2
    t = t_axis(d)
    stab = sum(np.sign(np.sin(2 * np.pi * f * t)) * 0.2 for f in (73.4, 77.8, 110.0))
    stab = _lp(stab, 900) * env(d, 0.005, 0.6)
    cym = band(noise(d), 5000, 14000) * env(d, 0.3, 0.6) * 0.25
    return stab + cym


def twang():
    d = 0.6
    return np.sin(2 * np.pi * np.cumsum(220 + 400 * np.exp(-t_axis(d) * 20)) / SR) * env(d, 0.001, 0.15) * 0.6


def radio():
    """Cockpit radio chatter: band-limited babble with squelch clicks."""
    d = 3.0
    t = t_axis(d)
    out = np.zeros(int(SR * d))
    for k, (at, ln) in enumerate(((0.1, 0.7), (1.1, 0.5), (1.9, 0.9))):
        tt = t_axis(ln)
        v = np.sin(2 * np.pi * np.cumsum(140 + 60 * np.sin(2 * np.pi * 5 * tt) + 40 * np.sin(2 * np.pi * 11 * tt + k)) / SR)
        v = np.sign(v) * 0.4 + band(noise(ln), 400, 2800) * 0.5
        place(out, v * env(ln, 0.01, None, 0.05), at)
        place(out, band(noise(0.03), 2000, 8000) * 0.6, at + ln)
    return band(out, 300, 3000)


def spool():
    d = 3.0
    t = t_axis(d)
    f = 200 + 900 * (t / d) ** 0.7
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.3 + band(noise(d), 60, 400) * (t / d)) * np.clip((d - t) / 0.5, 0, 1)


def hydraulic():
    d = 2.2
    t = t_axis(d)
    whine = np.sin(2 * np.pi * np.cumsum(300 + 80 * t) / SR) * 0.3
    clunk = np.zeros_like(t)
    place(clunk, sweep(120, 40, 0.3, 0.3) * env(0.3, 0.001, 0.08), d - 0.4)
    return whine * np.clip(t / 0.1, 0, 1) * np.clip((d - 0.4 - t) / 0.1, 0, 1) + clunk


def plunk():
    d = 0.5
    return sweep(500, 260, d, 0.5) * env(d, 0.002, 0.08)


def type():  # noqa: A001
    d = 0.08
    return band(noise(d), 1500, 6000) * env(d, 0.001, 0.01) + sweep(900, 300, d) * env(d, 0.001, 0.008) * 0.4


def birds():
    d = 3.0
    out = np.zeros(int(SR * d))
    for k, at in enumerate((0.2, 0.5, 1.3, 1.6, 2.3)):
        place(out, sweep(3200 + k * 200, 4200, 0.1, 1) * env(0.1, 0.005, 0.04) * 0.3, at)
    return out


def gulls():
    d = 2.5
    out = np.zeros(int(SR * d))
    for at in (0.1, 0.5, 1.4):
        place(out, band(np.sign(sweep(1400, 900, 0.35, 0.6)), 600, 3500) * env(0.35, 0.02, 0.2) * 0.35, at)
    return out


def piano():
    """One soft piano note (A3 + octave) with a long tail."""
    d = 3.5
    t = t_axis(d)
    x = sum(np.sin(2 * np.pi * 220 * m * t) * a * np.exp(-t * (0.8 + m * 0.6)) for m, a in ((1, 1), (2, 0.4), (3, 0.2), (4, 0.08)))
    return x * np.clip(t / 0.004, 0, 1)


def match():
    d = 1.2
    out = np.zeros(int(SR * d))
    for f, at in ((880, 0), (1318.5, 0.12)):
        place(out, np.sin(2 * np.pi * f * t_axis(0.8)) * env(0.8, 0.003, 0.25) * 0.5, at)
    return out


def slide():
    d = 0.9
    t = t_axis(d)
    return band(noise(d), 200, 2500) * np.sin(np.pi * np.clip(t / 0.7, 0, 1)) * 0.6 + np.where(t > 0.7, 1, 0) * sweep(100, 50, d) * env(d, 0.7, 0.05) * 0.5


def lowtone():
    d = 4.0
    t = t_axis(d)
    return (np.sin(2 * np.pi * 55 * t) + np.sin(2 * np.pi * 110 * t) * 0.3) * np.clip(t / 0.3, 0, 1) * np.exp(-t * 0.6)


def bed_cooper():
    """1971 noir bed timed to src/dbcooper/timing.json: Rhodes + walking bass + brushes from the
    airport; a ticking pulse after 'bomb'; drops to a drone for the jump; lifts for the newsroom;
    bass only for the manhunt; sparse after the money; silence before the last line."""
    import json
    tm = json.load(open(os.path.join(os.path.dirname(__file__), '..', 'src', 'dbcooper', 'timing.json')))
    L = [l['s'] for l in tm['lines']]
    bomb = tm['lines'][8]['words'][10]['s']
    dur = tm['duration'] + 1.0
    t0 = L[2] - 0.3
    beat = 60 / 84
    out = np.zeros(int(SR * dur))
    chords = [(146.8, 174.6, 220.0, 261.6), (110.0, 164.8, 196.0, 246.9), (116.5, 146.8, 174.6, 220.0), (110.0, 138.6, 164.8, 196.0)]
    bass = [73.4, 82.4, 87.3, 98.0, 55.0, 61.7, 65.4, 69.3, 58.3, 65.4, 69.3, 73.4, 55.0, 69.3, 82.4, 69.3]

    def rhodes(fs, ln):
        tt = t_axis(ln)
        x = sum(np.sin(2 * np.pi * f * tt) + 0.25 * np.sin(2 * np.pi * f * 2 * tt) for f in fs)
        return x * (1 + 0.15 * np.sin(2 * np.pi * 5 * tt)) * env(ln, 0.01, ln * 0.6) * 0.06

    def ubass(f, ln=0.6):
        tt = t_axis(ln)
        return _lp(np.sin(2 * np.pi * f * tt) + 0.4 * np.sin(2 * np.pi * 2 * f * tt), 600) * env(ln, 0.01, 0.25) * 0.35

    i = 0
    while t0 + i * beat < dur - 0.5:
        at = t0 + i * beat
        bar = (i // 4) % 4
        silent = (L[16] - 0.2 <= at < L[20] - 0.1) or (L[32] - 1.2 <= at)
        tense = bomb <= at < L[16] - 0.2
        thin = L[22] <= at < L[26]
        sparse = L[26] <= at < L[32] - 1.2
        if silent:
            i += 1
            continue
        if tense:
            place(out, ubass(36.7, 0.3) * 1.2, at)
            place(out, band(noise(0.05), 3000, 9000) * env(0.05, 0.002, 0.015) * 0.12, at + beat / 2)
        elif thin:
            if i % 2 == 0:
                place(out, ubass(bass[i % 16] * 0.75, 0.9), at)
        else:
            if i % 4 == 0:
                place(out, rhodes(chords[bar], beat * 4 * 0.95) * (0.6 if sparse else 1), at)
            if not sparse or i % 2 == 0:
                place(out, ubass(bass[i % 16]), at)
            if not sparse:
                place(out, band(noise(0.18), 2000, 8000) * env(0.18, 0.03, 0.06) * 0.05, at + beat / 2)
        i += 1
    # a low drone under the jump
    a, b = int(SR * (L[16] - 0.2)), int(SR * (L[20] - 0.1))
    tt = np.arange(b - a) / SR
    out[a:b] += (np.sin(2 * np.pi * 36.7 * tt) * 0.12 + band(noise((b - a) / SR), 40, 200) * 0.05) * np.clip(tt / 1.0, 0, 1)
    try:
        from pedalboard import Pedalboard, Reverb, Compressor, HighpassFilter
        out = Pedalboard([HighpassFilter(35), Reverb(room_size=0.6, wet_level=0.25, dry_level=0.85), Compressor(threshold_db=-16, ratio=2.5)])(out.astype(np.float32)[None, :], SR)[0]
    except ImportError:
        pass
    return out



def steam():
    """Locomotive steam: a long hiss that swells and fades."""
    d = 2.2
    x = band(noise(d), 1500, 9000) * env(d, 0.15, 1.6) * 0.6
    return x + band(noise(d), 200, 800) * env(d, 0.3, 1.2) * 0.2


def shiphorn():
    """Ocean-liner horn: two low detuned tones with a slow swell."""
    d = 2.4
    tt = t_axis(d)
    x = sum(np.sign(np.sin(2 * np.pi * f * tt)) for f in (73.4, 110.0, 110.6)) * 0.2
    return _lp(x, 900) * env(d, 0.25, 0.8)


def press():
    """Flatbed press: rhythmic iron clank + roller rumble (2 s)."""
    d = 2.0
    out = band(noise(d), 60, 300) * 0.12
    for k in range(5):
        place(out, band(noise(0.12), 800, 4000) * env(0.12, 0.002, 0.05) * 0.7, k * 0.4)
        place(out, band(noise(0.08), 200, 900) * env(0.08, 0.002, 0.04) * 0.5, k * 0.4 + 0.2)
    return out


def riffle():
    """A thumb riffling through a stack of banknotes."""
    d = 0.6
    out = np.zeros(int(SR * d))
    for k in range(16):
        place(out, band(noise(0.02), 2500, 9000) * env(0.02, 0.001, 0.01) * (0.5 + 0.5 * np.sin(k)), k * 0.032)
    return out


def street():
    """1920s Paris morning: distant traffic murmur, a horse's hooves, pigeons (4 s, loops under shots)."""
    d = 4.0
    out = band(noise(d), 150, 1200) * 0.06
    for k in range(10):
        place(out, band(noise(0.05), 600, 2400) * env(0.05, 0.002, 0.02) * 0.25, 0.3 + k * 0.33 + (k % 2) * 0.08)
    for k in range(4):
        tt = t_axis(0.25)
        place(out, np.sin(2 * np.pi * (500 + 60 * np.sin(2 * np.pi * 9 * tt)) * tt) * env(0.25, 0.02, 0.15) * 0.05, 0.6 + k * 0.9)
    return out


def bed_lustig():
    """1920s jazz-noir bed timed to src/lustig/timing.json: plucked walking bass + brushed swing + muted
    'trumpet' stabs, a musette accordion colour for Paris; stab on 'sold'; drops to silence for 'Nobody
    fakes a bribe' (one piano note is a separate cue); a tense pulse from the police to the raid; thins to
    a drone at Alcatraz; silence before the last line."""
    import json
    tm = json.load(open(os.path.join(os.path.dirname(__file__), '..', 'src', 'lustig', 'timing.json')))
    L = [l['s'] for l in tm['lines']]
    dur = tm['duration'] + 1.0
    t0 = L[2] - 0.2
    beat = 60 / 112
    out = np.zeros(int(SR * dur))
    chords = [(146.8, 174.6, 220.0, 261.6), (130.8, 164.8, 196.0, 246.9), (110.0, 138.6, 164.8, 196.0), (146.8, 185.0, 220.0, 277.2)]
    walk = [73.4, 87.3, 98.0, 110.0, 65.4, 82.4, 98.0, 103.8, 55.0, 69.3, 82.4, 98.0, 73.4, 92.5, 110.0, 69.3]

    def pbass(f, ln=0.45):
        return pluck(f, ln, 0.3, int(f)) * 0.55

    def accordion(fs, ln):
        tt = t_axis(ln)
        x = sum(((tt * f) % 1 - 0.5) + ((tt * f * 1.006) % 1 - 0.5) for f in fs)
        return _lp(x, 2200) * (1 + 0.25 * np.sin(2 * np.pi * 6 * tt)) * env(ln, 0.04, ln * 0.7) * 0.035

    def stab(fs, ln=0.22):
        tt = t_axis(ln)
        x = sum(np.sign(np.sin(2 * np.pi * f * 2 * tt)) for f in fs[:3])
        return _lp(x, 1600) * env(ln, 0.005, 0.12) * 0.05

    i = 0
    while t0 + i * beat < dur - 0.5:
        at = t0 + i * beat
        bar = (i // 4) % 4
        silent = (L[15] + 0.9 <= at < L[17] - 0.1) or (L[29] - 0.9 <= at)
        tense = L[22] <= at < L[26]
        drone = L[26] <= at < L[29] - 0.9
        paris = at < L[21]
        if silent or drone:
            i += 1
            continue
        if tense:
            place(out, pbass(55.0 if bar % 2 else 58.3, 0.3) * 1.2, at)
            place(out, band(noise(0.05), 3000, 9000) * env(0.05, 0.002, 0.015) * 0.1, at + beat / 2)
            if i % 4 == 3:
                place(out, stab((110.0, 130.8, 155.6)), at + beat / 2)
        else:
            place(out, pbass(walk[i % 16]), at)
            place(out, band(noise(0.16), 2000, 8000) * env(0.16, 0.03, 0.05) * 0.045, at + beat * 0.66)
            if i % 4 == 0:
                if paris:
                    place(out, accordion(chords[bar], beat * 4 * 0.95), at)
                else:
                    place(out, stab(chords[bar]), at)
            if i % 8 == 6:
                place(out, stab(chords[bar]), at + beat * 0.66)
        i += 1
    a = int(SR * L[26])
    nz = band(noise(L[29] - 0.9 - L[26]), 40, 220)
    tt = np.arange(len(nz)) / SR
    out[a : a + len(nz)] += (np.sin(2 * np.pi * 41.2 * tt) * 0.1 + nz * 0.04) * np.clip(tt / 0.8, 0, 1) * np.clip((tt[-1] - tt) / 0.4, 0, 1)
    try:
        from pedalboard import Pedalboard, Reverb, Compressor, HighpassFilter
        out = Pedalboard([HighpassFilter(35), Reverb(room_size=0.5, wet_level=0.22, dry_level=0.85), Compressor(threshold_db=-16, ratio=2.5)])(out.astype(np.float32)[None, :], SR)[0]
    except ImportError:
        pass
    return out


def bed_cafe():
    """Bright musette waltz for the 2D cafe test: accordion melody over oom-pah-pah, timed to
    src/cafe/timing.json; stops dead before 'Nobody told the waiter' (a sad trombone is a separate cue)."""
    import json
    tm = json.load(open(os.path.join(os.path.dirname(__file__), '..', 'src', 'cafe', 'timing.json')))
    L = [l['s'] for l in tm['lines']]
    dur = tm['duration'] + 1.0
    beat = 60 / 168
    out = np.zeros(int(SR * dur))

    def reed(f, ln, amp):
        tt = t_axis(ln)
        x = sum(((tt * f * d) % 1 - 0.5) for d in (1.0, 1.004, 0.997, 2.0))
        x = _lp(x, 3200) * (1 + 0.18 * np.sin(2 * np.pi * 6.5 * tt))
        return x * env(ln, 0.02, ln * 0.6) * amp

    def bass(f):
        return pluck(f, 0.32, 0.3, int(f)) * 0.5

    prog = [(98.0, (196.0, 246.9, 293.7)), (98.0, (196.0, 246.9, 293.7)), (73.4, (185.0, 220.0, 293.7)), (98.0, (196.0, 246.9, 293.7)),
            (130.8, (261.6, 329.6, 392.0)), (98.0, (196.0, 246.9, 293.7)), (73.4, (185.0, 220.0, 261.6)), (98.0, (196.0, 246.9, 293.7))]
    mel = [587.3, 659.3, 587.3, 493.9, 0, 392.0, 440.0, 493.9, 523.3, 587.3, 0, 0, 659.3, 587.3, 554.4, 587.3, 0, 440.0,
           523.3, 493.9, 440.0, 392.0, 0, 0]
    stop = L[4] - 0.08
    i = 0
    while i * beat < stop:
        at = i * beat
        bar = (i // 3) % len(prog)
        root, ch = prog[bar]
        if i % 3 == 0:
            place(out, bass(root), at)
        else:
            place(out, reed(ch[0], beat * 0.7, 0.05) + reed(ch[1], beat * 0.7, 0.04) + reed(ch[2], beat * 0.7, 0.035), at)
        m = mel[i % len(mel)]
        if m and i >= 6:
            place(out, reed(m, beat * 0.95, 0.09), at)
        i += 1
    return out


def night_forest():
    dur = 6.0
    tt = t_axis(dur)
    wind = band(noise(dur), 200, 900) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.15 * tt)) * 0.25
    out = wind.copy()
    rng = np.random.default_rng(4)
    for k in range(10):
        at = rng.uniform(0, dur - 0.3)
        f0 = rng.uniform(3800, 4600)
        ln = 0.12
        t2 = t_axis(ln)
        chirp = np.sin(2 * np.pi * f0 * t2) * env(ln, 0.005, 0.08) * 0.06
        for r in range(3):
            place(out, chirp, at + r * 0.16)
    return out


def flies():
    dur = 4.0
    tt = t_axis(dur)
    f = 210 + 30 * np.sin(2 * np.pi * 0.7 * tt) + 15 * np.sin(2 * np.pi * 2.3 * tt)
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sign(np.sin(ph)) * 0.5 + np.sin(2 * ph) * 0.3
    am = 0.4 + 0.6 * (0.5 + 0.5 * np.sin(2 * np.pi * 0.9 * tt)) ** 2
    return band(x, 150, 3000) * am * 0.3


def spray():
    dur = 1.1
    return band(noise(dur), 3000, 12000) * env(dur, 0.03, 0.9) * 0.6


def tape():
    dur = 0.6
    tt = t_axis(dur)
    x = band(noise(dur), 1500, 7000) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 38 * tt))) * env(dur, 0.01, 0.5)
    return x * 0.6


def vaultdoor():
    dur = 2.2
    tt = t_axis(dur)
    hum = (np.sin(2 * np.pi * 55 * tt) + 0.5 * np.sin(2 * np.pi * 82 * tt)) * env(dur, 0.3, 1.6) * 0.4
    grind = band(noise(dur), 200, 1200) * env(dur, 0.2, 1.8) * 0.25
    out = hum + grind
    clunk = band(noise(0.25), 60, 400) * env(0.25, 0.002, 0.2) * 1.2
    place(out, clunk, 1.6)
    return out


def keys():
    dur = 0.9
    out = np.zeros(int(SR * dur))
    rng = np.random.default_rng(7)
    for k in range(9):
        ln = 0.18
        t2 = t_axis(ln)
        f0 = rng.uniform(3000, 6500)
        x = (np.sin(2 * np.pi * f0 * t2) + 0.6 * np.sin(2 * np.pi * f0 * 1.51 * t2)) * env(ln, 0.001, 0.15) * 0.18
        place(out, x, rng.uniform(0, dur - ln))
    return out


def wipers():
    dur = 4.0
    out = np.zeros(int(SR * dur))
    for k in range(int(dur / 0.9)):
        ln = 0.45
        x = band(noise(ln), 800, 3000) * env(ln, 0.05, 0.35) * 0.25
        place(out, x, k * 0.9)
    return out


def bark():
    out = np.zeros(int(SR * 0.9))
    for at in (0.0, 0.35):
        ln = 0.22
        tt = t_axis(ln)
        f = 520 * (1 - 0.35 * tt / ln)
        ph = 2 * np.pi * np.cumsum(f) / SR
        x = (np.sign(np.sin(ph)) * 0.6 + band(noise(ln), 400, 2500) * 0.6) * env(ln, 0.01, 0.18)
        place(out, band(x, 250, 3500) * 0.7, at)
    return out


def bed_antwerp():
    """Cool heist groove timed to src/antwerp/timing.json: plucked bass + brushed hats + vibes from L1, a darker pulse
    for the panic, silence before 'half a salami sandwich', soft vibes for the ending."""
    import json
    tm = json.load(open(os.path.join(os.path.dirname(__file__), '..', 'src', 'antwerp', 'timing.json')))
    L = [l['s'] for l in tm['lines']]
    dur = tm['duration'] + 1.2
    beat = 60 / 104
    out = np.zeros(int(SR * dur))
    bassline = [73.4, 73.4, 87.3, 98.0, 65.4, 65.4, 82.4, 87.3, 58.3, 58.3, 73.4, 82.4, 65.4, 77.8, 87.3, 98.0]
    vib_ch = [(293.7, 349.2, 440.0), (261.6, 329.6, 392.0), (233.1, 293.7, 349.2), (261.6, 311.1, 392.0)]

    def vib(fs, ln=0.9, amp=0.05):
        tt = t_axis(ln)
        x = sum(np.sin(2 * np.pi * f * tt) + 0.2 * np.sin(2 * np.pi * f * 4 * tt) for f in fs)
        return x * env(ln, 0.003, ln * 0.9) * (1 + 0.3 * np.sin(2 * np.pi * 5.5 * tt)) * amp

    def hat(amp=0.05):
        return band(noise(0.06), 6000, 14000) * env(0.06, 0.001, 0.05) * amp

    def kick(amp=0.5):
        ln = 0.25
        tt = t_axis(ln)
        f = 50 + 70 * np.exp(-tt * 30)
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(ln, 0.002, 0.2) * amp

    t0 = L[1] - 0.1
    i = 0
    while t0 + i * beat / 2 < dur - 0.4:
        at = t0 + i * beat / 2
        step = i % 16
        bar = (i // 8) % 4
        if L[28] - 0.5 <= at < L[29]:
            i += 1
            continue
        panic = L[23] - 0.1 <= at < L[28] - 0.5
        ending = at >= L[29]
        if ending:
            if step % 8 == 0:
                place(out, vib(vib_ch[bar], 1.6, 0.04), at)
            if step % 4 == 0:
                place(out, pluck(bassline[(i // 2) % 16] / 2 * 2, 0.5, 0.25, i) * 0.35, at)
            i += 1
            continue
        if step % 2 == 0:
            place(out, pluck(bassline[(i // 2) % 16], 0.4, 0.3, i) * (0.55 if not panic else 0.7), at)
        place(out, hat(0.04 if step % 2 else 0.06), at)
        if at > L[3] and step % 4 == 0:
            place(out, kick(0.45 if not panic else 0.6), at)
        if not panic and step in (2, 10) and at > L[2]:
            place(out, vib(vib_ch[bar], 0.8), at)
        if panic and step % 4 == 2:
            place(out, vib((146.8, 155.6), 0.3, 0.05), at)
        i += 1
    return out


def bed_baker():
    """Baker Street bed timed to src/bakerst/timing.json: a low radio-static pad under the hook, then a cool
    walking-bass heist groove from L2, a thin ticking pulse for the police search, silence before the wall
    message, soft vibes for the ending."""
    import json
    tm = json.load(open(os.path.join(os.path.dirname(__file__), '..', 'src', 'bakerst', 'timing.json')))
    L = [l['s'] for l in tm['lines']]
    words16 = tm['lines'][16]['words']
    msg = words16[10]['s']
    dur = tm['duration'] + 1.2
    beat = 60 / 100
    out = np.zeros(int(SR * dur))
    tt = t_axis(L[2])
    out[:len(tt)] += band(noise(L[2]), 300, 2400)[:len(tt)] * 0.03 * (0.6 + 0.4 * np.sin(2 * np.pi * 0.5 * tt))
    bassline = [73.4, 87.3, 98.0, 110.0, 65.4, 82.4, 98.0, 103.8, 58.3, 73.4, 87.3, 98.0, 65.4, 77.8, 92.5, 110.0]
    chords = [(293.7, 349.2, 440.0), (261.6, 329.6, 392.0), (233.1, 293.7, 349.2), (246.9, 311.1, 370.0)]

    def vib(fs, ln=0.9, amp=0.04):
        t2 = t_axis(ln)
        x = sum(np.sin(2 * np.pi * f * t2) + 0.2 * np.sin(2 * np.pi * f * 4 * t2) for f in fs)
        return x * env(ln, 0.003, ln * 0.9) * (1 + 0.3 * np.sin(2 * np.pi * 5.5 * t2)) * amp

    def hat(amp=0.05):
        return band(noise(0.06), 6000, 14000) * env(0.06, 0.001, 0.05) * amp

    i = 0
    t0 = L[2] - 0.1
    while t0 + i * beat / 2 < dur - 0.4:
        a = t0 + i * beat / 2
        step = i % 16
        bar = (i // 8) % 4
        if msg - 0.6 <= a < L[17]:
            i += 1
            continue
        search = L[10] <= a < L[13]
        ending = a >= L[18]
        if ending:
            if step % 8 == 0:
                place(out, vib(chords[bar], 1.6, 0.035), a)
            i += 1
            continue
        if step % 2 == 0 and not search:
            place(out, pluck(bassline[(i // 2) % 16], 0.4, 0.3, i) * 0.5, a)
        if search and step % 2 == 0:
            place(out, pluck(55.0, 0.25, 0.4, i) * 0.4, a)
        place(out, hat(0.035 if step % 2 else 0.055), a)
        if not search and step in (2, 10):
            place(out, vib(chords[bar], 0.8), a)
        i += 1
    return out


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    import sys
    if len(sys.argv) > 1:  # only the named sounds, e.g. python3 tools/make_sfx.py blip bed_ps1
        for n in sys.argv[1:]:
            save(n, globals()[n](), 0.8)
        raise SystemExit
    save('ambience', ambience(), 0.5)
    save('hit', hit())
    save('notice', notice())
    save('tension', tension(), 0.6)
    save('click', click(), 0.5)
    save('swish', swish(), 0.6)
    save('whoosh', whoosh(), 0.8)
    save('bonk', bonk(), 0.95)
    save('ring', ring(), 0.5)
    save('thud', thud())
    save('step', step(), 0.6)
    save('rustle', rustle(), 0.5)
    save('crunch', crunch(), 0.9)
    save('munch', munch(), 0.6)
    save('gulp', gulp(), 0.7)
    save('sadtrombone', sadtrombone(), 0.8)
    save('bar_ambience', bar_ambience(), 0.5)
    save('coins', coins(), 0.7)
    save('pour', pour(), 0.7)
    save('ice', ice(), 0.6)
    save('glass', glass(), 0.6)
    for n in ('whistle', 'clang', 'crickets', 'engine', 'kick', 'rain', 'firework', 'ding', 'tick', 'scribble', 'bed_messi'):
        save(n, globals()[n](), 0.8)
    for n in ('crowd', 'buzzer', 'netswish', 'bounce', 'shutter', 'riser', 'boom', 'alarm', 'bed'):
        save(n, globals()[n](), 0.8)
    print('wrote', sorted(os.listdir(OUT)))
