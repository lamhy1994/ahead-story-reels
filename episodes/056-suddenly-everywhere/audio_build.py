# Soundtrack for "Suddenly Everywhere" (episode 56, turn format): soft music + gentle sound effects, all synthesized.
# Reads audio/cues.json (exported from the scene) so every sound sits on the picture.
import json, numpy as np, soundfile as sf
from scipy import signal
SR = 48000
CU = json.load(open("audio/cues.json")); T = CU["T"]; DUR = CU["DUR"]; N = int(DUR * SR)
OPEN = CU.get("open", {}); ARM = CU.get("arm", "K")          # the opening from the hook lab and the CTA arm (scene.js exports them)
rng = np.random.default_rng(1209)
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

# ───────── music: G major leaning to E minor, 88 BPM. Bright and quick on the morning street, lower at the turn, muffled while the street dims,
# a playful bounce for the ball game, a held breath on the rehook, a few slow notes under the last line.
BEAT = 60 / 88
CH = {"G": ["G", "B", "D"], "D": ["D", "F#", "A"], "Em": ["E", "G", "B"], "C": ["C", "E", "G"], "Am": ["A", "C", "E"], "Bm": ["B", "D", "F#"], "Cmaj7": ["C", "E", "G", "B"], "Em9": ["E", "G", "B", "F#"], "Ds": ["D", "G", "A"]}
ROOT = {"G": "G1", "D": "D2", "Em": "E2", "C": "C2", "Am": "A1", "Bm": "B1", "Cmaj7": "C2", "Em9": "E2", "Ds": "D2"}
PROG = [(0, "G"), (T["car"], "D"), (T["suddenly"], "Em"), (T["everywhere"], "C"), (T["turn"], "Am"), (T["trade"], "Ds"), (T["why"] + 0.3, "G"), (T["always"], "D"), (T["b5"], "Em"), (T["looking"], "C"),
        (T["b6"], "G"), (T["passes"], "D"), (T["gorilla"], "Em"), (T["b7"], "C"), (T["proof7"], "D"), (T["b8"], "G"), (T["agree8"], "D"), (T["rehook"], "Ds"), (T["isnt"], "Em"), (T["built"], "C"),
        (T["b11"], "Am"), (T["five"], "Em"), (T["bears"], "C"), (T["bull"], "D"), (T["b12"], "G"), (T["town"], "D"), (T["one2"], "Em"), (T["agreed"], "C"),
        (T["b13"], "Em9"), (T["maybe2"], "Cmaj7"), (T["end"] + 0.4, "Em9"), (DUR, "Em9")]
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
    d = t1 - t0; lvl = 0.8 if t0 >= T["b13"] - 0.1 else 0.62 if T["rehook"] <= t0 < T["isnt"] else 0.75 if T["b5"] <= t0 < T["b6"] else 1.0
    fr = [hz(f"{n}{3 if n in ('D', 'E', 'F#', 'C') else 2}") * (2 if n in ("G", "A", "B") else 1) for n in CH[c]]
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
arp(0.0, T["turn"] - 0.1, BEAT / 2, [0, 2, 4, 2, 3, 5, 4, 2], 4, 0.3, kalimba)                    # the morning street: bright and quick
drums(T["beat2"], T["turn"] - 0.2, 0.16)
arp(T["same"] + 0.3, T["why"] - 0.1, BEAT, [0, 2, 1, 3], 3, 0.34)                                 # the turn: slower, lower
arp(T["why"] + 0.4, T["b5"] - 0.2, BEAT / 2, [0, 2, 3, 2, 4, 3, 2, 1], 3, 0.34)                   # always there
arp(T["b5"] + 0.1, T["b6"] - 0.3, BEAT, [0, 2, 1, 2], 3, 0.24)                                     # the filter: thin and muffled
arp(T["b6"] + 0.1, T["b7"] - 0.2, BEAT / 2, [0, 2, 4, 2, 3, 5, 4, 2], 4, 0.26, kalimba)            # the ball game
drums(T["b6"] + 0.1, T["gorilla"] - 0.4, 0.2)
arp(T["b7"] + 0.1, T["rehook"] - 0.15, BEAT / 2, [0, 1, 2, 3, 4, 3, 2, 1], 3, 0.36)                # the trade, the follows (the music holds its breath on the rehook)
drums(T["b8"], T["rehook"] - 0.2, 0.22)
arp(T["b11"] + 0.2, T["b12"] - 0.2, BEAT, [0, 2, 1, 3], 3, 0.32)                                   # the study: steady
arp(T["b12"] + 0.1, T["b13"] - 0.4, BEAT / 2, [0, 2, 4, 2, 3, 5, 4, 2], 4, 0.24, kalimba)         # the town turns yellow
MEL = ["B4", None, "G4", "E4", None, "G4", "F#4", None, "E4", None, None, "B3"]                     # the last line: a few slow notes, then quiet
for k, n in enumerate(MEL):
    if n: mus(kalimba(hz(n) * 2, 2.2), T["b13"] + 0.3 + k * BEAT, 0.15, 0.22)
t = np.arange(N) / SR; fo = np.minimum(1, (DUR - t) / 1.6) ** 1.2
for ch in MUS: ch *= fo
# the filter: the bed is muffled while the street dims (a low-pass on the music for S5)
a0, a1 = int((T["brain"] - 0.1) * SR), int((T["test"] - 0.2) * SR)
for ch in MUS:
    seg_ = ch[a0:a1].copy(); lp = signal.sosfilt(signal.butter(2, 700, btype="low", fs=SR, output="sos"), seg_); w = np.minimum(1, np.minimum(np.arange(len(seg_)), len(seg_) - np.arange(len(seg_))) / (0.35 * SR))
    ch[a0:a1] = seg_ * (1 - w) + lp * w * 1.15

# ───────── sound effects
cues = []
def cue(name, t): cues.append((round(t, 2), name))
def hum(dur=0.6, f=110):                     # a car going by
    n = int(dur * SR); tt = np.arange(n) / SR; x = signal.sosfilt(signal.butter(2, [70, 900], btype="band", fs=SR, output="sos"), rng.standard_normal(n)) + 0.4 * np.sin(2 * np.pi * f * tt)
    return x * np.sin(np.pi * tt / dur) ** 1.5 * 0.7
def bounce():                                # the ball in a hand
    n = int(0.16 * SR); tt = np.arange(n) / SR; ff = 140 + 90 * np.exp(-tt / 0.02); return np.sin(2 * np.pi * np.cumsum(ff) / SR) * env_exp(n, 0.04, 0.001)
def pop_():                                  # a follow
    return blip(880, 0.09, 0.6, 0.15)
sfx(thud(85, 42, 0.42), 0.0, 0, db(-24)); sfx(ding([784, 1174.7, 1568], 1.3), 0.0, 0, db(-27)); cue("first frame", 0.0)
sfx(murmur(T["b5"]), 0.0, 0, db(-37)); sfx(murmur(DUR - T["b6"]), T["b6"], 0, db(-40)); cue("street murmur", 0.0)
for k, tc in enumerate(np.arange(0.2, T["same"], 1.15)): sfx(hum(0.9, 90 + 25 * (k % 3)), float(tc), -0.6 + 0.3 * (k % 5), db(-33))
cue("traffic", 0.2)
sfx(bell(1318.5), T["yellow"] + 0.05, 0.2, db(-26)); cue("your yellow car", T["yellow"])
for k, ts in enumerate(CU["spots"]): sfx(blip(659.3 * 2 ** (k * 2 / 12), 0.12, 0.2), ts, -0.4 + k * 0.1, db(-25)); sfx(tick(3200, 0.02, 0.4), ts + 0.02, 0, db(-30))
cue("eight yellow cars light up", CU["spots"][0])
sfx(ding([987.8, 1318.5], 0.9), T["everywhere"] + 0.05, 0, db(-24)); cue("everywhere", T["everywhere"])
# the turn: a low hit, the feed rises, your trade lands on top
sfx(thud(64, 32, 0.6), T["same"] + 0.05, 0, db(-18)); sfx(whoosh(0.9, 200, 2400), T["same"] - 0.05, 0, db(-22)); sfx(creak(0.7), T["same"] + 0.1, 0, db(-31)); cue("the turn: the feed rises", T["same"])
sfx(blip(523.3, 0.1, 0.4), T["trade"] + 0.05, 0, db(-25)); sfx(ding([1046.5, 1568], 0.8), T["trade"] + 0.2, 0, db(-26)); cue("your trade", T["trade"])
sfx(whoosh(0.8, 400, 3000), T["why"] + 0.05, 0, db(-25)); cue("here's why: up over the street", T["why"])
for k, ts in enumerate(CU["spots"]): sfx(blip(784 * 2 ** (k / 12), 0.08, 0.1), T["always"] + k * 0.08, -0.4 + k * 0.1, db(-31))
cue("they were always there", T["always"])
# the filter: the street dims, a soft hum while the beam sweeps
sfx(whoosh(1.2, 1800, 200), T["brain"] - 0.1, 0, db(-26)); sfx(noise_bed(T["test"] - T["brain"], 200, 900, 0.4, 0.6, 0.5), T["brain"], 0, db(-34)); cue("the street dims, the beam", T["brain"])
sfx(ding([1174.7, 1568], 0.9), T["looking"] + 0.05, 0.1, db(-27)); cue("what you're looking for", T["looking"])
# the ball game and the gorilla
for k, tp in enumerate(CU["passes"]): sfx(bounce(), tp + 0.31, (-0.3 if k % 2 else 0.3), db(-24))
cue("passes", CU["passes"][0])
sfx(blip(392, 0.2, 0.3), T["half"] + 0.05, 0, db(-25)); sfx(ding([784, 1174.7], 0.9), T["half"] + 0.4, 0, db(-26)); cue("1 in 2", T["half"])
for k in range(5): sfx(thud(120 - k * 6, 60, 0.18), T["gorilla"] - 0.2 + k * 0.14, (-0.2 if k % 2 else 0.2), db(-17)); cue("the gorilla beats its chest", T["gorilla"] - 0.2)
# the trade: the phone, the beam turns, the follows pop, the flips
sfx(whoosh(0.8, 2800, 400), T["b7"] + 0.05, 0, db(-26)); sfx(blip(1046.5, 0.08, 0.1), T["trade7"] + 0.1, 0, db(-27)); cue("open a trade", T["trade7"])
sfx(ding([880, 1318.5], 0.8), T["proof7"] + 0.05, 0, db(-27)); cue("proof", T["proof7"])
for k, tf in enumerate(CU["flips"][1:4]): sfx(whoosh(0.25, 1200, 3600), tf, 0.2, db(-30)); sfx(pop_(), tf + 0.3, 0.1 * k, db(-25))
cue("posts flip to agree", CU["flips"][1])
# the rehook: the music stops; NOT PROOF; built by you
sfx(thud(64, 32, 0.6), T["rehook"] + 0.05, 0, db(-21)); sfx(whoosh(0.8, 300, 2400), T["rehook"] + 0.1, 0, db(-25)); cue("rehook", T["rehook"])
sfx(ding([1568, 2093, 2637], 0.7), T["yes"] + 0.05, 0.2, db(-27)); cue("a feed full of yes", T["yes"])
sfx(thud(58, 30, 0.7), T["isnt"] + 0.02, 0, db(-17)); sfx(blip(220, 0.35, -0.3, 0.5), T["isnt"] + 0.04, 0, db(-23)); cue("NOT PROOF", T["isnt"])
for k in range(3): sfx(tick(1500 + 300 * k, 0.03, 0.5), T["built"] + k * 0.09, 0, db(-26))
cue("built by you", T["built"])
# the study: the panel, the bulls bar to 5x, the bears bar to 1x
sfx(whoosh(0.5, 500, 2600), T["study"] - 0.05, 0, db(-27)); cue("the study", T["study"])
for k in range(5): sfx(blip(659.3 * 2 ** (k * 2 / 12), 0.07), T["five"] + k * 0.1, 0.1, db(-27))
sfx(ding([784, 1174.7], 0.9), T["five"] + 0.55, 0, db(-24)); cue("5x", T["five"])
sfx(blip(330, 0.14, -0.1), T["bears"] + 0.05, -0.1, db(-26)); cue("bears 1x", T["bears"])
# the town turns yellow, your feed agrees
sfx(bell(1318.5), T["ycar"] + 0.05, 0.2, db(-26)); cue("one yellow car", T["ycar"])
for k in range(12): sfx(kalimba(hz("B5") * 2 ** (((k * 5) % 12) / 12), 0.6), T["town"] + k * 0.08, -0.6 + k * 0.1, db(-31))
sfx(whoosh(1.0, 300, 3200), T["town"], 0, db(-25)); cue("the town turns yellow", T["town"])
sfx(ding([987.8, 1318.5, 1975.5], 1.0), T["feed12"] + 0.05, 0, db(-25)); cue("your feed agreed", T["feed12"])
sfx(noise_bed(DUR - T["b13"], 150, 700, 0.1, 0.6, 1.5), T["b13"], 0, db(-37)); cue("evening", T["b13"])
for k, tf in enumerate(CU["flips"][4:7]): sfx(whoosh(0.25, 3600, 900), tf, -0.2, db(-31)); cue("the ones who don't come back", CU["flips"][4])
# the last card: a clear bell, a softer one for the second line, a small one for the check
sfx(ding([659.3, 987.8, 1318.5], 1.6), T["maybe1"], 0, db(-23)); sfx(ding([587.3, 880], 1.4), T["maybe2"], 0, db(-25)); sfx(ding([784, 1174.7], 1.2), T["use"], 0, db(-27)); cue("last card", T["maybe1"])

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
