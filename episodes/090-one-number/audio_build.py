# Soundtrack for "One Number" (episode 90): a festive village tune + gentle sound effects, all synthesized.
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

def chalk(dur=0.28):                         # a chalk stroke on the board: a short scratchy band of noise
    n = int(dur * SR); t = np.arange(n) / SR; x = signal.sosfilt(signal.butter(2, [1800, 6500], btype="band", fs=SR, output="sos"), rng.standard_normal(n))
    am = 0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 37 * t)); return x * am * np.sin(np.pi * t / dur) ** 0.6 * 0.9
def swish(dur=0.45):                         # a cup sliding over the counter
    n = int(dur * SR); t = np.arange(n) / SR; x = signal.sosfilt(signal.butter(2, [500, 2400], btype="band", fs=SR, output="sos"), rng.standard_normal(n)); return x * np.sin(np.pi * t / dur) ** 1.4 * 0.7
def clink():                                 # a cup set down on a saucer
    f = rng.uniform(1900, 2600); n = int(0.3 * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for m, a, d in ((1, 1, 0.09), (2.7, 0.5, 0.04), (4.1, 0.25, 0.02)): x += a * np.sin(2 * np.pi * f * m * t) * np.exp(-t / d)
    a = int(0.0008 * SR); x[:a] *= np.linspace(0, 1, a); return x * 0.45
def flipping(dur):                           # a coin spinning in the air: a fast flutter of tiny ticks
    n = int(dur * SR); t = np.arange(n) / SR; x = np.sin(2 * np.pi * 5200 * t) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 21 * t))) * 0.12
    return x * np.sin(np.pi * t / dur) ** 0.8


def rattle(dur, rate=14, f=2400):            # lottery balls tumbling in the machine: a cloud of small random ticks
    n = int(dur * SR); x = np.zeros(n); k = int(dur * rate)
    for _ in range(k):
        i = int(rng.uniform(0, max(1, n - 2000))); tk = tick(rng.uniform(f * 0.6, f * 1.4), 0.012, 0.5); x[i:i + len(tk)] += tk * rng.uniform(0.4, 1.0)
    e = np.minimum(1, np.arange(n) / (0.2 * SR)) * np.minimum(1, (n - np.arange(n)) / (0.3 * SR)); return x * e
def popper():                                # a party popper: a short noise burst with a low thump
    n = int(0.35 * SR); x = signal.sosfilt(signal.butter(2, [900, 7000], btype="band", fs=SR, output="sos"), rng.standard_normal(n)) * env_exp(n, 0.05, 0.001)
    th = thud(140, 60, 0.3); x[:len(th)] += th * 0.6; return x
def cheer(dur):                              # neighbours cheering: a crowd murmur with a swell
    l, r = murmur(dur); n = len(l); t = np.arange(n) / SR; sw = np.minimum(1, t / 0.4) * (0.6 + 0.4 * np.sin(np.pi * np.minimum(1, t / dur)))
    return l * sw * 1.8, r * sw * 1.8
def horn():                                  # a friendly two-tone car horn
    n = int(0.42 * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for f, a, b in ((440, 0.0, 0.18), (554, 0.22, 0.42)):
        m = (t >= a) & (t < b); x[m] += signal.square(2 * np.pi * f * t[m], 0.5) * 0.3
    return signal.sosfilt(signal.butter(2, [300, 2500], btype="band", fs=SR, output="sos"), x) * 0.8
def step():                                  # a footstep on the pavement
    n = int(0.09 * SR); x = signal.sosfilt(signal.butter(2, [120, 900], btype="band", fs=SR, output="sos"), rng.standard_normal(n)); return x * env_exp(n, 0.02, 0.002)
def paper(dur=0.3):                          # a ticket passed across a counter
    n = int(dur * SR); t = np.arange(n) / SR; x = signal.sosfilt(signal.butter(2, [2500, 9000], btype="band", fs=SR, output="sos"), rng.standard_normal(n)); return x * np.sin(np.pi * t / dur) ** 1.5 * 0.6
def rise(dur=0.5, f0=330, f1=990):           # a coin's chart jumping up
    n = int(dur * SR); t = np.arange(n) / SR; f = f0 * (f1 / f0) ** (t / dur); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / dur) ** 0.7 * 0.5

# ───────── music: D minor, 92 BPM. A bright festive tune in the village, steady through the logic, a held breath on the rehook, slow notes at the end.
BEAT = 60 / 92
CH = {"Dm": ["D", "F", "A"], "Dm9": ["D", "F", "A", "E"], "Bb": ["Bb", "D", "F"], "Bb7": ["Bb", "D", "F", "A"], "F": ["F", "A", "C"], "C": ["C", "E", "G"], "Gm": ["G", "Bb", "D"], "A": ["A", "C#", "E"], "As": ["A", "D", "E"]}
ROOT = {"Dm": "D2", "Dm9": "D2", "Bb": "Bb1", "Bb7": "Bb1", "F": "F2", "C": "C2", "Gm": "G1", "A": "A1", "As": "A1"}
PROG = [(0, "Dm9"), (T["beat2"], "F"), (T["turn"], "Gm"), (T["crypto2"], "As"), (T["b3"], "F"), (T["every4"], "C"), (T["b5"], "Bb"), (T["wins5a"], "F"), (T["not5"], "Dm"),
        (T["b6"], "Bb"), (T["rehook"], "As"), (T["b8"], "Dm"), (T["bad8"], "Gm"), (T["all8"], "A"), (T["b9"], "F"), (T["same9"], "C"), (T["b10"], "Bb"), (T["one10"], "Gm"), (T["bets10"], "A"),
        (T["b11"], "Dm9"), (T["ten11"], "Bb7"), (T["b12"], "Dm9"), (T["maybe2"], "Bb7"), (T["end"] + 0.4, "Dm9"), (DUR, "Dm9")]
def chord_at(t):
    c = PROG[0][1]
    for tt, cc in PROG:
        if t >= tt - 1e-6: c = cc
    return c
def tones(c, lo_oct):
    out = []
    for o in (lo_oct, lo_oct + 1):
        for n in CH[c][:3]: out.append(hz(f"{n}{o}"))
    out.sort(); return out
for (t0, c), (t1, _) in zip(PROG[:-1], PROG[1:]):
    d = t1 - t0; lvl = 0.8 if t0 >= T["b12"] - 0.1 else 0.55 if T["rehook"] <= t0 < T["b8"] else 1.0
    fr = [hz(f"{n}{3 if n in ('D', 'E', 'F', 'C', 'C#') else 2}") * (2 if n in ("G", "A", "Bb") else 1) for n in CH[c]]
    mus(pad(fr, d), t0 - 0.25, 0, 0.9 * lvl); mus(pad([f * 2 for f in fr[:3]], d, 1.4), t0 - 0.25, 0, 0.28 * lvl); mus(bass(hz(ROOT[c]), d), t0, 0, 0.55 * lvl)
def arp(t0, t1, step_, pat, lo, gain, kind=pluck, sw=0.0):
    k = 0; t = t0
    while t < t1 - 0.05:
        ts = tones(chord_at(t + 0.02), lo); f = ts[pat[k % len(pat)] % len(ts)]
        mus(kind(f), t + (sw if k % 2 else 0), 0.35 * np.sin(k * 1.9), gain * (1.0 if k % 2 == 0 else 0.72)); k += 1; t += step_
def drums(t0, t1, gain):
    t = t0; k = 0
    while t < t1 - 0.1:
        b = k % 8
        if b in (0, 5): mus(doum(), t, 0, gain)
        if b in (2, 3, 6): mus(tek(1900 if b != 3 else 2300), t, 0.25 if b == 3 else -0.2, gain * (0.34 if b == 3 else 0.42))
        k += 1; t += BEAT / 2
arp(0.0, T["turn"] - 0.1, BEAT / 2, [0, 2, 4, 2, 3, 5, 4, 2], 4, 0.3, kalimba)                    # the village on draw day: bright and quick
drums(T["match"], T["turn"] - 0.2, 0.22)
arp(T["crypto2"] + 0.3, T["b4"] - 0.1, BEAT, [0, 2, 1, 3], 3, 0.34)                               # the turn: slower, lower
arp(T["b4"] + 0.2, T["b6"] - 0.2, BEAT / 2, [0, 2, 3, 2, 4, 3, 2, 1], 3, 0.36)                    # one shop, the village splits them
drums(T["b5"] + 0.05, T["not5"] - 0.1, 0.24)
arp(T["b6"] + 0.05, T["rehook"] - 0.15, BEAT / 2, [0, 2, 4, 5, 4, 2, 3, 1], 4, 0.3, kalimba)      # ten coins (the music holds its breath on the rehook)
arp(T["b8"] + 0.15, T["bad8"] - 0.1, BEAT / 2, [0, 1, 2, 3, 4, 3, 2, 1], 3, 0.36)                 # they move with bitcoin
arp(T["b9"] + 0.15, T["b11"] - 0.3, BEAT / 2, [0, 2, 4, 2, 3, 5, 4, 2], 3, 0.36)                  # same ticket, one or two bets
drums(T["b9"] + 0.15, T["one10"] - 0.15, 0.24)
arp(T["b11"] + 0.2, T["b12"] - 0.45, BEAT, [0, 2, 1, 3], 3, 0.32)                                 # one ticket, one bet: steady
MEL = ["A4", None, "F4", "D4", None, "F4", "E4", None, "D4", None, None, "A3"]                       # the last line: a few slow notes, then quiet
for k, n in enumerate(MEL):
    if n: mus(kalimba(hz(n) * 2, 2.2), T["b12"] + 0.3 + k * BEAT, 0.15, 0.22)
t = np.arange(N) / SR; fo = np.minimum(1, (DUR - t) / 1.6) ** 1.2
for ch in MUS: ch *= fo

# ───────── sound effects
cues = []
def cue(name, t): cues.append((round(t, 2), name))
def bell2(f, dur=0.9):                       # a church-style bell for the town hall clock
    n = int(dur * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for m, a, d in ((1, 1, dur / 3), (2.0, 0.5, dur / 5), (2.76, 0.4, dur / 6), (5.4, 0.15, dur / 10)): x += a * np.sin(2 * np.pi * f * m * t) * np.exp(-t / d)
    a = int(0.003 * SR); x[:a] *= np.linspace(0, 1, a); return x * 0.45
def fall(dur=0.6, f0=880, f1=180):           # a chart dropping
    n = int(dur * SR); t = np.arange(n) / SR; f = f0 * (f1 / f0) ** (t / dur); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / dur) ** 0.6 * 0.5
sfx(thud(85, 42, 0.42), 0.0, 0, db(-24)); sfx(ding([587.3, 880, 1174.7], 1.3), 0.0, 0, db(-27)); cue("first frame", 0.0)
# the village: a soft murmur and air whenever we are down in it
sfx(murmur(T["crypto2"] + 0.8), 0.0, 0, db(-34)); sfx(noise_bed(DUR, 300, 2400, 0.08, 0.5, 1.0), 0.0, 0, db(-44)); cue("village air", 0.0)
# the draw rolls: the digits tick over, then lock one by one
for k in range(int(T["lock"] / 0.11)): sfx(tick(2600 + (k % 3) * 200, 0.014, 0.5), 0.05 + k * 0.11, -0.2, db(-34))
for k, tl in enumerate(CU["lock"]): sfx(blip([523.3, 587.3, 659.3, 784, 880][k], 0.1), tl, -0.4 + k * 0.2, db(-26))
cue("the draw rolls", 0.05); cue("the digits lock", CU["lock"][0])
# MATCH: poppers, the street cheers, the town hall bell
for k in range(4): sfx(popper(), T["match"] + k * 0.13, [-0.5, 0.4, -0.2, 0.6][k], db(-24))
sfx(cheer(T["turn"] + 0.6 - T["match"]), T["match"], 0, db(-29)); sfx(ding([659.3, 987.8, 1318.5], 1.1), T["match"] + 0.02, 0, db(-24)); cue("MATCH, the street cheers", T["match"])
for k in range(3): sfx(bell2(392 if k % 2 == 0 else 330, 1.0), T["match"] + 0.5 + k * 0.62, 0.3, db(-31))
# the screen changes picture: a wipe, each with a whoosh; the turn gets a low hit
for tm, m in CU["modes"]:
    sfx(whoosh(0.5, 500, 3200), tm - 0.05, 0, db(-28)); cue("screen: " + m, tm)
sfx(thud(64, 32, 0.6), T["mWallet"] + 0.05, 0, db(-18)); sfx(ding([392, 587.3], 1.0), T["mWallet"] + 0.15, 0, db(-27)); cue("the turn", T["mWallet"])
sfx(blip(784, 0.1, 0.2), T["village2"], 0, db(-28)); sfx(blip(392, 0.3, 0.5), T["why3"] - 0.02, 0.2, db(-25)); cue("why?", T["why3"])
# one shop, every copy: the tickets fan out over the kiosk (a paper flick each), about two hundred
for k, tp in enumerate(CU["fanIn"]): sfx(paper(0.18), tp, -0.5 + (k % 8) * 0.14, db(-30))
sfx(ding([784, 1174.7], 0.9), T["hundred4"], 0, db(-25)); cue("about two hundred", T["hundred4"])
# the village splits them: the tickets fly to every door
sfx(whoosh(1.3, 300, 2600), T["fly"], 0, db(-29)); cue("the tickets fly to every door", T["fly"])
for k, tl in enumerate(CU["fly"]): sfx(tick(2200 + (k % 4) * 150, 0.02, 0.4), tl, -0.6 + (k % 8) * 0.17, db(-30))
# everyone wins / everyone loses
for k in range(3): sfx(popper(), T["cheer2"] + 0.05 + k * 0.14, [-0.4, 0.3, 0][k], db(-26))
sfx(cheer(T["not5"] - T["cheer2"]), T["cheer2"], 0, db(-30)); sfx(ding([698.5, 1046.5], 0.9), T["every5a"], 0, db(-25)); cue("everyone wins", T["every5a"])
sfx(blip(220, 0.45, -0.35), T["every5b"] - 0.02, 0, db(-24)); sfx(thud(70, 38, 0.5), T["every5b"], 0, db(-22)); cue("everyone loses", T["every5b"])
# ten coins pop out over your head, then spread
for k, tc in enumerate(CU["cards"]): sfx(blip(523.3 * 2 ** (k / 12 * 1.2), 0.09), tc, -0.6 + k * 0.13, db(-28))
cue("ten coins", CU["cards"][0]); sfx(whoosh(0.5, 800, 3600), T["spread6"] - 0.05, 0, db(-31))
# rehook: ten names, ten charts
sfx(thud(64, 32, 0.6), T["rehook"] + 0.05, 0, db(-22)); sfx(whoosh(0.6, 300, 2400), T["rehook"] + 0.15, 0, db(-28)); cue("rehook", T["rehook"])
for k in range(10): sfx(tick(1800 + k * 90, 0.016, 0.4), T["names7"] + k * (T["feels7"] - T["names7"]) / 10, -0.5 + k * 0.1, db(-31))
sfx(blip(392, 0.3, 0.5), T["chances7"] - 0.05, 0.2, db(-26)); cue("ten chances?", T["chances7"])
# bitcoin: the tiles copy its line; the bad day: the line drops, all ten go red at once
sfx(ding([523.3, 784], 0.8), T["move8"], 0, db(-28)); cue("they move with bitcoin", T["move8"])
sfx(fall(0.7), T["bad8"] + 0.02, 0, db(-22)); sfx(thud(62, 30, 0.7), T["bad8"] + 0.12, 0, db(-19)); cue("bad day: all red", T["bad8"])
sfx(thud(80, 40, 0.4), T["all8"] - 0.02, 0, db(-24))
# different names, same ticket: the cards flip one after another
for k, tf in enumerate(CU["flips"]): sfx(tick(2400 + (k % 5) * 120, 0.02, 0.35), tf, -0.5 + k * 0.1, db(-29))
sfx(ding([587.3, 880, 1174.7], 1.1), T["same9"], 0, db(-24)); cue("same ticket", T["same9"])
# they slide together: one or two bets
sfx(whoosh(1.1, 400, 2400), T["merge0"], 0, db(-30)); sfx(ding([659.3, 987.8], 1.0), T["one10"], 0, db(-25)); cue("one or two bets", T["one10"])
# the tickets fly back from every door into one; one bet
sfx(whoosh(1.3, 300, 2600), T["back0"], 0, db(-30)); cue("the tickets fly back into one", T["back0"])
for k, tb in enumerate(CU["back"]): sfx(paper(0.16), tb, -0.6 + (k % 8) * 0.17, db(-31))
sfx(ding([784, 1174.7], 0.9), T["ticket11"], 0, db(-26)); cue("one ticket", T["ticket11"])
sfx(ding([659.3, 987.8, 1318.5], 1.0), T["oneBet"] + 0.05, 0, db(-26)); cue("one bet", T["oneBet"])
# dusk, the last card
sfx(noise_bed(DUR - T["b12"], 150, 700, 0.1, 0.6, 1.5), T["b12"], 0, db(-37)); cue("dusk", T["b12"])
sfx(ding([587.3, 880, 1174.7], 1.6), T["maybe1"], 0, db(-23)); sfx(ding([523.3, 784], 1.4), T["maybe2"], 0, db(-25)); sfx(ding([784, 1174.7], 1.2), T["use"], 0, db(-27)); cue("last card", T["maybe1"])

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
hp = signal.butter(2, 40, btype="high", fs=SR, output="sos"); outL = signal.sosfiltfilt(hp, outL); outR = signal.sosfiltfilt(hp, outR)   # below 40 Hz: the AAC encode turned it into a -0.3 dBFS true peak at 27.7 s (episode 88)
pk = max(np.abs(outL).max(), np.abs(outR).max())
if pk > 0.98: outL /= pk / 0.98; outR /= pk / 0.98
sf.write("audio/mix_raw.wav", np.stack([outL, outR], 1), SR); sf.write("audio/music_only.wav", np.stack([ML, MR], 1), SR); sf.write("audio/sfx_only.wav", np.stack([SL, SR_], 1), SR)
json.dump(sorted(cues), open("audio/cue_list.json", "w"), indent=1)
bed = rms(((ML + MR) / 2)[spk]); sx = (SL + SR_) / 2
print(f"DUR {DUR:.2f}s | voice RMS {20*np.log10(vr):.1f} dBFS | bed under voice {20*np.log10(bed/vr):.1f} dB | sfx peak {20*np.log10(np.abs(sx).max()+1e-9):.1f} dBFS, RMS {20*np.log10(rms(sx)):.1f} | mix peak {pk:.2f}")
