# Soundtrack for "Everyone's Number" (episode 49, turn format): music + sound effects, all synthesized.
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

def beep(f=1760, dur=0.11):                   # the race clock's beep
    n = int(dur * SR); t = np.arange(n) / SR; x = np.sign(np.sin(2 * np.pi * f * t)) * 0.35 + np.sin(2 * np.pi * f * t) * 0.65
    x = signal.sosfilt(signal.butter(2, [600, 6000], btype="band", fs=SR, output="sos"), x); e = np.minimum(1, t / 0.004) * np.minimum(1, (dur - t) / 0.02); return x * e * 0.45
def horn(dur=1.1):                            # the finish horn at 4:00:00 (short, bright, not loud)
    n = int(dur * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for f, a in ((392, 1), (493.9, 0.8), (587.3, 0.6)): x += a * signal.sawtooth(2 * np.pi * f * t + rng.uniform(0, 6))
    x = signal.sosfilt(signal.butter(2, [250, 2600], btype="band", fs=SR, output="sos"), x); e = np.minimum(1, t / 0.03) * np.minimum(1, (dur - t) / 0.35); return x * e * 0.22
def cheer(dur=2.4):                           # a crowd cheer swell
    n = int(dur * SR); t = np.arange(n) / SR; out = []
    for ch in range(2):
        x = signal.sosfilt(signal.butter(2, [350, 3800], btype="band", fs=SR, output="sos"), rng.standard_normal(n))
        am = signal.sosfilt(signal.butter(2, 9, btype="low", fs=SR, output="sos"), np.abs(rng.standard_normal(n))); am = am / (am.max() + 1e-9)
        e = np.minimum(1, t / 0.25) * np.exp(-np.maximum(0, t - 0.6) / (dur / 2.4)); out.append(x * (0.45 + 0.55 * am) * e)
    return out[0], out[1]
def steps(t0, t1, rate, g, pan=0.0):          # running feet on the road
    t = t0; k = 0
    while t < t1:
        sfx(tick(900 + 260 * (k % 3), 0.018, 0.85), t + rng.uniform(-0.02, 0.02), pan + 0.3 * np.sin(k * 1.3), db(g + rng.uniform(-3, 1))); k += 1; t += 1 / rate
def flap(t, g=-27):                           # a flag snapping open
    n = int(0.16 * SR); x = signal.sosfilt(signal.butter(2, [500, 3500], btype="band", fs=SR, output="sos"), rng.standard_normal(n)) * env_exp(n, 0.04, 0.003); sfx(x * 0.7, t, -0.2, db(g))
def pop_(t, f=880, pan=0.0, g=-26):
    sfx(blip(f, 0.09, 0.3), t, pan, db(g)); sfx(tick(2800, 0.015, 0.3), t, pan, db(g - 5))
def flip(t, n=6, pan=0.0, g=-30):            # board digits flipping
    for k in range(n): sfx(tick(2400 + 180 * k, 0.012, 0.35), t + k * 0.035, pan, db(g))

# ───────── music: D minor, 96 BPM. A quick pulse for the race, a low hit at the turn, steady through the study, the music holds its breath on the rehook,
# the race pulse again on "a crowd sprint", a few slow notes under the last line.
BEAT = 60 / 96
CH = {"Dm": ["D", "F", "A"], "Dm9": ["D", "F", "A", "E"], "Bb": ["Bb", "D", "F"], "Bb7": ["Bb", "D", "F", "A"], "F": ["F", "A", "C"], "C": ["C", "E", "G"], "Gm": ["G", "Bb", "D"], "A": ["A", "C#", "E"], "As": ["A", "D", "E"]}
ROOT = {"Dm": "D2", "Dm9": "D2", "Bb": "Bb1", "Bb7": "Bb1", "F": "F2", "C": "C2", "Gm": "G1", "A": "A1", "As": "A1"}
PROG = [(0, "Dm"), (T["beat2"], "Bb"), (T["sprint1"], "C"), (T["turn"], "Gm"), (T["targets"], "As"), (T["why"] + 0.3, "F"), (T["pile"], "C"), (T["b5"], "Dm"), (T["after5"], "Bb"),
        (T["b6"], "Gm"), (T["so6"], "A"), (CU["four00"], "Dm"), (T["target7"], "Bb"), (T["rehook"], "As"), (T["b9"], "Dm"), (T["crowd9"], "Gm"), (T["b10"], "Bb"), (T["sat"], "F"),
        (T["b11"], "C"), (T["hundred"], "A"), (T["b12"], "Dm"), (T["sprint12"], "C"), (T["chart12"], "Gm"), (T["sells"], "As"), (T["b13"], "Dm9"), (T["maybe2"], "Bb7"), (T["end"] + 0.4, "Dm9"), (DUR, "Dm9")]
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
    d = t1 - t0; lvl = 0.8 if t0 >= T["b13"] - 0.1 else 0.6 if T["rehook"] <= t0 < T["b9"] else 1.0
    fr = [hz(f"{n}{3 if n in ('D', 'E', 'F', 'C', 'C#') else 2}") * (2 if n in ("G", "A", "Bb") else 1) for n in CH[c]]
    mus(pad(fr, d), t0 - 0.25, 0, 0.9 * lvl); mus(pad([f * 2 for f in fr[:3]], d, 1.4), t0 - 0.25, 0, 0.28 * lvl); mus(bass(hz(ROOT[c]), d), t0, 0, 0.55 * lvl)
def arp(t0, t1, step, pat, lo, gain, kind=pluck, sw=0.0):
    k = 0; t = t0
    while t < t1 - 0.05:
        ts = tones(chord_at(t + 0.02), lo); f = ts[pat[k % len(pat)] % len(ts)]
        mus(kind(f), t + (sw if k % 2 else 0), 0.35 * np.sin(k * 1.9), gain * (1.0 if k % 2 == 0 else 0.72)); k += 1; t += step
def drums(t0, t1, gain, half=False):
    t = t0; k = 0
    while t < t1 - 0.1:
        b = k % 8
        if b in ((0,) if half else (0, 4)): mus(doum(), t, 0, gain)
        if b in (2, 6): mus(tek(1900), t, -0.2, gain * 0.42)
        if b % 2 == 1: mus(tek(5200), t, 0.3, gain * 0.16)
        k += 1; t += BEAT / 2
arp(0.0, T["turn"] - 0.1, BEAT / 4, [0, 2, 4, 2, 3, 5, 4, 2], 4, 0.26, kalimba)                    # the race: quick and bright
drums(0.0, T["turn"] - 0.15, 0.22); drums(T["beat2"], T["turn"] - 0.15, 0.12)
arp(T["turn"] + 0.2, T["why"] - 0.1, BEAT, [0, 2, 1, 3], 3, 0.34)                                   # the turn: slower, lower
arp(T["why"] + 0.4, T["b7"] - 0.2, BEAT / 2, [0, 2, 3, 2, 4, 3, 2, 1], 3, 0.32)                      # the study and the second wave
drums(T["b6"], CU["four00"] - 0.1, 0.18)
arp(T["b7"] + 0.1, T["rehook"] - 0.15, BEAT / 2, [0, 2, 4, 2, 3, 5, 4, 2], 3, 0.33)                 # prices, your target (the music holds its breath on the rehook)
arp(T["b9"] + 0.3, T["b12"] - 0.2, BEAT, [0, 2, 1, 3], 3, 0.32)                                    # the crowd; one big bank: steady
drums(T["b10"], T["b12"] - 0.2, 0.12, True)
arp(T["b12"] + 0.05, T["b13"] - 0.3, BEAT / 4, [0, 2, 4, 2, 3, 5, 4, 2], 4, 0.22, kalimba)          # a crowd sprints, a crowd sells
drums(T["sprint12"] - 0.3, T["sells"] - 0.1, 0.18)
MEL = ["A4", None, "F4", "D4", None, "F4", "E4", None, "D4", None, None, "A3"]                       # the last line: a few slow notes, then quiet
for k, n in enumerate(MEL):
    if n: mus(kalimba(hz(n) * 2, 2.2), T["b13"] + 0.3 + k * BEAT * 1.25, 0.15, 0.22)
t = np.arange(N) / SR; fo = np.minimum(1, (DUR - t) / 1.6) ** 1.2
for ch in MUS: ch *= fo

# ───────── sound effects
cues = []
def cue(name, t): cues.append((round(t, 2), name))
sfx(thud(85, 42, 0.42), 0.0, 0, db(-24)); sfx(ding([587.3, 880, 1174.7], 1.3), 0.0, 0, db(-28)); cue("first frame", 0.0)
sfx(murmur(DUR), 0.0, 0, db(-30)); sfx(noise_bed(DUR, 400, 2600, 0.17, 0.5, 1.0), 0.0, 0, db(-41)); cue("the crowd along the barriers", 0.0)
# the race clock beeps each second while it is on the board (to the turn, and the last seconds before 4:00:00)
four = CU["four00"]
for k in range(0, int(T["turn"]) + 1): sfx(beep(1760, 0.08), (four % 1) + k, 0.25, db(-33))               # the clock ticks over at four - n
for k in range(1, 5): sfx(beep(1760, 0.09), four - k, 0.25, db(-29))
cue("clock beeps", 0.0)
# runners: feet on the road through the three waves
steps(0.0, T["turn"] + 1.4, 9, -36); steps(T["why"] + 0.8, T["pile"], 6, -40); steps(T["b6"] + 0.5, four + 1.5, 9, -36); steps(T["double12"] + 0.2, T["chart12"] + 0.4, 9, -36)
# beat 2: everyone sprints at once; the crowd roars
sfx(cheer(2.6), T["beat2"] - 0.05, 0, db(-21)); sfx(whoosh(0.7, 500, 3200), T["beat2"] - 0.1, 0, db(-26)); cue("everyone sprints at once", T["beat2"])
sfx(ding([880, 1318.5], 0.8), T["sprint1"] + 0.05, 0, db(-27)); cue("sprint", T["sprint1"])
# the turn: a low hit; the clock flips to a price
sfx(thud(64, 32, 0.6), T["turn"] - 0.03, 0, db(-18)); flip(T["turn"], 8, 0.0, -27); sfx(blip(523.3, 0.12, -0.3), T["targets"], 0.2, db(-26)); cue("the turn: the clock is a price", T["turn"])
sfx(whoosh(0.7, 400, 3000), T["why"] + 0.1, 0, db(-25)); cue("back down the straight", T["why"] + 0.2)
sfx(blip(659.3, 0.1), T["millions"], 0, db(-27)); cue("one study", T["millions"])
# the bars rise (a rising note each); +30%; the two counts; down they go
for k, tb in enumerate(CU["bars"]): sfx(blip(392 * 2 ** ([0, 2, 4, -3, -5, -7][k] / 12), 0.22, 0.35), tb, -0.5 + 0.2 * k, db(-25))
cue("the bars rise", CU["bars"][0])
sfx(ding([880, 1318.5, 1760], 1.0), T["thirty"] + 0.05, 0, db(-24)); cue("+30%", T["thirty"])
sfx(blip(784, 0.12), T["before5"], -0.2, db(-26)); sfx(blip(523.3, 0.14, -0.2), T["after5"], 0.2, db(-26)); cue("92,970 / 71,682", T["before5"])
sfx(whoosh(0.6, 2400, 400), CU["barsDown"], 0, db(-27)); cue("the bars sink", CU["barsDown"])
# "Four hours is just round. So everyone aims for it.": the second wave; the clock hits 4:00:00: a horn and a cheer
sfx(ding([698.5, 1046.5], 1.0), T["round6"] + 0.05, 0, db(-26)); cue("round", T["round6"])
for k in range(6): pop_(T["everyone6"] + k * 0.08, 988, -0.5 + 0.2 * k, -29)
cue("4:00 goals over the runners", T["everyone6"])
sfx(cheer(2.2), four - 1.4, 0, db(-22)); sfx(horn(1.0), four, 0, db(-21)); sfx(beep(2093, 0.4), four, 0.25, db(-27)); cue("4:00:00", four)
# prices: the board flips to a price and a chart; your flag goes into the line
flip(T["b7"] + 0.25, 8, 0.0, -28); cue("the board is a price", T["b7"])
sfx(thud(110, 60, 0.3), T["flag"] + 0.3, -0.2, db(-25)); flap(T["flag"] + 0.32); sfx(ding([784, 1174.7], 0.9), T["flag"] + 0.4, 0, db(-27)); cue("your target flag", T["flag"])
# the rehook: the music holds its breath, a low hit, a rising breath; the price turns under the line, twice
sfx(thud(64, 32, 0.6), T["rehook"] + 0.05, 0, db(-21)); sfx(whoosh(0.9, 300, 2400), T["rehook"] + 0.15, 0, db(-26)); cue("rehook", T["rehook"])
for tt in (T["turning"] + 0.15, T["signal8"] + 0.15): sfx(blip(880, 0.22, -0.45), tt, 0.2, db(-25))
cue("the price turns", T["turning"])
# "That's a crowd": the line fills (a pop for every few figures)
for k, tc in enumerate(CU["crowdIn"]):
    if k % 3 == 0: pop_(tc, 700 + 30 * (k % 7), -0.6 + 1.2 * (k / len(CU["crowdIn"])), -30)
sfx(cheer(1.8), T["crowd9"], 0, db(-27)); cue("a crowd at the line", T["crowd9"])
# one big bank: 1 in 10 at a price ending in 00; spread evenly, 1 in 100
sfx(whoosh(0.5, 600, 2400), T["bank"] - 0.3, 0, db(-28))
sfx(blip(784, 0.12), T["ten10"] + 0.05, 0, db(-25)); sfx(ding([880, 1318.5], 0.9), T["zero10"] + 0.05, 0, db(-25)); cue("1 in 10 at 00", T["ten10"])
for k in range(10): sfx(tick(2000 + 90 * k, 0.014, 0.3), T["spread"] + 0.05 + k * 0.05, 0, db(-32))
sfx(blip(1046.5, 0.1), T["hundred"] - 0.05, 0, db(-26)); sfx(ding([587.3, 880], 0.9), T["hundred"] + 0.1, 0, db(-27)); cue("1 in 100 if even", T["hundred"])
# 00 on a clock: the crowd steps off the line, the board says 4:00:00, the third wave sprints; 00 on a chart: 100,000, the crowd is back, they sell
sfx(whoosh(0.4, 2000, 600), T["double12"], 0, db(-29)); flip(T["double12"] + 0.05, 6, 0, -29); sfx(beep(2093, 0.3), T["clock12"], 0.25, db(-28)); cue("00 on a clock", T["double12"])
sfx(cheer(2.0), T["sprint12"] - 0.25, 0, db(-23)); sfx(whoosh(0.6, 500, 3200), T["sprint12"] - 0.1, 0, db(-27)); cue("a crowd sprints", T["sprint12"])
flip(T["chart12"], 8, 0, -27)
for k, tc in enumerate(CU["crowdBack"]):
    if k % 3 == 0: pop_(tc, 760 + 30 * (k % 5), -0.6 + 1.2 * (k / len(CU["crowdBack"])), -31)
cue("00 on a chart: the crowd is back", T["chart12"])
sfx(thud(90, 40, 0.5), T["sells"] + 0.05, 0, db(-21))
for k, ta in enumerate(CU["arrows"]):
    if k % 4 == 0: sfx(blip(660 - 8 * k, 0.12, -0.5), ta + 0.05, -0.6 + 1.2 * (k / len(CU["arrows"])), db(-30))
cue("a crowd sells", T["sells"])
# the last card: a clear bell, a softer one for the second line, a small one for the check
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
