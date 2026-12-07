# Soundtrack for "Too Small to Count" (episode 52, turn format): music + sound effects, all synthesized.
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

def cheer(dur=2.4):                           # a crowd cheer swell
    n = int(dur * SR); t = np.arange(n) / SR; out = []
    for ch in range(2):
        x = signal.sosfilt(signal.butter(2, [350, 3800], btype="band", fs=SR, output="sos"), rng.standard_normal(n))
        am = signal.sosfilt(signal.butter(2, 9, btype="low", fs=SR, output="sos"), np.abs(rng.standard_normal(n))); am = am / (am.max() + 1e-9)
        e = np.minimum(1, t / 0.25) * np.exp(-np.maximum(0, t - 0.6) / (dur / 2.4)); out.append(x * (0.45 + 0.55 * am) * e)
    return out[0], out[1]
def pop_(t, f=880, pan=0.0, g=-26):
    sfx(blip(f, 0.09, 0.3), t, pan, db(g)); sfx(tick(2800, 0.015, 0.3), t, pan, db(g - 5))
def flip(t, n=6, pan=0.0, g=-30):            # board digits flipping
    for k in range(n): sfx(tick(2400 + 180 * k, 0.012, 0.35), t + k * 0.035, pan, db(g))

def chatter(dur):                             # a garden party: voices far off, a laugh now and then
    n = int(dur * SR); t = np.arange(n) / SR; out = []
    for ch in range(2):
        x = signal.sosfilt(signal.butter(2, [260, 1900], btype="band", fs=SR, output="sos"), rng.standard_normal(n))
        am = signal.sosfilt(signal.butter(2, 7, btype="low", fs=SR, output="sos"), np.abs(rng.standard_normal(n))); am = am / (am.max() + 1e-9)
        out.append(x * (0.3 + 0.7 * am) * np.minimum(1, t / 0.6) * np.minimum(1, (dur - t) / 1.2))
    return out[0], out[1]
def shimmer(dur=0.9, f0=1800, f1=4200):        # threads lighting up: a soft rising sparkle
    n = int(dur * SR); t = np.arange(n) / SR; f = f0 + (f1 - f0) * (t / dur) ** 0.7
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.5 + 0.5 * np.sin(2 * np.pi * np.cumsum(f * 1.5) / SR)
    return x * np.sin(np.pi * t / dur) ** 1.5 * 0.35

def whistle(dur=0.9, f=2950):                 # the referee's whistle: a pea trill, two short blasts and a long one
    n = int(dur * SR); t = np.arange(n) / SR; tr = 1 + 0.035 * np.sign(np.sin(2 * np.pi * 34 * t))
    x = np.sin(2 * np.pi * np.cumsum(f * tr) / SR) + 0.25 * np.sin(2 * np.pi * np.cumsum(2 * f * tr) / SR) + 0.15 * signal.sosfilt(signal.butter(2, [2000, 6000], btype="band", fs=SR, output="sos"), rng.standard_normal(n))
    e = np.minimum(1, t / 0.01) * np.minimum(1, (dur - t) / 0.06); return x * e * 0.3
def rustle(dur=2.5):                          # confetti coming down
    n = int(dur * SR); t = np.arange(n) / SR; out = []
    for ch in range(2):
        x = signal.sosfilt(signal.butter(2, [2500, 9000], btype="band", fs=SR, output="sos"), rng.standard_normal(n))
        am = np.abs(signal.sosfilt(signal.butter(2, 25, btype="low", fs=SR, output="sos"), rng.standard_normal(n))); am /= am.max() + 1e-9
        out.append(x * am * np.minimum(1, t / 0.2) * np.minimum(1, (dur - t) / 1.0))
    return out[0], out[1]


def clank(f=1900):                            # a big coin landing on a stack: a bright ring over a low knock
    n = int(0.6 * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for m, a, d in ((1, 1, 0.16), (1.52, 0.55, 0.1), (2.41, 0.35, 0.06), (3.6, 0.18, 0.03)): x += a * np.sin(2 * np.pi * f * m * t) * np.exp(-t / d)
    a = int(0.0008 * SR); x[:a] *= np.linspace(0, 1, a); return x * 0.45
def nope(dur=0.32):                           # a short low "no"
    return blip(220, dur, -0.35, 0.5)
def step():                                   # a soft footstep
    n = int(0.05 * SR); x = signal.sosfilt(signal.butter(2, [120, 900], btype="band", fs=SR, output="sos"), rng.standard_normal(n)); return x * env_exp(n, 0.012, 0.002) * 0.9
def fall(dur=0.5, f0=1600, f1=500):           # something dropping from high up
    n = int(dur * SR); t = np.arange(n) / SR; f = f0 * (f1 / f0) ** (t / dur); x = np.sin(2 * np.pi * np.cumsum(f) / SR)
    return x * np.sin(np.pi * t / dur) ** 0.8 * 0.35

# ───────── music: C major, 104 BPM. A light, quick town groove under the hook, a low hit and a minor chord on the turn, a steady pulse through
# the reason, the study and the fee; the music holds its breath on the rehook; a few slow notes under the last line.
BEAT = 60 / 104
CH = {"C": ["C", "E", "G"], "F": ["F", "A", "C"], "G": ["G", "B", "D"], "Am": ["A", "C", "E"], "Dm": ["D", "F", "A"], "Em": ["E", "G", "B"],
      "Am7": ["A", "C", "E", "G"], "Fmaj7": ["F", "A", "C", "E"], "Cmaj7": ["C", "E", "G", "B"], "Gsus": ["G", "C", "D"]}
ROOT = {"C": "C2", "F": "F1", "G": "G1", "Am": "A1", "Dm": "D2", "Em": "E2", "Am7": "A1", "Fmaj7": "F1", "Cmaj7": "C2", "Gsus": "G1"}
PROG = [(0, "C"), (T["beat2"], "F"), (T["not1"], "G"), (T["turn"], "Am"), (T["trade"], "Dm"), (T["why"] + 0.3, "F"), (T["b4"], "C"), (T["big"], "G"), (T["tiny"], "Am"),
        (T["b5"], "F"), (T["twice5"], "C"), (T["trip"], "G"), (T["b6"], "Am"), (T["b7"], "F"), (T["one7"], "Gsus"), (T["rehook"], "Am7"), (T["b9"], "F"), (T["b10"], "Dm"),
        (T["fees10"], "G"), (T["b11"], "C"), (T["hand"], "Am"), (T["b12"], "Fmaj7"), (T["maybe2"], "Cmaj7"), (T["end"] + 0.4, "Fmaj7"), (DUR, "Fmaj7")]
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
    d = t1 - t0; lvl = 0.8 if t0 >= T["b12"] - 0.1 else 0.55 if T["rehook"] <= t0 < T["b9"] else 1.0
    fr = [hz(f"{n}3") for n in CH[c]]
    mus(pad(fr, d), t0 - 0.25, 0, 0.9 * lvl); mus(pad([f * 2 for f in fr[:3]], d, 1.4), t0 - 0.25, 0, 0.26 * lvl); mus(bass(hz(ROOT[c]), d), t0, 0, 0.55 * lvl)
def arp(t0, t1, step_, pat, lo, gain, kind=pluck, sw=0.0):
    k = 0; t = t0
    while t < t1 - 0.05:
        ts = tones(chord_at(t + 0.02), lo); f = ts[pat[k % len(pat)] % len(ts)]
        mus(kind(f), t + (sw if k % 2 else 0), 0.35 * np.sin(k * 1.9), gain * (1.0 if k % 2 == 0 else 0.72)); k += 1; t += step_
def drums(t0, t1, gain, half=False):
    t = t0; k = 0
    while t < t1 - 0.1:
        b = k % 8
        if b in ((0,) if half else (0, 4)): mus(doum(), t, 0, gain)
        if b in (2, 6): mus(tek(1900), t, -0.2, gain * 0.42)
        if b % 2 == 1: mus(tek(5200), t, 0.3, gain * 0.16)
        k += 1; t += BEAT / 2
arp(0.0, T["turn"] - 0.1, BEAT / 4, [0, 2, 4, 2, 3, 5, 4, 2], 4, 0.24, kalimba, 0.03)              # the high street: quick, bright
drums(0.0, T["turn"] - 0.15, 0.22)
arp(T["turn"] + 0.2, T["why"] - 0.1, BEAT, [0, 2, 1, 3], 3, 0.34)                                   # the turn: slower, lower
arp(T["why"] + 0.4, T["rehook"] - 0.2, BEAT / 2, [0, 2, 3, 2, 4, 3, 2, 1], 3, 0.31)                # the reason, the study, the fee
drums(T["b4"], T["b6"] - 0.1, 0.14, True); drums(T["b7"], T["rehook"] - 0.2, 0.15)
arp(T["b9"] + 0.05, T["b12"] - 0.3, BEAT / 2, [0, 2, 3, 2, 4, 3, 2, 1], 3, 0.27)                   # twice, your five, back over the street (the music held its breath on the rehook)
drums(T["b10"], T["b12"] - 0.3, 0.13, True)
MEL = ["E5", None, "C5", "A4", None, "C5", "B4", None, "G4", None, None, "E4"]                      # the last line: a few slow notes, then quiet
for k, n in enumerate(MEL):
    if n: mus(kalimba(hz(n), 2.2), T["b12"] + 0.3 + k * BEAT * 1.25, 0.15, 0.24)
t = np.arange(N) / SR; fo = np.minimum(1, (DUR - t) / 1.6) ** 1.2
for ch in MUS: ch *= fo

# ───────── sound effects
cues = []
def cue(name, t): cues.append((round(t, 2), name))
sfx(thud(85, 42, 0.42), 0.0, 0, db(-25)); sfx(ding([523.3, 784, 1046.5], 1.3), 0.0, 0, db(-29)); cue("first frame", 0.0)
sfx(murmur(DUR), 0.0, 0, db(-31)); sfx(noise_bed(DUR, 120, 900, 0.09, 0.5, 1.0), 0.0, 0, db(-38)); cue("the high street: people, traffic", 0.0)
# your footsteps: a walk, a stop at the TV, a run for the five dollars, a walk back
def steps(t0, t1, per, g):
    t = t0; k = 0
    while t < t1: sfx(step(), t, -0.15 + 0.3 * (k % 2), db(g)); k += 1; t += per
steps(0.05, T["not1"] - 0.1, 0.34, -33); steps(T["turn"] + 0.3, 12.5, 0.34, -36); steps(12.6, 16.2, 0.2, -34); steps(18.5, 28.6, 0.4, -38); steps(T["b11"] + 0.9, 41.2, 0.42, -37)
# beat 2: the five-dollar coin, the route draws itself across town
sfx(coin(), T["five1"], 0, db(-22)); sfx(ding([1046.5, 1568], 0.8), T["five1"] + 0.03, 0, db(-27)); cue("the $5 coin over you", T["five1"])
r0, r1 = CU["route"]
for k in range(14): sfx(tick(2200 + 120 * k, 0.014, 0.35), r0 + k * (r1 - r0) / 14, -0.5 + k / 14, db(-31))
sfx(shimmer(0.9, 1500, 3800), r0, 0.2, db(-30)); pop_(r1 - 0.2, 988, 0.4, -27); cue("the route across town: 20 min", r0)
# not a TV
pop_(T["not1"] - 0.05, 880, -0.3, -26); pop_(T["not1"] + 0.1, 784, -0.2, -28); sfx(nope(0.34), T["tv1"] + 0.15, -0.2, db(-23)); cue("not a TV: not worth the trip", T["not1"])
# the turn: a low hit; the route lifts off the road into a price line
sfx(thud(64, 32, 0.6), T["turn"] - 0.03, 0, db(-18)); cue("the turn", T["turn"])
sfx(whoosh(0.8, 400, 3200), T["same"] - 0.05, 0.2, db(-24)); sfx(shimmer(1.0, 1200, 3600), T["same"] + 0.1, 0, db(-29)); cue("the route lifts into a price line", T["same"])
sfx(whoosh(0.7, 400, 3000), T["why"] + 0.05, 0, db(-26)); cue("here's why: up over the square", T["why"])
for k in range(2): pop_(T["why"] + 0.1 + k * 0.08, 660 + 110 * k, -0.3 + 0.6 * k, -29)
# the two price stacks: fifteen coins, then a hundred and twenty-five
s0, s1 = CU["stacks"]
for k in range(10): sfx(coin(), s0 + k * 0.045, -0.3, db(-31 - k * 0.3))
for k in range(16): sfx(coin(), s1 + k * 0.03, 0.3, db(-32 - k * 0.25))
cue("the price stacks rise", s0)
sfx(ding([1318.5, 1975.5], 0.8), T["big"] + 0.03, -0.2, db(-25)); cue("$5 = a third", T["big"])
sfx(whoosh(0.7, 500, 2600), T["tiny"] - 0.05, 0.2, db(-27)); sfx(ding([1567.98, 2349.3], 0.5), T["tiny"] + 0.2, 0.3, db(-30)); cue("tiny: $5 = 4%", T["tiny"])
# the study: the board, the bars fill, the cheap one
sfx(whoosh(0.5, 600, 2400), T["classic"] - 0.15, 0, db(-27)); sfx(blip(392, 0.6, 0.6), T["twice5"], -0.2, db(-27)); flip(T["twice5"] + 0.4, 6, 0, -30)
sfx(bell(1174.7), T["cheap"] + 0.02, 0.2, db(-27)); sfx(coin(), T["cheap"] + 0.1, 0.3, db(-26)); cue("68% against 29%; saved $5", T["twice5"])
# the fee: the chip, the coins start to stack, then the tower of a thousand
pop_(T["fee6"], 880, 0, -27)
ri0, ri1 = CU["rise"]
tt = T["fee6"] + 0.3; k = 0
while tt < ri0: sfx(coin(), tt, 0.2 * np.sin(k), db(-32)); k += 1; tt += max(0.09, 0.32 - k * 0.025)
for k in range(46): sfx(coin(), ri0 + (ri1 - ri0) * (k / 46) ** 0.8, 0.3 * np.sin(k * 1.3), db(-31 + 3 * k / 46))
sfx(whoosh(1.8, 300, 3400), ri0, 0, db(-24)); cue("the tower of a thousand coins", ri0)
sfx(fall(0.45, 2000, 900), CU["fees"][0] - 0.45, 0, db(-30)); sfx(clank(1700), CU["fees"][0], 0, db(-20)); sfx(thud(90, 45, 0.35), CU["fees"][0], 0, db(-26)); cue("fee in: $1 on top", CU["fees"][0])
# the rehook: the music holds its breath, a low hit, a rising breath
sfx(thud(64, 32, 0.6), T["rehook"] + 0.05, 0, db(-21)); sfx(whoosh(1.4, 300, 2400), T["rehook"] + 0.2, 0, db(-27)); pop_(T["thou8"] + 0.9, 698.5, 0, -28)
sfx(blip(587.3, 0.4, -0.2), T["small"] - 0.25, 0, db(-27)); cue("rehook: too small to count", T["rehook"])
sfx(fall(0.45, 2000, 900), CU["fees"][1] - 0.45, 0, db(-30)); sfx(clank(1600), CU["fees"][1], 0, db(-20)); pop_(CU["fees"][1] + 0.12, 784, 0.3, -27); cue("fee out: twice", CU["fees"][1])
# your five, the fees come down onto them, two go
sfx(whoosh(0.8, 2600, 400), T["make9"] - 0.2, 0, db(-27))
for k, tm in enumerate(CU["mine"]): sfx(coin(), tm, -0.3 + 0.15 * k, db(-25))
cue("your five", CU["mine"][0])
sfx(fall(0.32, 1800, 600), CU["fall"], 0, db(-26)); sfx(clank(1900), CU["land"], 0.1, db(-21)); sfx(clank(1750), CU["land"] + 0.12, -0.1, db(-22)); pop_(T["b10"] + 0.2, 523.3, 0, -28)
sfx(blip(330, 0.3, -0.3), CU["land"] + 0.18, 0, db(-26)); cue("the fees land on your five", CU["land"])
sfx(whoosh(1.0, 400, 3000), CU["pay"], 0, db(-25)); sfx(coin(), CU["pay"] + 0.05, -0.2, db(-27)); sfx(coin(), CU["pay"] + 0.17, 0.2, db(-27)); cue("two of your five go to fees", CU["pay"])
# the hit: back over the street, five on both sides
sfx(whoosh(0.9, 2400, 500), T["b11"] + 0.05, 0, db(-26)); pop_(T["cross11"], 659.3, 0, -28)
for k in range(5): sfx(tick(2600 + 100 * k, 0.014, 0.3), T["five11"] + k * 0.06, -0.4 + 0.2 * k, db(-30))
for k in range(5): sfx(tick(2300 + 100 * k, 0.014, 0.3), T["hand"] + k * 0.06, -0.4 + 0.2 * k, db(-30))
sfx(blip(330, 0.3, -0.3), T["two11"] + 0.05, 0, db(-27)); cue("cross town for five / two of every five to fees", T["b11"])
# the last card
sfx(ding([523.3, 784, 1046.5], 1.6), T["maybe1"], 0, db(-23)); sfx(ding([440, 659.3], 1.4), T["maybe2"], 0, db(-25)); sfx(ding([659.3, 987.8], 1.2), T["use"], 0, db(-27)); cue("last card", T["maybe1"])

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

