# Soundtrack for "Jackpot Sold Here" (episode 92, turn format): soft music + gentle sound effects, all synthesized.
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

# ───────── music: D minor, 84 BPM. Light and quick on the high street, a low hit on the turn, steady through Texas and India,
# the music holds its breath on the rehook, wide over the crowd, a few slow notes under the last line.
BEAT = 60 / 84
CH = {"Dm": ["D", "F", "A"], "Dm9": ["D", "F", "A", "E"], "Bb": ["Bb", "D", "F"], "Bb7": ["Bb", "D", "F", "A"], "F": ["F", "A", "C"], "C": ["C", "E", "G"], "Gm": ["G", "Bb", "D"], "A": ["A", "C#", "E"], "As": ["A", "D", "E"]}
ROOT = {"Dm": "D2", "Dm9": "D2", "Bb": "Bb1", "Bb7": "Bb1", "F": "F2", "C": "C2", "Gm": "G1", "A": "A1", "As": "A1"}
PROG = [(0, "Dm9"), (T["next1"], "Bb7"), (T["turn"], "Gm"), (T["trade2"], "As"), (T["why"] + 0.4, "F"), (T["same"], "C"), (T["b5"], "Bb"), (T["n38"], "Gm"), (T["b6"], "A"),
        (T["b7"], "Dm"), (T["picked"], "Bb"), (T["trade8"], "C"), (T["rehook"], "As"), (T["b10"], "Dm"), (T["six"], "Gm"), (T["luck11"], "A"),
        (T["b12"], "F"), (T["after12"], "C"), (T["b13"], "Dm9"), (T["maybe2"], "Bb7"), (T["end"] + 0.4, "Dm9"), (DUR, "Dm9")]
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
    d = t1 - t0; lvl = 0.8 if t0 >= T["b13"] - 0.1 else 1.15 if T["b10"] <= t0 < T["b12"] else 0.85 if T["rehook"] <= t0 < T["b10"] else 1.0
    fr = [hz(f"{n}{3 if n in ('D', 'E', 'F', 'C', 'C#') else 2}") * (2 if n in ("G", "A", "Bb") else 1) for n in CH[c]]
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
arp(0.0, T["turn"] - 0.1, BEAT / 2, [0, 2, 4, 2, 3, 5, 4, 2], 4, 0.3, kalimba)                    # the high street: light and quick
drums(0.0, T["turn"] - 0.2, 0.16)
arp(T["lucky2"] + 0.3, T["why"] - 0.1, BEAT, [0, 2, 1, 3], 3, 0.34)                               # the turn: slower, lower
arp(T["why"] + 0.5, T["b7"] - 0.2, BEAT / 2, [0, 2, 3, 2, 4, 3, 2, 1], 3, 0.36)                   # the tickets, Texas, the star
drums(T["texas"], T["b7"] - 0.3, 0.2)
arp(T["b7"] + 0.3, T["rehook"] - 0.15, BEAT / 2, [0, 2, 4, 2, 3, 5, 4, 2], 3, 0.38)               # India (the music holds its breath on the rehook)
drums(T["india"], T["rehook"] - 0.2, 0.24)
arp(T["researchers"], T["b12"] - 0.3, BEAT / 2, [0, 1, 2, 3, 4, 5, 4, 3], 3, 0.4)                 # the crowd: wide
drums(T["tracked"], T["b12"] - 0.3, 0.28)
arp(T["b12"] + 0.3, T["b13"] - 0.4, BEAT, [0, 2, 1, 3], 3, 0.3)                                    # back on the street: steady
MEL = ["A4", None, "F4", "D4", None, "F4", "E4", None, "D4", None, None, "A3"]                       # the last line: a few slow notes, then quiet
for k, n in enumerate(MEL):
    if n: mus(kalimba(hz(n) * 2, 2.2), T["b13"] + 0.3 + k * BEAT, 0.15, 0.22)
t = np.arange(N) / SR; fo = np.minimum(1, (DUR - t) / 1.6) ** 1.2
for ch in MUS: ch *= fo

# ───────── sound effects
cues = []
def cue(name, t): cues.append((round(t, 2), name))
paper = lambda: tick(rng.uniform(3500, 6000), 0.012, 0.9)                                         # a scrap of confetti landing
sfx(thud(85, 42, 0.42), 0.0, 0, db(-24)); sfx(ding([587.3, 880, 1174.7], 1.3), 0.0, 0, db(-26)); cue("first frame", 0.0)
sfx(murmur(T["researchers"] + 0.3), 0.0, 0, db(-35)); sfx(murmur(DUR - T["b12"] - 0.2), T["b12"] + 0.2, 0, db(-37)); cue("street murmur", 0.0)
for k in range(14): sfx(paper(), 0.05 + k * 0.1 + rng.uniform(0, 0.05), rng.uniform(-0.6, 0.6), db(-33))
# beat 2: a party popper, the banner flashes, the street cheers a little; the woman hurries over
sfx(puff(0.22), T["beat2"], -0.25, db(-20)); sfx(blip(1568, 0.08), T["beat2"] + 0.02, -0.25, db(-26)); sfx(ding([1318.5, 1975.5], 0.9), T["beat2"] + 0.05, -0.2, db(-25)); cue("beat 2: confetti, the woman hurries over", T["beat2"])
for k in range(36): sfx(paper(), T["beat2"] + 0.15 + k * 0.07 + rng.uniform(0, 0.04), rng.uniform(-0.7, 0.5), db(-31))
sfx(murmur(1.6), T["beat2"] + 0.05, 0, db(-31))
for k in range(9): sfx(tick(900 + 60 * (k % 3), 0.03, 0.7), T["beat2"] + 0.5 + k * 0.27, 0.4 - 0.1 * k, db(-31))     # her quick steps
sfx(tick(1800, 0.02, 0.5), T["next1"], 0.3, db(-30)); cue("next door", T["next1"])
sfx(whoosh(0.5, 600, 3000), T["wordOut"], 0, db(-28)); cue("the word lifts", T["wordOut"])
# the turn: a low hit, a green arrow pops over you (one lucky trade), you run to the back of the queue
sfx(thud(64, 32, 0.6), T["lucky2"], 0, db(-18)); cue("the turn", T["lucky2"])
for k in range(5): sfx(blip(523.3 * 2 ** ([0, 4, 7, 12, 16][k] / 12), 0.09), T["lucky2"] + 0.05 + k * 0.06, 0.1, db(-26))
sfx(ding([1046.5, 1568], 0.7), T["lucky2"] + 0.35, 0.1, db(-28))
k = 0; ts = T["run0"]
while ts < T["run1"]: sfx(tick(700 + 90 * (k % 2), 0.035, 0.75), ts, -0.1 - 0.4 * (ts - T["run0"]) / (T["run1"] - T["run0"]), db(-29)); ts += 0.17; k += 1
sfx(thud(110, 55, 0.24), T["run1"], -0.4, db(-22)); sfx(blip(330, 0.12, -0.2), T["run1"] + 0.02, -0.4, db(-28)); cue("back of the queue", T["run1"])
# "here's why": two tickets, the same odds
sfx(whoosh(0.7, 400, 3200), T["why"] + 0.05, 0, db(-26))
for j in range(2): sfx(blip(784 * (1.26 if j else 1), 0.1, 0.2), T["tickets"] + j * 0.18, -0.35 + 0.7 * j, db(-25))
sfx(ding([587.3, 880], 1.0), T["same"], -0.2, db(-24)); sfx(ding([587.3, 880], 1.0), T["same"] + 0.02, 0.2, db(-27)); cue("same odds", T["same"])
# Texas: the board counts up to +38%; seven newcomers join the queue
sfx(whoosh(0.6, 500, 2800), T["texas"] - 0.05, 0, db(-26)); sfx(ding([880, 1318.5], 0.8), T["texas"] + 0.05, 0, db(-27)); cue("Texas board", T["texas"])
for k in range(12): sfx(tick(1600 + k * 110, 0.016, 0.35), T["sales"] + (k + 0.5) * (T["n38"] + 0.1 - T["sales"]) / 12, 0, db(-29))
sfx(ding([1174.7, 1760, 2349.3], 1.1), T["n38"] + 0.1, 0, db(-22)); cue("+38%", T["n38"])
for ta in CU["arrivals"]:
    if ta > T["texas"]: sfx(thud(120, 70, 0.18), ta, -0.5, db(-28)); sfx(tick(800, 0.03, 0.7), ta - 0.2, -0.6, db(-31))
# the lucky star
sfx(whoosh(0.5, 500, 2600), T["b6"] + 0.1, 0, db(-27))
for k in range(8): sfx(kalimba(hz(["D5", "F5", "A5", "D6", "F6", "A6", "D7", "A6"][k]), 0.8), T["luck6"] - 0.05 + k * 0.05, 0.3 * np.sin(k), 0.12)
cue("the lucky star", T["luck6"])
# India: the drum rises out of the road, balls rattle; the amber ball is picked and flies to you
sfx(whoosh(1.4, 120, 1400), T["b7"] - 0.25, 0.3, db(-22)); sfx(noise_bed(1.4, 60, 260, 0.5, 0.4, 0.4), T["b7"] - 0.2, 0.3, db(-28)); cue("the drum rises", T["b7"])
ts = T["india"] + 0.4
while ts < T["rehook"] + 0.6: sfx(tick(rng.uniform(1800, 3400), 0.014, 0.5), ts, 0.35 + rng.uniform(-0.2, 0.2), db(-35)); ts += rng.uniform(0.05, 0.14)
sfx(blip(392, 0.42, 1.2), T["ball0"], 0.3, db(-24)); sfx(whoosh(0.5, 700, 3400), T["ballTop"], 0.1, db(-24))
sfx(ding([1318.5, 1975.5, 2637], 1.0), T["ballIn"], -0.3, db(-22)); sfx(coin(), T["ballIn"], -0.3, db(-24)); cue("picked!", T["ballIn"])
for k in range(4): sfx(blip(659.3 * 2 ** ([0, 4, 7, 12][k] / 12), 0.09), T["jump8"] + k * 0.06, -0.2, db(-26))
for tc, up in CU["candles"]: sfx(blip(880 if up else 392, 0.07, 0.1 if up else -0.1), tc, -0.1, db(-27))
cue("trading more", T["trade8"])
# the rehook: a low hit, the music holds its breath, a medal and a spotlight
sfx(thud(64, 32, 0.6), T["rehook"] + 0.05, 0, db(-20)); sfx(whoosh(0.7, 300, 2400), T["rehook"] + 0.15, 0, db(-26)); cue("rehook", T["rehook"])
sfx(ding([1567.98, 2349.3, 3136], 1.2), T["proof"], 0, db(-23)); sfx(noise_bed(T["b10"] - T["proof"], 1200, 4200, 0.3, 0.3, 0.3), T["proof"], 0, db(-38)); cue("medal and spotlight", T["proof"])
sfx(tick(2000, 0.02, 0.4), T["good9"], 0, db(-29))
# 1.5 million: the camera cranes up, the crowd fills the street; the winners turn amber, six months tick by
sfx(whoosh(2.2, 150, 2200), T["b10"], 0, db(-21)); sfx(murmur(T["b12"] + 0.6 - T["researchers"]), T["researchers"], 0, db(-30)); cue("the crowd", T["researchers"])
sfx(thud(58, 30, 0.8), T["million"], 0, db(-19)); sfx(ding([587.3, 880, 1174.7], 1.4), T["million"] + 0.05, 0, db(-25)); cue("1.5 million", T["million"])
for k in range(14): sfx(blip(rng.choice([1568, 1760, 2093, 2349.3]), 0.06), T["winners"] + 0.05 + k * 0.05, rng.uniform(-0.7, 0.7), db(-31))
for k, tm in enumerate(CU["months"]): sfx(blip(523.3 * 2 ** (k * 2 / 12), 0.1), tm, -0.3 + k * 0.12, db(-26))
cue("six months", CU["months"][0])
sfx(thud(70, 36, 0.5), T["luck11"], 0, db(-19)); sfx(blip(294, 0.25, -0.25), T["luck11"] + 0.03, 0, db(-25)); cue("luck, mistaken for skill", T["luck11"])
# the hit: the shop never got good at lotteries; you think you got good at trading
sfx(whoosh(1.6, 2600, 300), T["b12"] + 0.05, 0, db(-25))
sfx(blip(220, 0.22, -0.3), T["good12"], 0, db(-25)); sfx(tick(500, 0.05, 0.8), T["good12"] + 0.02, 0, db(-28)); cue("got good at lotteries? no", T["good12"])
sfx(ding([1174.7, 1760], 0.9), T["think12"], 0, db(-26)); cue("got good at trading?", T["think12"])
# the end: the banner lifts off the shop and comes to hang over you; confetti; the last card
sfx(whoosh(1.1, 300, 2600), T["fly0"], 0.2, db(-24)); sfx(thud(100, 50, 0.3), T["fly1"], 0, db(-23)); sfx(bell(880), T["fly1"] + 0.02, 0, db(-25)); cue("the banner over you", T["fly1"])
sfx(puff(0.2), T["shop13"] - 0.03, 0, db(-24))
for k in range(26): sfx(paper(), T["shop13"] + 0.1 + k * 0.08 + rng.uniform(0, 0.04), rng.uniform(-0.6, 0.6), db(-32))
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
pk = max(np.abs(outL).max(), np.abs(outR).max())
if pk > 0.98: outL /= pk / 0.98; outR /= pk / 0.98
sf.write("audio/mix_raw.wav", np.stack([outL, outR], 1), SR); sf.write("audio/music_only.wav", np.stack([ML, MR], 1), SR); sf.write("audio/sfx_only.wav", np.stack([SL, SR_], 1), SR)
json.dump(sorted(cues), open("audio/cue_list.json", "w"), indent=1)
bed = rms(((ML + MR) / 2)[spk]); sx = (SL + SR_) / 2
print(f"DUR {DUR:.2f}s | voice RMS {20*np.log10(vr):.1f} dBFS | bed under voice {20*np.log10(bed/vr):.1f} dB | sfx peak {20*np.log10(np.abs(sx).max()+1e-9):.1f} dBFS, RMS {20*np.log10(rms(sx)):.1f} | mix peak {pk:.2f}")
