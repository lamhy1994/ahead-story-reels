# Soundtrack for "The Eighth Fold" (episode 41, turn format): a bright classroom bed + paper and coin sounds, all synthesized.
# Reads audio/cues.json (exported from the scene) so every sound sits on the picture.
import json, numpy as np, soundfile as sf
from scipy import signal
SR = 48000
CU = json.load(open("audio/cues.json")); T = CU["T"]; DUR = CU["DUR"]; N = int(DUR * SR)
OPEN = CU.get("open", {}); ARM = CU.get("arm", "N")
rng = np.random.default_rng(1241)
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
def pluck(f, dur=1.9, bright=1.0):
    n = int(dur * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for k in range(1, 11):
        if f * k > 9000: break
        x += (bright ** (k - 1)) / k ** 1.15 * np.sin(2 * np.pi * f * k * (1 + 0.0004 * k * k) * t) * np.exp(-t * (1.7 + 0.85 * k))
    a = int(0.003 * SR); x[:a] *= np.linspace(0, 1, a); return x * 0.6
def kalimba(f, dur=1.3):
    n = int(dur * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.32) + 0.3 * np.sin(2 * np.pi * f * 3.01 * t) * np.exp(-t / 0.07) + 0.12 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t / 0.03)
    a = int(0.002 * SR); x[:a] *= np.linspace(0, 1, a); return x * 0.5
def pad(freqs, dur, att=0.9, rel=1.4):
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
def coin(lo=2300, hi=3900):                  # small bright clink
    f = rng.uniform(lo, hi); n = int(0.26 * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for m, a, d in ((1, 1, 0.07), (1.47, 0.6, 0.05), (2.36, 0.4, 0.035), (3.3, 0.22, 0.02)): x += a * np.sin(2 * np.pi * f * m * t) * np.exp(-t / d)
    a = int(0.0008 * SR); x[:a] *= np.linspace(0, 1, a); return x * 0.5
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
def murmur(dur, lo=280, hi=1500, fade=0.6):  # a crowd far off (the match on the TV)
    n = int(dur * SR); t = np.arange(n) / SR; out = []
    for ch in range(2):
        x = rng.standard_normal(n); x = signal.sosfilt(signal.butter(2, [lo, hi], btype="band", fs=SR, output="sos"), x)
        am = signal.sosfilt(signal.butter(2, 5, btype="low", fs=SR, output="sos"), np.abs(rng.standard_normal(n))); am = am / (am.max() + 1e-9)
        out.append(x * (0.35 + 0.65 * am) * np.minimum(1, t / fade) * np.minimum(1, (dur - t) / fade))
    return out[0], out[1]
def crunch(dur=0.16):                        # a crisp, bitten
    n = int(dur * SR); x = rng.standard_normal(n) * (rng.random(n) < 0.35); x = signal.sosfilt(signal.butter(2, [1800, 7500], btype="band", fs=SR, output="sos"), x)
    return x * env_exp(n, dur / 3, 0.002) * 2.4
def crinkle(dur=0.4):                        # a crisp packet
    n = int(dur * SR); t = np.arange(n) / SR; x = rng.standard_normal(n) * (rng.random(n) < 0.08) * 3.0
    x = signal.sosfilt(signal.butter(2, [2500, 11000], btype="band", fs=SR, output="sos"), x); return x * np.sin(np.pi * t / dur) ** 0.6
def rattle(dur=0.5, k=26, lo=3000, hi=5200):  # sweets or crumbs falling
    n = int(dur * SR); x = np.zeros(n)
    for _ in range(k):
        i = int(rng.uniform(0, 0.85) * n); b = tick(rng.uniform(lo, hi), 0.012, 0.4); m = min(len(b), n - i); x[i:i + m] += b[:m] * rng.uniform(0.4, 1.0)
    return x
def pop(f=520): n = int(0.09 * SR); t = np.arange(n) / SR; ff = f * (1 + 1.4 * np.exp(-t / 0.012)); return np.sin(2 * np.pi * np.cumsum(ff) / SR) * env_exp(n, 0.025, 0.001)

def whistle(dur=0.55):                       # a referee's pea whistle: a bright tone with a fast warble
    n = int(dur * SR); t = np.arange(n) / SR; f = 3050 + 160 * np.sin(2 * np.pi * 38 * t)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.25 * np.sin(4 * np.pi * np.cumsum(f) / SR) + 0.15 * rng.standard_normal(n)
    e = np.minimum(1, t / 0.02) * np.minimum(1, (dur - t) / 0.08); return x * e * 0.5
def cheer(dur=1.6, lo=500, hi=3200):         # a crowd swelling (band noise with a rise and fall)
    n = int(dur * SR); t = np.arange(n) / SR; out = []
    for ch in range(2):
        x = signal.sosfilt(signal.butter(2, [lo, hi], btype="band", fs=SR, output="sos"), rng.standard_normal(n))
        out.append(x * np.sin(np.pi * np.minimum(1, t / dur)) ** 1.5)
    return out[0], out[1]
def spin(dur=2.6, f0=900):                   # a big coin spinning: a ringing tone with a fast tremolo
    n = int(dur * SR); t = np.arange(n) / SR; r = 9 + 4 * t / dur
    x = (np.sin(2 * np.pi * f0 * t) + 0.5 * np.sin(2 * np.pi * f0 * 2.71 * t)) * (0.55 + 0.45 * np.sin(2 * np.pi * r * t)); return x * np.minimum(1, t / 0.05) * np.minimum(1, (dur - t) / 0.3) * 0.4

def fold(dur=0.16, lo=1800, hi=9000):       # a sheet of paper swung over and pressed flat: a crisp swish, then a soft tap
    n = int(dur * SR); t = np.arange(n) / SR; x = signal.sosfilt(signal.butter(2, [lo, hi], btype="band", fs=SR, output="sos"), rng.standard_normal(n))
    sw = x * np.sin(np.pi * np.minimum(1, t / dur)) ** 1.4 * 0.9
    return sw
def press():
    x = thud(180, 110, 0.09) * 0.8; y = tick(2400, 0.02, 0.8) * 0.5; x[:len(y)] += y; return x
def creak(dur=0.45, f0=180, f1=120):        # paper that will not bend: a strained low rub
    n = int(dur * SR); t = np.arange(n) / SR; f = f0 + (f1 - f0) * t / dur + 12 * np.sin(2 * np.pi * 23 * t)
    x = signal.sawtooth(2 * np.pi * np.cumsum(f) / SR) * 0.3 + 0.4 * signal.sosfilt(signal.butter(2, [300, 1600], btype="band", fs=SR, output="sos"), rng.standard_normal(n))
    return x * np.sin(np.pi * t / dur) ** 0.8 * 0.6
def bonk(f=196, dur=0.32):                   # a loss: a short falling tone
    n = int(dur * SR); t = np.arange(n) / SR; ff = f * (1 - 0.35 * t / dur); return (np.sin(2 * np.pi * np.cumsum(ff) / SR) + 0.3 * np.sin(4 * np.pi * np.cumsum(ff) / SR)) * env_exp(n, dur / 3.5, 0.004)
def chatter(dur, fade=0.8):                  # a classroom: soft voices far off
    n = int(dur * SR); t = np.arange(n) / SR; out = []
    for ch in range(2):
        x = signal.sosfilt(signal.butter(2, [350, 2400], btype="band", fs=SR, output="sos"), rng.standard_normal(n))
        am = signal.sosfilt(signal.butter(2, 7, btype="low", fs=SR, output="sos"), np.abs(rng.standard_normal(n))); am = am / (am.max() + 1e-9)
        out.append(x * (0.25 + 0.75 * am ** 1.5) * np.minimum(1, t / fade) * np.minimum(1, (dur - t) / fade))
    return out[0], out[1]
def spin(dur=0.9, f0=1180):                  # a coin spinning in the air
    n = int(dur * SR); t = np.arange(n) / SR; r = 11 + 5 * t / dur
    x = (np.sin(2 * np.pi * f0 * t) + 0.5 * np.sin(2 * np.pi * f0 * 2.71 * t)) * (0.55 + 0.45 * np.sin(2 * np.pi * r * t)); return x * np.minimum(1, t / 0.05) * np.minimum(1, (dur - t) / 0.2) * 0.4

# ───────── music: C major in the classroom; A minor on the turn; the tower climbs F G Am; the trades in D minor; the rehook holds its breath; back to C for the ending. 100 BPM.
BEAT = 0.6
CH = {"C": ["C", "E", "G"], "G": ["G", "B", "D"], "Am": ["A", "C", "E"], "F": ["F", "A", "C"], "Dm": ["D", "F", "A"], "E": ["E", "G#", "B"], "Em9": ["E", "G", "B", "F#"], "Fmaj7": ["F", "A", "C", "E"]}
ROOT = {"C": "C2", "G": "G1", "Am": "A1", "F": "F1", "Dm": "D2", "E": "E2", "Em9": "E2", "Fmaj7": "F1"}
PROG = [(0, "C"), (T["beat2"], "G"), (T["stuck"], "Am"), (T["turn"], "Am"), (T["wall"], "F"), (T["why"], "G"), (T["b4"], "C"), (T["doubles"], "F"), (T["b5"], "G"), (T["n128a"], "Am"),
        (T["block"], "F"), (T["b6"], "Dm"), (T["double6"], "Am"), (T["b7"], "Dm"), (T["b8"], "E"), (T["trade8"], "Am"), (T["n128b"], "F"), (T["first"], "E"), (T["rehook"], "Em9"),
        (T["b10"], "Am"), (T["n200"], "F"), (T["tails"], "G"), (T["likely"], "C"), (T["b11"], "F"), (T["nobody"], "Dm"), (T["b12"], "Fmaj7"), (T["maybe2"], "C"), (T["end"] + 0.4, "C"), (DUR, "C")]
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
    d = t1 - t0
    if d <= 0.05: continue
    lvl = 0.62 if T["rehook"] <= t0 < T["b10"] else 0.85 if t0 >= T["b12"] - 0.1 else 1.0
    fr = [hz(f"{n}3") for n in CH[c]]
    mus(pad(fr, d), t0 - 0.25, 0, 0.9 * lvl); mus(pad([f * 2 for f in fr[:3]], d, 1.4), t0 - 0.25, 0, 0.24 * lvl); mus(bass(hz(ROOT[c]), d), t0, 0, 0.55 * lvl)
def arp(t0, t1, step, pat, lo, gain, kind=pluck, sw=0.0):
    k = 0; t = t0
    while t < t1 - 0.05:
        ts = tones(chord_at(t + 0.02), lo); f = ts[pat[k % len(pat)] % len(ts)]
        mus(kind(f), t + (sw if k % 2 else 0), 0.35 * np.sin(k * 1.9), gain * (1.0 if k % 2 == 0 else 0.72)); k += 1; t += step
def shaker(t0, t1, gain):
    t = t0; k = 0
    while t < t1 - 0.1:
        mus(tek(5200 if k % 2 else 6400), t, 0.2 * np.sin(k), gain * (0.55 if k % 4 == 0 else 0.32)); k += 1; t += BEAT / 2
def drums(t0, t1, gain):
    t = t0; k = 0
    while t < t1 - 0.1:
        b = k % 8
        if b in (0, 5): mus(doum(), t, 0, gain)
        if b in (2, 6): mus(tek(1900), t, -0.2, gain * 0.42)
        k += 1; t += BEAT / 2
arp(0.0, T["turn"] - 0.1, BEAT / 2, [0, 2, 4, 2, 3, 5, 4, 2], 4, 0.3, kalimba)                    # the classroom: light and quick
shaker(0.0, T["turn"] - 0.15, 0.2)
arp(T["turn"] + 0.3, T["why"] - 0.05, BEAT, [0, 2, 1, 3], 3, 0.34)                                  # the turn: slower, lower
arp(T["b4"] + 0.1, T["block"] - 0.1, BEAT / 2, [0, 2, 3, 4, 3, 5, 4, 6], 3, 0.3)                   # the tower climbs
arp(T["b6"] + 0.2, T["rehook"] - 0.15, BEAT / 2, [0, 2, 1, 3, 2, 4, 3, 1], 3, 0.32)               # the trades
drums(T["b6"] + 0.2, T["rehook"] - 0.2, 0.2)
arp(T["b10"] + 0.1, T["b11"] - 0.2, BEAT / 2, [0, 2, 1, 3, 2, 4, 3, 1], 3, 0.3)                   # the coin flips (the music held its breath on the rehook)
drums(T["flip"], T["b11"] - 0.3, 0.17)
arp(T["b11"] + 0.25, T["b12"] - 0.2, BEAT, [0, 2, 4, 2], 4, 0.22, kalimba)                          # paper stops you, nothing stops the trades
MEL = ["E5", None, "D5", "C5", None, "G4", "A4", None, "G4", None, None, "C5"]                       # the last line: a few slow notes, then quiet
for k, n in enumerate(MEL):
    if n: mus(kalimba(hz(n), 2.2), T["b12"] + 0.2 + k * BEAT, 0.15, 0.24)
t = np.arange(N) / SR; fo = np.minimum(1, (DUR - t) / 1.6) ** 1.2
for ch in MUS: ch *= fo

# ───────── sound effects
cues = []
def cue(name, t): cues.append((round(t, 2), name))
sfx(thud(85, 42, 0.42), 0.0, 0, db(-26)); sfx(ding([523.25, 659.25, 783.99], 1.3), 0.0, 0, db(-28)); cue("first frame", 0.0)
sfx(chatter(T["turn"] + 1.0), 0.0, 0, db(-27)); cue("the classroom", 0.0)
for k, (a, b) in enumerate(CU["you"]):                                                                # your folds, quicker and quicker
    sfx(fold(min(0.2, max(0.08, b - a))), max(0.0, a), -0.1, db(-21)); sfx(press(), max(0.0, b - 0.02), -0.1, db(-22 + k * 0.4))
cue("your folds", 0.0)
r2 = np.random.default_rng(7)
for k in range(14): sfx(fold(0.12, 2200, 9500), 0.1 + r2.uniform(0, 3.2), 0.8 * np.sin(k * 1.7), db(-31))
cue("the class folds too", 0.1)
sfx(thud(120, 60, 0.3), T["beat2"], 0, db(-19)); sfx(pop(560), T["beat2"] + 0.03, 0.1, db(-23)); sfx(ding([783.99, 987.77, 1174.66], 1.0), T["beat2"] + 0.08, 0, db(-25)); cue("beat 2: the seventh fold lands", T["beat2"])
sfx(creak(0.55), T["stuck"] - 0.25, -0.1, db(-21)); sfx(press(), T["stuck"] + 0.32, -0.1, db(-23)); sfx(bonk(220, 0.3), T["stuck"] + 0.12, 0, db(-24)); cue("the eighth fold won't go", T["stuck"])
# the turn: a low hit, up over the class, the board flips into your trades
sfx(thud(64, 32, 0.6), T["turn"] + 0.06, 0, db(-17)); sfx(whoosh(0.8, 300, 2600), T["turn"] + 0.2, 0, db(-24)); cue("the turn: up over the class", T["turn"])
sfx(whoosh(0.3, 1200, 5200), T["boardFlip"] - 0.14, 0, db(-24)); sfx(blip(880, 0.08), T["boardFlip"] + 0.05, 0, db(-25)); sfx(blip(660, 0.1), T["boardFlip"] + 0.16, 0, db(-26)); cue("the board flips: your trades", T["boardFlip"])
sfx(bonk(185, 0.3), T["trade2"] + 0.1, 0.2, db(-27)); cue("a red candle", T["trade2"])
sfx(whoosh(0.9, 2600, 400), T["why"] + 0.05, 0, db(-25)); cue("here's why: back to the block", T["why"])
# the layers double: a rising pluck for every doubling, the counter lands on 128
st = (T["tw1"] - T["tw0"]) / 7
for k in range(8):
    sfx(fold(0.1, 2600, 9500), T["tw0"] + k * st, 0.3 * np.sin(k), db(-26)); sfx(blip(392 * 2 ** (k * 2 / 12), 0.12), T["tw0"] + k * st + 0.02, 0, db(-25))
cue("the layers double", T["tw0"])
sfx(ding([523.25, 783.99, 1046.5, 1318.51], 1.3), T["n128a"] + 0.05, 0, db(-22)); cue("128 layers", T["n128a"])
sfx(whoosh(0.5, 3600, 500), T["col0"], 0, db(-24)); sfx(thud(140, 70, 0.2), T["col1"] - 0.05, 0, db(-22)); cue("the tower closes into the block", T["col0"])
sfx(creak(0.5, 200, 140), T["thick"] - 0.1, -0.1, db(-22)); sfx(press(), T["bend"] + 0.3, -0.1, db(-24)); cue("too thick to bend", T["thick"])
sfx(whoosh(1.1, 300, 2400), T["bend"] + 0.2, 0, db(-25)); cue("over the class to the table", T["bend"] + 0.2)
# the trades: clinks as a stack rises, a bonk when it loses
for k, (a, l) in enumerate(CU["stk"]):
    nclink = min(10, 1 + k * 2)
    for j in range(nclink): sfx(coin(), a + j * (0.14 + 0.03 * k) / nclink, 0.4 * np.sin(k + j), db(-25 - 0.3 * j))
    if l < 90: sfx(bonk(196 * 2 ** (-k / 24), 0.3), l, 0.1, db(-21)); sfx(tick(900, 0.03, 0.5), l + 0.02, 0, db(-27))
cue("the doubling trades", CU["stk"][0][0])
a7 = CU["stk"][7][0]
sfx(whoosh(T["big1"] - a7 + 0.3, 300, 3800), a7 - 0.1, 0, db(-23))
for j in range(16): sfx(coin(2000, 3400), a7 + j * (T["big1"] - a7) / 16, 0.5 * np.sin(j * 1.3), db(-27))
sfx(ding([440, 659.25, 880], 1.2), T["n128b"] + 0.05, 0, db(-21)); cue("the 128 stack", a7)
sfx(noise_bed(0.6, 3000, 9000, 0.3, 0.2, 0.1), T["ghost0"], -0.3, db(-28)); sfx(blip(1046.5, 0.14), T["ghost0"] + 0.3, -0.3, db(-26)); cue("128 layers beside it", T["ghost0"])
sfx(pop(620), T["first"] - 0.15, 0, db(-24)); cue("the ledger", T["first"] - 0.15)
# the rehook: the music holds its breath; up over the class; the seven red stacks pulse in a row
sfx(thud(60, 30, 0.7), T["rehook"] + 0.05, 0, db(-19)); sfx(whoosh(1.3, 300, 2200), T["rehook"] + 0.2, 0, db(-25)); cue("rehook", T["rehook"])
for k in range(7): sfx(blip(330 * 2 ** (k / 12), 0.1), T["pulse0"] + k * 0.13, 0.5 * np.sin(k * 1.7), db(-26))
cue("seven in a row", T["pulse0"])
sfx(blip(392, 0.25, 0.35), T["never"] + 0.05, 0, db(-26)); cue("never?", T["never"])
# it does: the coin, 200 flips, the run of seven, 54%
sfx(thud(90, 45, 0.35), T["does"], 0, db(-21)); cue("it does", T["does"])
sfx(spin(0.9), T["flip"] - 0.05, 0, db(-25)); sfx(tick(3400, 0.03, 0.4), T["flip"] - 0.05, 0, db(-24)); cue("a coin is flipped", T["flip"])
for k in range(34): sfx(tick(2000 + (k % 2) * 800, 0.014, 0.35), T["flips0"] + k * (T["flips1"] - T["flips0"]) / 34, 0.5 * np.sin(k * 2.1), db(-29))
cue("200 flips fill the card", T["flips0"])
for k in range(7): sfx(blip(659.25 * 2 ** (-k / 12), 0.07), T["run"] + k * 0.06, 0.3, db(-25))
cue("seven tails in a row light up", T["run"])
sfx(ding([523.25, 783.99, 1046.5], 1.2), T["meter"] + 0.15, 0, db(-22)); cue("54%", T["meter"])
# paper stops you; nobody stops you
sfx(whoosh(0.8, 2600, 400), T["b11"] + 0.05, 0, db(-25)); cue("back to the block", T["b11"])
sfx(creak(0.6, 190, 120), T["try2"], -0.1, db(-21)); sfx(bonk(175, 0.34), T["fold11"] - 0.1, 0, db(-22)); cue("the paper says no", T["try2"])
sfx(whoosh(T["g256b"] - T["g256a"] + 0.4, 250, 3600), T["g256a"] - 0.1, 0.1, db(-22))
for j in range(20): sfx(coin(1800, 3600), T["g256a"] + j * (T["g256b"] - T["g256a"]) / 20, 0.5 * np.sin(j * 1.1), db(-28 + 0.2 * j))
cue("the 256 rises: nothing says no", T["g256a"])
# the ending: back to the class; the last card
sfx(whoosh(1.4, 2400, 300), T["b12"] + 0.05, 0, db(-26)); sfx(chatter(DUR - T["b12"], 1.0), T["b12"], 0, db(-32)); cue("back to the class", T["b12"])
sfx(ding([783.99, 1174.66, 1567.98], 1.6), T["maybe1"], 0, db(-23)); sfx(ding([587.33, 880], 1.4), T["maybe2"], 0, db(-25)); sfx(ding([880, 1318.51], 1.2), T["use"], 0, db(-27)); cue("last card", T["maybe1"])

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
