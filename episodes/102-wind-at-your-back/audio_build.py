# Soundtrack for "Wind at Your Back" (episode 102, turn format): soft music + gentle sound effects, all synthesized.
# Reads audio/cues.json (exported from the scene) so every sound sits on the picture.
import json, numpy as np, soundfile as sf
from scipy import signal
SR = 48000
CU = json.load(open("audio/cues.json")); T = CU["T"]; DUR = CU["DUR"]; N = int(DUR * SR)
OPEN = CU.get("open", {}); ARM = CU.get("arm", "K")          # the opening from the hook lab and the CTA arm (scene.js exports them)
rng = np.random.default_rng(1128)
db = lambda d: 10 ** (d / 20)
def env_exp(n, tau, att=0.002):
    t = np.arange(n) / SR; e = np.exp(-t / tau); a = int(att * SR)
    if a > 0: e[:a] *= np.linspace(0, 1, a)
    return e
def place(buf, t, pan, gain, tgt):
    if isinstance(buf, tuple): bl, br = buf
    else: bl = br = buf
    i = int(t * SR)
    if i >= N or i < 0: return
    n = min(len(bl), N - i); tgt[0][i:i + n] += bl[:n] * gain * np.sqrt(1 - pan); tgt[1][i:i + n] += br[:n] * gain * np.sqrt(1 + pan)
MUS = (np.zeros(N), np.zeros(N)); SFX = (np.zeros(N), np.zeros(N))
mus = lambda buf, t, pan=0.0, gain=1.0: place(buf, t, pan, gain, MUS)
sfx = lambda buf, t, pan=0.0, gain=1.0: place(buf, t, pan, gain, SFX)

# ───────── instruments
NOTE = {n: i for i, n in enumerate(["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"])}; NOTE["Bb"] = 10; NOTE["Eb"] = 3
def hz(name): n, o = name[:-1], int(name[-1]); return 440.0 * 2 ** ((NOTE[n] - 9) / 12 + (o - 4))
def pluck(f, dur=1.9, bright=1.0):          # soft harp / oud-like string
    n = int(dur * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for k in range(1, 11):
        if f * k > 9000: break
        x += (bright ** (k - 1)) / k ** 1.15 * np.sin(2 * np.pi * f * k * (1 + 0.0004 * k * k) * t) * np.exp(-t * (1.7 + 0.85 * k))
    a = int(0.003 * SR); x[:a] *= np.linspace(0, 1, a); return x * 0.6
def kalimba(f, dur=1.3):                    # music-box sparkle
    n = int(dur * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.32) + 0.3 * np.sin(2 * np.pi * f * 3.01 * t) * np.exp(-t / 0.07) + 0.12 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t / 0.03)
    a = int(0.002 * SR); x[:a] *= np.linspace(0, 1, a); return x * 0.5
def pad(freqs, dur, att=0.9, rel=1.4):      # warm chord bed, slightly wide
    n = int((dur + rel) * SR); t = np.arange(n) / SR; l = np.zeros(n); r = np.zeros(n)
    for f in freqs:
        for det, w in ((-0.004, 1), (0.003, 1), (0, 0.8)):
            ph = rng.uniform(0, 6.28); s = np.sin(2 * np.pi * f * (1 + det) * t + ph) + 0.22 * np.sin(2 * np.pi * 2 * f * (1 + det) * t + ph * 1.7)
            l += s * w * (1 if det <= 0 else 0.55); r += s * w * (1 if det >= 0 else 0.55)
    e = np.minimum(1, t / att) * np.minimum(1, np.maximum(0, (dur + rel - t) / rel)); e = e ** 1.3 * (0.86 + 0.14 * np.sin(2 * np.pi * 0.21 * t))
    return l * e / len(freqs) * 0.36, r * e / len(freqs) * 0.36
def bass(f, dur):
    n = int((dur + 0.5) * SR); t = np.arange(n) / SR; e = np.minimum(1, t / 0.12) * np.minimum(1, np.maximum(0, (dur + 0.5 - t) / 0.5))
    return (np.sin(2 * np.pi * f * t) + 0.18 * np.sin(2 * np.pi * 2 * f * t)) * e * 0.5
def doum(): n = int(0.42 * SR); t = np.arange(n) / SR; ff = 52 + 44 * np.exp(-t / 0.05); return np.sin(2 * np.pi * np.cumsum(ff) / SR) * env_exp(n, 0.11, 0.004)
def tek(f=2600):
    n = int(0.07 * SR); x = rng.standard_normal(n); sos = signal.butter(2, [f * 0.6, f * 1.9], btype="band", fs=SR, output="sos"); return signal.sosfilt(sos, x) * env_exp(n, 0.014, 0.0008)
def tick(f=3200, dur=0.02, noise=0.6):
    n = int(dur * SR); t = np.arange(n) / SR; x = np.sin(2 * np.pi * f * t) * (1 - noise) + noise * rng.standard_normal(n) * 0.7
    sos = signal.butter(2, [max(300, f * 0.5), min(f * 2.2, 20000)], btype="band", fs=SR, output="sos"); return signal.sosfilt(sos, x) * env_exp(n, dur / 4, 0.0006)
def blip(f, dur=0.12, bend=0.0, h2=0.25):
    n = int(dur * SR); t = np.arange(n) / SR; ph = 2 * np.pi * np.cumsum(f * (1 + bend * t / dur)) / SR; return (np.sin(ph) + h2 * np.sin(2 * ph)) * env_exp(n, dur / 3.2, 0.004)
def ding(freqs, dur=0.9):
    n = int(dur * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for k, f in enumerate(freqs): x += np.sin(2 * np.pi * f * t) * np.exp(-t / (dur / (3.0 + k * 0.8))) + 0.1 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / (dur / 9))
    a = int(0.004 * SR); x[:a] *= np.linspace(0, 1, a); return x / len(freqs)
def thud(f0=85, f1=42, dur=0.42):
    n = int(dur * SR); t = np.arange(n) / SR; ff = f1 + (f0 - f1) * np.exp(-t / 0.06); return np.sin(2 * np.pi * np.cumsum(ff) / SR) * env_exp(n, dur / 3.5, 0.004)
def coin():                                  # small bright clink
    f = rng.uniform(2300, 3900); n = int(0.26 * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for m, a, d in ((1, 1, 0.07), (1.47, 0.6, 0.05), (2.36, 0.4, 0.035), (3.3, 0.22, 0.02)): x += a * np.sin(2 * np.pi * f * m * t) * np.exp(-t / d)
    a = int(0.0008 * SR); x[:a] *= np.linspace(0, 1, a); return x * 0.5
def bell(f):                                 # camel bell
    n = int(0.7 * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for m, a, d in ((1, 1, 0.22), (2.76, 0.45, 0.12), (5.4, 0.22, 0.06)): x += a * np.sin(2 * np.pi * f * m * t) * np.exp(-t / d)
    a = int(0.002 * SR); x[:a] *= np.linspace(0, 1, a); return x * 0.5
def whoosh(dur=1.2, f_lo=300, f_hi=3200):
    n = int(dur * SR); t = np.arange(n) / SR; u = t / dur; fc = f_lo * (f_hi / f_lo) ** (np.sin(np.pi * u) ** 1.2)
    sos = signal.butter(2, 600, btype="low", fs=SR, output="sos"); nl = signal.sosfilt(sos, rng.standard_normal(n)); nr = signal.sosfilt(sos, rng.standard_normal(n))
    ph = 2 * np.pi * np.cumsum(fc) / SR; e = np.sin(np.pi * u) ** 1.6; return nl * np.sin(ph) * e * 3.0, nr * np.sin(ph + 0.9) * e * 3.0
def noise_bed(dur, lo, hi, lfo=0.13, depth=0.5, fade=1.0):
    n = int(dur * SR); t = np.arange(n) / SR; out = []
    for ch in range(2):
        x = rng.standard_normal(n); sos = signal.butter(2, [lo, hi], btype="band", fs=SR, output="sos"); x = signal.sosfilt(sos, x)
        e = 1 - depth + depth * (0.5 + 0.5 * np.sin(2 * np.pi * lfo * t + rng.uniform(0, 6.28))) * (0.6 + 0.4 * np.sin(2 * np.pi * lfo * 2.7 * t + rng.uniform(0, 6.28)))
        e *= np.minimum(1, t / fade) * np.minimum(1, (dur - t) / fade); out.append(x * e)
    return out[0], out[1]
def murmur(dur):                             # far-off market crowd
    n = int(dur * SR); t = np.arange(n) / SR; out = []
    for ch in range(2):
        x = rng.standard_normal(n); x = signal.sosfilt(signal.butter(2, [280, 1500], btype="band", fs=SR, output="sos"), x)
        am = signal.sosfilt(signal.butter(2, 5, btype="low", fs=SR, output="sos"), np.abs(rng.standard_normal(n))); am = am / (am.max() + 1e-9)
        out.append(x * (0.35 + 0.65 * am) * np.minimum(1, t / 0.8) * np.minimum(1, (dur - t) / 0.8))
    return out[0], out[1]
def puff(dur=0.28):
    n = int(dur * SR); x = signal.sosfilt(signal.butter(2, 1400, btype="low", fs=SR, output="sos"), rng.standard_normal(n)); return x * env_exp(n, dur / 3, 0.01) * 2.2
def creak(dur=0.7):
    n = int(dur * SR); t = np.arange(n) / SR; f = 95 + 30 * np.sin(2 * np.pi * 2.3 * t) + 12 * signal.sosfilt(signal.butter(1, 30, btype="low", fs=SR, output="sos"), rng.standard_normal(n))
    x = signal.sawtooth(2 * np.pi * np.cumsum(f) / SR) * (0.6 + 0.4 * rng.standard_normal(n) * 0.2); x = signal.sosfilt(signal.butter(2, [180, 1100], btype="band", fs=SR, output="sos"), x)
    return x * np.sin(np.pi * t / dur) ** 0.8 * 0.6

def beep(f=1320, dur=0.13):                  # a metal detector's tone: a clean sine with a little warble, two notes
    n = int(dur * SR); t = np.arange(n) / SR; x = np.sin(2 * np.pi * f * t + 0.8 * np.sin(2 * np.pi * 9 * t)) + 0.18 * np.sin(4 * np.pi * f * t)
    e = np.minimum(1, t / 0.006) * np.minimum(1, (dur - t) / 0.02); return x * e * 0.5
def buzz(f=150, dur=0.22):                   # wrong: a short low buzz
    n = int(dur * SR); t = np.arange(n) / SR; x = signal.sawtooth(2 * np.pi * f * t) * 0.6 + 0.4 * np.sin(2 * np.pi * f * 0.5 * t)
    x = signal.sosfilt(signal.butter(2, 1400, btype="low", fs=SR, output="sos"), x); return x * env_exp(n, dur / 2.2, 0.004) * 0.8
def scoop(dur=0.3):                          # a trowel into the sand
    n = int(dur * SR); x = signal.sosfilt(signal.butter(2, [500, 3200], btype="band", fs=SR, output="sos"), rng.standard_normal(n)); return x * env_exp(n, dur / 3.5, 0.01) * 2.0
def gull():                                  # a far gull
    n = int(0.55 * SR); t = np.arange(n) / SR; f = 1500 + 700 * np.sin(np.pi * t / 0.55) ** 2 - 400 * t; x = np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.6 + 0.4 * np.sin(2 * np.pi * 23 * t))
    return x * np.sin(np.pi * t / 0.55) ** 1.5 * 0.35
def rattle(dur=0.7):                         # chips spilling
    out = np.zeros(int(dur * SR))
    for k in range(9):
        c = coin(); i = int((k * 0.07 + rng.uniform(0, 0.03)) * SR); m = min(len(c), len(out) - i)
        if m > 0: out[i:i + m] += c[:m] * (1 - k / 11)
    return out
def sparkle():
    out = np.zeros(int(1.0 * SR))
    for k, f in enumerate([2093, 2637, 3136, 3951]):
        x = kalimba(f, 0.6); i = int(k * 0.07 * SR); out[i:i + len(x)] += x[:len(out) - i] * (1 - k * 0.15)
    return out


def thwack(dur=0.16):                        # a driver hitting the ball: a sharp click with a little body
    n = int(dur * SR); t = np.arange(n) / SR; x = rng.standard_normal(n); x = signal.sosfilt(signal.butter(2, [1800, 9000], btype="band", fs=SR, output="sos"), x) * env_exp(n, 0.012, 0.0003)
    x += 0.5 * np.sin(2 * np.pi * 1150 * t) * np.exp(-t / 0.03) + 0.35 * np.sin(2 * np.pi * 420 * t) * np.exp(-t / 0.05); return x * 0.9
def whistle(dur=1.3, f0=2600, f1=1500):      # a ball flying away: a thin falling whistle
    n = int(dur * SR); t = np.arange(n) / SR; f = f0 + (f1 - f0) * (t / dur); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.4 + 0.6 * signal.sosfilt(signal.butter(2, [1200, 4000], btype="band", fs=SR, output="sos"), rng.standard_normal(n)) * 0.6
    return x * np.sin(np.pi * t / dur) ** 1.2 * np.exp(-t / (dur * 0.8)) * 0.5
def cheer(dur=1.8):                          # a gallery cheering: a roar and a patter of claps
    n = int(dur * SR); t = np.arange(n) / SR; out = []
    for ch in range(2):
        x = signal.sosfilt(signal.butter(2, [350, 2600], btype="band", fs=SR, output="sos"), rng.standard_normal(n)); e = np.minimum(1, t / 0.12) * np.exp(-np.maximum(0, t - 0.25) / (dur * 0.45))
        c = np.zeros(n)
        for k in range(int(dur * 22)):
            i = int(rng.uniform(0, dur * 0.9) * SR); m = min(int(0.02 * SR), n - i)
            if m > 0: c[i:i + m] += rng.standard_normal(m) * np.exp(-np.arange(m) / (0.004 * SR)) * rng.uniform(0.3, 1)
        c = signal.sosfilt(signal.butter(2, [900, 6000], btype="band", fs=SR, output="sos"), c)
        out.append((x * 0.8 + c * 0.9) * e)
    return out[0], out[1]
def pock():                                  # a ball machine firing: a hollow pneumatic pop
    n = int(0.12 * SR); t = np.arange(n) / SR; ff = 300 + 500 * np.exp(-t / 0.01); return (np.sin(2 * np.pi * np.cumsum(ff) / SR) * 0.7 + 0.4 * signal.sosfilt(signal.butter(2, [600, 3000], btype="band", fs=SR, output="sos"), rng.standard_normal(n))) * env_exp(n, 0.025, 0.0005)
def gust(dur=2.2, lo=200, hi=2400, rev=False):   # a gust of wind: a swelling band of noise
    n = int(dur * SR); t = np.arange(n) / SR; u = t / dur; e = np.sin(np.pi * u) ** 1.3; out = []
    for ch in range(2):
        x = rng.standard_normal(n); fc = lo + (hi - lo) * (np.sin(np.pi * (1 - u if rev else u) * 0.9) ** 2)
        y = np.zeros(n); blk = 2400
        for i in range(0, n, blk):
            f = float(np.mean(fc[i:i + blk])); sos = signal.butter(2, [max(60, f * 0.5), min(f * 1.6, 20000)], btype="band", fs=SR, output="sos"); y[i:i + blk] = signal.sosfilt(sos, x[i:i + blk])
        out.append(y * e * 1.6)
    return out[0], out[1]
# ───────── music: D minor, 84 BPM. Light and airy on the course, a low hit on the turn, the wind under the reason, a held breath on the
# rehook, a darker turn when the wind turns, a few slow notes under the last line.
BEAT = 60 / 84
CH = {"Dm": ["D", "F", "A"], "Dm9": ["D", "F", "A", "E"], "Bb": ["Bb", "D", "F"], "Bb7": ["Bb", "D", "F", "A"], "F": ["F", "A", "C"], "C": ["C", "E", "G"], "Gm": ["G", "Bb", "D"], "A": ["A", "C#", "E"], "As": ["A", "D", "E"]}
ROOT = {"Dm": "D2", "Dm9": "D2", "Bb": "Bb1", "Bb7": "Bb1", "F": "F2", "C": "C2", "Gm": "G1", "A": "A1", "As": "A1"}
PROG = [(0, "F"), (T["golf1"], "C"), (T["came1"], "Dm9"), (T["turn"], "Gm"), (T["same2"], "As"), (T["why"] + 0.3, "F"), (T["n25"], "C"), (T["back4"], "Bb"),
        (T["b5"], "F"), (T["hole5"], "C"), (T["past5"], "Dm"), (T["b6"], "Bb"), (T["market6"], "F"), (T["b7"], "C"), (T["rehook"], "As"), (T["b9"], "Gm"), (T["seven9"], "Bb"),
        (T["b10"], "Gm"), (T["record10"], "A"), (T["market10"], "Gm"), (T["three10"], "A"), (T["b11"], "Dm9"), (T["maybe2"], "Bb7"), (T["end"] + 0.4, "Dm9"), (DUR, "Dm9")]
def chord_at(t):
    c = PROG[0][1]
    for tt, cc in PROG:
        if t >= tt - 1e-6: c = cc
    return c
def tones(c, lo_oct):
    out = []
    for o in (lo_oct, lo_oct + 1):
        for nn in CH[c][:3]: out.append(hz(f"{nn}{o}"))
    out.sort(); return out
for (t0, c), (t1, _) in zip(PROG[:-1], PROG[1:]):
    d = t1 - t0; lvl = 0.8 if t0 >= T["b11"] - 0.1 else 0.55 if T["rehook"] - 0.05 <= t0 < T["b9"] else 1.1 if T["b6"] <= t0 < T["rehook"] else 1.0
    fr = [hz(f"{nn}{3 if nn in ('D', 'E', 'F', 'C', 'C#') else 2}") * (2 if nn in ("G", "A", "Bb") else 1) for nn in CH[c]]
    mus(pad(fr, d), t0 - 0.25, 0, 0.9 * lvl); mus(pad([f * 2 for f in fr[:3]], d, 1.4), t0 - 0.25, 0, 0.28 * lvl); mus(bass(hz(ROOT[c]), d), t0, 0, 0.55 * lvl)
def arp(t0, t1, step, pat, lo, gain, kind=pluck, sw=0.0):
    k = 0; t = t0
    while t < t1 - 0.05:
        ts = tones(chord_at(t + 0.02), lo); f = ts[pat[k % len(pat)] % len(ts)]
        mus(kind(f), t + (sw if k % 2 else 0), 0.35 * np.sin(k * 1.9), gain * (1.0 if k % 2 == 0 else 0.72)); k += 1; t += step
def drums(t0, t1, gain):
    t = t0; k = 0
    while t < t1 - 0.1:
        b = k % 8
        if b in (0, 5): mus(doum(), t, 0, gain)
        if b in (2, 3, 6): mus(tek(1900 if b != 3 else 2300), t, 0.25 if b == 3 else -0.2, gain * (0.34 if b == 3 else 0.42))
        k += 1; t += BEAT / 2
arp(0.0, T["turn"] - 0.1, BEAT / 2, [0, 2, 4, 2, 3, 5, 4, 2], 4, 0.3, kalimba)                    # the course: light and quick
arp(T["trades2"] + 0.2, T["why"] - 0.1, BEAT, [0, 2, 1, 3], 3, 0.34)                              # the turn: slower, lower
arp(T["why"] + 0.5, T["b6"] - 0.2, BEAT / 2, [0, 2, 3, 2, 4, 3, 2, 1], 3, 0.34)                   # the reason: the wind, the replay
drums(T["b4"] + 0.4, T["b6"] - 0.3, 0.2)
arp(T["b6"] + 0.2, T["rehook"] - 0.15, BEAT / 2, [0, 1, 2, 3, 4, 5, 4, 3], 3, 0.4)                # the market: the buys, your drive
drums(T["b6"] + 0.3, T["rehook"] - 0.2, 0.25)
arp(T["b9"] + 0.3, T["b10"] - 0.2, BEAT, [0, 2, 1, 3], 3, 0.33)                                    # the machine: steady (the music held its breath on the rehook)
arp(T["b10"] + 0.2, T["b11"] - 0.4, BEAT / 2, [3, 2, 1, 0, 2, 1, 0, 1], 3, 0.3)                   # the wind turns: falling figures
drums(T["b10"] + 0.3, T["b11"] - 0.5, 0.16)
MEL = ["A4", None, "F4", "D4", None, "F4", "E4", None, "D4", None, None, "A3"]                       # the last line: a few slow notes, then quiet
for k, nn in enumerate(MEL):
    if nn: mus(kalimba(hz(nn) * 2, 2.2), T["b11"] + 0.3 + k * BEAT, 0.15, 0.22)
t = np.arange(N) / SR; fo = np.minimum(1, (DUR - t) / 1.6) ** 1.2
for ch in MUS: ch *= fo

# ───────── sound effects
cues = []
def cue(name, t): cues.append((round(t, 2), name))
sfx(thud(85, 42, 0.42), 0.0, 0, db(-24)); sfx(ding([587.3, 880, 1174.7], 1.3), 0.0, 0, db(-27)); cue("first frame", 0.0)
# the course: a steady wind all the way through (louder in the wind's two big moments), a far gallery murmur
sfx(noise_bed(DUR, 150, 1200, 0.15, 0.6, 1.0), 0.0, 0, db(-31)); sfx(noise_bed(DUR, 1200, 5000, 0.19, 0.7, 1.0), 0.0, 0.1, db(-39)); sfx(murmur(DUR), 0.0, 0, db(-41)); cue("wind and a far gallery", 0.0)
# the record drive: already flying on frame 0 (its whistle), the yardage marks tick as it passes, it lands at 1.5 s and the gallery cheers
sfx(whistle(1.6, 2500, 1400), 0.0, 0.0, db(-27)); cue("the ball in the air", 0.0)
for k in range(4): sfx(tick(2600 + k * 150, 0.02, 0.4), 0.25 + k * 0.28, 0.3, db(-29))
lands = CU["lands"]; stops = CU["stops"]
for tl, kind in lands:
    if kind == "record": sfx(thud(110, 55, 0.3), tl, 0.0, db(-24)); sfx(puff(0.25), tl, 0.0, db(-28))
    elif kind == "you": sfx(thud(110, 55, 0.28), tl, 0.2, db(-27))
    elif kind == "short": sfx(thud(80, 40, 0.4), tl, 0.0, db(-23)); sfx(buzz(150, 0.24), tl + 0.15, 0, db(-25))
    elif kind == "good": sfx(thud(130, 70, 0.18), tl, 0.25, db(-32)); sfx(blip(880, 0.08, 0.2), tl + 0.05, 0.25, db(-31))
    elif kind == "bad": sfx(thud(100, 50, 0.18), tl, -0.25, db(-32)); sfx(buzz(160, 0.12), tl + 0.05, -0.25, db(-30))
cue("1.5 s: the record ball lands on the far green", T["beat2"])
for tc in CU["cheers"]: sfx(cheer(1.8), tc, 0, db(-26)); cue("the gallery cheers", tc)
sfx(ding([987.8, 1318.5, 1975.5], 1.0), CU["sign"] - 0.05, 0.2, db(-24)); cue("515: longest ever", CU["sign"])
sfx(bell(1046.5), T["old1"] + 0.2, -0.1, db(-27)); cue("age 64", T["old1"] + 0.2)
# the turn: a low hit, the board rises out of the ground and draws its line
sfx(thud(64, 32, 0.6), T["trades2"] + 0.05, 0, db(-18)); sfx(whoosh(0.9, 200, 2400), T["trades2"] - 0.15, 0, db(-23)); cue("the turn: the chart rises", T["trades2"])
for k in range(16): sfx(tick(2200 + (k % 6) * 90, 0.012, 0.35), T["trades2"] + 0.2 + k * (T["why"] + 0.2 - T["trades2"]) / 16, -0.4 + k * 0.05, db(-33))
# the reason: a big gust past the two golfers, the panel's number, the replay drive and its landing
sfx(whoosh(1.0, 2400, 300), T["why"] + 0.35, 0, db(-25))
sfx(gust(3.6, 180, 2600), T["wind4"] - 0.3, 0, db(-21)); sfx(gust(2.8, 250, 3200), T["miles4"] - 0.2, 0.1, db(-24)); cue("the wind at his back", T["wind4"])
sfx(ding([880, 1318.5], 0.8), T["n25"] + 0.05, 0, db(-25)); cue("about 25 mph", T["n25"])
sfx(whoosh(1.4, 300, 2600), T["back4"] + 0.25, 0, db(-25)); cue("up high behind the tee", T["back4"] + 0.25)
for th, who in CU["hits"]:
    if who == "og": sfx(thwack(), th, 0.0, db(-19)); sfx(whistle(1.1, 2300, 1200), th + 0.05, 0.0, db(-29))
    elif who == "you": sfx(thwack(), th, 0.1, db(-18)); sfx(whistle(1.8, 2600, 1300), th + 0.05, 0.15, db(-27))
    else: sfx(pock(), th, 0.1, db(-26))
r1 = [tl for tl, k in lands if k == "record"]
if len(r1) > 1: sfx(thwack(), r1[1] - 2.0, 0.0, db(-21)); sfx(whistle(1.9, 2500, 1300), r1[1] - 1.95, 0, db(-28)); sfx(ding([1318.5, 1975.5], 0.7), r1[1] + 0.05, 0, db(-27)); cue("the replay lands on the green", r1[1])
sfx(ding([987.8, 1318.5, 1975.5], 1.0), T["past5"] + 0.05, 0.2, db(-25)); cue("515 yards", T["past5"])
# the market: the camera swings back, the wind turns green, your buys pop up and get a push, your drive, the gallery
sfx(whoosh(1.6, 300, 2600), T["b6"] + 0.1, 0, db(-25)); sfx(sparkle(), T["wind6"] + 0.1, 0, db(-30)); cue("the wind = the market", T["wind6"])
for k, tb in enumerate(CU["buys"]): sfx(blip(660 + k * 40, 0.09, 0.3), tb + 0.05, -0.4 + 0.08 * k, db(-30))
for k in range(10): sfx(blip(990 + k * 30, 0.07, 0.6), T["push7"] + 0.05 + k * 0.06, -0.3 + 0.06 * k, db(-32))
cue("every buy gets a push", T["push7"])
# the rehook: a low hit, the music holds its breath; the tiles fill, the SKILL? stamp
sfx(thud(64, 32, 0.6), T["rehook"] + 0.05, 0, db(-20)); sfx(whoosh(1.2, 200, 2600), T["rehook"] + 0.1, 0, db(-25)); cue("rehook", T["rehook"])
for k in range(10): sfx(tick(2400 + (k % 4) * 80, 0.014, 0.35), T["seven8"] + 0.04 + k * 0.07, -0.4 + k * 0.08, db(-30))
sfx(ding([880, 1318.5], 0.8), T["ten8"] + 0.1, 0, db(-26)); cue("7 of 10", T["ten8"])
sfx(thud(120, 60, 0.25), T["skill8"], 0.2, db(-23)); sfx(tick(1500, 0.04, 0.6), T["skill8"] + 0.01, 0.2, db(-26)); cue("SKILL?", T["skill8"])
# the ball machine: it pops up, fires ten times (pocks above), the tiles fill
sfx(whoosh(1.3, 2600, 400), T["skill8"] + 0.3, 0, db(-26)); sfx(blip(520, 0.12, 0.4), T["rising9"] - 0.4, 0.1, db(-27)); cue("the ball machine", T["rising9"] - 0.4)
sfx(ding([880, 1318.5], 0.9), T["seven9"] + 0.05, 0, db(-25)); cue("random buys: 7 in 10", T["seven9"])
# the wind turns: a reversed gust, his drive into it, short; the sign falls far away; the chart turns, seven wins become three
sfx(gust(2.6, 2600, 200, rev=True), T["wind10"] - 0.2, 0, db(-21)); sfx(gust(2.2, 300, 2200), T["around10"] + 0.3, -0.1, db(-24)); cue("the wind turns", T["wind10"])
sfx(creak(0.6), T["record10"] - 0.15, 0.3, db(-30)); sfx(thud(70, 35, 0.4), T["record10"] + 0.45, 0.3, db(-28)); cue("no record", T["record10"])
sfx(thud(60, 30, 0.7), T["market10"] + 0.02, 0, db(-19)); sfx(whoosh(1.0, 2400, 250), T["market10"] - 0.3, 0, db(-24)); cue("the chart falls", T["market10"])
for k in range(10): sfx(tick(2000 - k * 60, 0.014, 0.35), T["wins10"] + k * 0.04, -0.4 + k * 0.08, db(-30))
sfx(buzz(140, 0.28), T["three10"] + 0.05, 0, db(-24)); cue("seven wins become three", T["three10"])
# the last card: a clear bell, a softer one for the second line, a small one for the check
sfx(whoosh(1.4, 1800, 300), T["b11"] + 0.1, 0, db(-27))
sfx(ding([587.3, 880, 1174.7], 1.6), T["maybe1"], 0, db(-23)); sfx(ding([523.3, 784], 1.4), T["maybe2"], 0, db(-25)); sfx(ding([784, 1174.7], 1.2), T["use"], 0, db(-27)); cue("last card", T["maybe1"])
sfx(gust(3.0, 200, 1800), T["wind11"] - 0.4, 0.2, db(-30))

# ───────── mix: voice in the middle, bed ~14 dB under it, effects on top; the bed ducks a little under the voice
vo, sr = sf.read("audio/vo_proc.wav"); assert sr == SR
V = np.zeros(N); V[:min(N, len(vo))] = vo[:N]
rms = lambda x: float(np.sqrt(np.mean(np.square(x)) + 1e-12))
spk = np.abs(V) > 0.02; vr = rms(V[spk])
envv = signal.sosfilt(signal.butter(2, 6, btype="low", fs=SR, output="sos"), np.abs(V)); envv = envv / (envv.max() + 1e-9)
duck = 1 - 0.32 * np.clip(envv * 3, 0, 1)
mr = rms((MUS[0] + MUS[1]) / 2); mg = vr * db(-11.5) / mr
ML, MR = MUS[0] * mg * duck, MUS[1] * mg * duck
sg = db(8.0); SL, SR_ = SFX[0] * sg, SFX[1] * sg
outL = V + ML + SL; outR = V + MR + SR_
pk = max(np.abs(outL).max(), np.abs(outR).max())
if pk > 0.98: outL /= pk / 0.98; outR /= pk / 0.98
sf.write("audio/mix_raw.wav", np.stack([outL, outR], 1), SR); sf.write("audio/music_only.wav", np.stack([ML, MR], 1), SR); sf.write("audio/sfx_only.wav", np.stack([SL, SR_], 1), SR)
json.dump(sorted(cues), open("audio/cue_list.json", "w"), indent=1)
bed = rms(((ML + MR) / 2)[spk]); sx = (SL + SR_) / 2
print(f"DUR {DUR:.2f}s | voice RMS {20*np.log10(vr):.1f} dBFS | bed under voice {20*np.log10(bed/vr):.1f} dB | sfx peak {20*np.log10(np.abs(sx).max()+1e-9):.1f} dBFS, RMS {20*np.log10(rms(sx)):.1f} | mix peak {pk:.2f}")
