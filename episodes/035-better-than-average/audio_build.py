# Soundtrack for "Everyone's Above Average" (episode 35, turn format): a bright driving-school morning, a low hit on the turn, the logic, a few slow notes at dusk; all synthesized.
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

# ───────── music: D minor / F major, 100 BPM. Light and quick in the yard, a low hit on the turn, the music holds its breath on the rehook, a few slow notes under the last line.
BEAT = 60 / 100
CH = {"Dm": ["D", "F", "A"], "Dm9": ["D", "F", "A", "E"], "Bb": ["Bb", "D", "F"], "Bb7": ["Bb", "D", "F", "A"], "F": ["F", "A", "C"], "C": ["C", "E", "G"], "Gm": ["G", "Bb", "D"], "A": ["A", "C#", "E"], "As": ["A", "D", "E"]}
ROOT = {"Dm": "D2", "Dm9": "D2", "Bb": "Bb1", "Bb7": "Bb1", "F": "F2", "C": "C2", "Gm": "G1", "A": "A1", "As": "A1"}
PROG = [(0, "F"), (T["beat2"], "C"), (T["avg1"], "Dm"), (T["turn"], "Bb"), (T["trade"], "As"), (T["why"] + 0.3, "F"), (T["n93"], "C"), (T["top"], "Bb"), (T["half5"], "A"),
        (T["b6"], "Dm"), (T["know"], "Bb"), (T["b7"], "Gm"), (T["trade7"], "C"), (T["rehook"], "As"), (T["b9"], "Dm"), (T["eleven"], "Bb"), (T["market"], "F"), (T["picks"], "C"), (T["trading11"], "A"),
        (T["b12"], "Dm9"), (T["yours"], "Bb7"), (T["b13"], "Dm9"), (T["every"], "Bb7"), (T["end"] + 0.4, "Dm9"), (DUR, "Dm9")]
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
    d = t1 - t0; lvl = 0.8 if t0 >= T["b13"] - 0.1 else 0.5 if T["rehook"] <= t0 < T["b9"] else 1.0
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
        if b in (0, 4): mus(doum(), t, 0, gain)
        if b in (2, 6): mus(tek(2200), t, 0.2, gain * 0.5)
        if b in (1, 3, 5, 7): mus(tek(3400), t, -0.25, gain * 0.22)
        k += 1; t += BEAT / 2
arp(0.0, T["turn"] - 0.1, BEAT / 2, [0, 2, 4, 2, 3, 5, 4, 2], 4, 0.3, kalimba)                        # the yard: light and quick
drums(0.0, T["turn"] - 0.1, 0.28)
arp(T["turn"] + 0.3, T["why"] - 0.1, BEAT, [0, 2, 1, 3], 3, 0.34)                                      # the turn: slower, lower
arp(T["why"] + 0.4, T["b6"] - 0.2, BEAT / 2, [0, 2, 3, 2, 4, 3, 2, 1], 3, 0.36)                        # the reason: 93 in 100, only half
drums(T["why"] + 0.4, T["b6"] - 0.3, 0.18)
arp(T["b6"] + 0.1, T["b7"] - 0.2, BEAT, [0, 2, 4, 3], 4, 0.2, kalimba)                                 # we forget: softer
arp(T["b7"] + 0.2, T["rehook"] - 0.15, BEAT / 2, [0, 1, 2, 3, 4, 5, 4, 3], 3, 0.4)                     # trading more: busier (the music holds its breath on the rehook)
drums(T["trade7"] - 0.3, T["rehook"] - 0.2, 0.26)
arp(T["b9"] + 0.25, T["b12"] - 0.3, BEAT, [0, 2, 1, 3], 3, 0.33)                                       # the households: steady
arp(T["b12"] + 0.1, T["b13"] - 0.4, BEAT / 2, [5, 3, 4, 2, 3, 1, 2, 0], 4, 0.2, kalimba)                 # back in the yard: every hand up
MEL = ["A4", None, "F4", "D4", None, "F4", "E4", None, "D4", None, None, "A3"]                          # the last line: a few slow notes, then quiet
for k, n in enumerate(MEL):
    if n: mus(kalimba(hz(n) * 2, 2.2), T["b13"] + 0.3 + k * BEAT, 0.15, 0.22)
t = np.arange(N) / SR; fo = np.minimum(1, (DUR - t) / 1.6) ** 1.2
for ch in MUS: ch *= fo

# ───────── sound effects
cues = []
def cue(name, t): cues.append((round(t, 2), name))
stamp = lambda: thud(150, 55, 0.22)
def flap(dur=0.4):                                                                                    # a board turning over: a soft whump of air with a click at the middle
    n = int(dur * SR); x = signal.sosfilt(signal.butter(2, [180, 1600], btype="band", fs=SR, output="sos"), rng.standard_normal(n)); tt = np.arange(n) / SR
    return x * np.sin(np.pi * tt / dur) ** 1.5 * 1.4
def horn(dur=0.32):                                                                                   # a small car horn, two tones
    n = int(dur * SR); tt = np.arange(n) / SR; x = signal.square(2 * np.pi * 415 * tt) * 0.5 + signal.square(2 * np.pi * 523 * tt) * 0.5
    x = signal.sosfilt(signal.butter(2, [300, 2400], btype="band", fs=SR, output="sos"), x); e = np.minimum(1, tt / 0.01) * np.minimum(1, (dur - tt) / 0.04); return x * e * 0.5
def click(): return tick(2900 + rng.uniform(-300, 300), 0.012, 0.35)
sfx(thud(85, 42, 0.42), 0.0, 0, db(-24)); sfx(ding([523.3, 784, 1046.5], 1.3), 0.0, 0, db(-26)); cue("first frame", 0.0)
sfx(noise_bed(DUR, 200, 1200, 0.11, 0.5, 1.2), 0.0, 0, db(-40)); sfx(murmur(T["turn"] + 0.3), 0.0, 0, db(-36)); sfx(murmur(T["b13"] - T["b12"] + 0.4), T["b12"] - 0.1, 0, db(-37)); cue("yard: wind and a murmur", 0.0)
sfx(whoosh(0.5, 600, 3000), T["raise"] + 0.02, -0.1, db(-28)); sfx(blip(660, 0.12, 0.3), T["raise"] + 0.35, -0.1, db(-26)); cue("your hand goes up", T["raise"] + 0.05)
for k, th in enumerate(CU["hands"]): sfx(blip(587.3 * 2 ** ((k % 7) / 12), 0.07, 0.25), th, 0.6 * np.sin(k * 1.7), db(-29))
sfx(murmur(1.6), T["beat2"], 0, db(-30)); sfx(ding([1046.5, 1568], 0.8), T["beat2"] + 0.55, 0.1, db(-29)); cue("every other hand goes up (beat 2)", T["beat2"])
# the turn: a low hit; your hand against the board; the board turns into a price chart
sfx(thud(64, 32, 0.6), T["turn"] + 0.05, 0, db(-18)); sfx(whoosh(0.9, 300, 2400), T["turn"] - 0.05, 0, db(-25)); cue("the turn", T["turn"])
sfx(bell(880), T["same"] + 0.05, 0.1, db(-30)); sfx(flap(0.4), T["trade"] - 0.2, 0, db(-22)); sfx(blip(392, 0.14, -0.2), T["trade"] + 0.02, 0, db(-27)); cue("the board flips to a chart", T["trade"] - 0.2)
# here's why: up over the yard; 93 in 100; the halves; only half can be
sfx(whoosh(1.4, 200, 2200), T["why"] + 0.05, 0, db(-24)); cue("crane up over the yard", T["why"] + 0.1)
nt = 30
for k in range(nt): sfx(tick(2500 + (k % 5) * 120, 0.012, 0.45), T["study"] + k * (T["n93"] + 0.45 - T["study"]) / nt, 0.5 * np.sin(k * 1.3), db(-31))
sfx(ding([587.3, 880, 1174.7], 1.2), T["n93"] + 0.3, 0, db(-22)); cue("93 in 100", T["n93"] + 0.3)
sfx(ding([1174.7, 1760], 0.9), T["top"], 0.3, db(-27)); sfx(blip(784, 0.1), T["top"] + 0.02, 0.3, db(-28)); sfx(blip(523.3, 0.1), T["top"] + 0.22, -0.3, db(-28)); cue("top half / bottom half", T["top"])
sfx(tick(1800, 0.03, 0.2), T["half4"] - 0.05, 0, db(-26))
sfx(stamp(), T["half5"] + 0.02, 0, db(-18)); cue("only half can be (stamp)", T["half5"])
for k in range(12): sfx(tick(2200 - k * 70, 0.014, 0.4), T["half5"] + 0.05 + k * 0.03, 0.4 * np.sin(k), db(-31))
for k, td in enumerate(CU["drops"]): sfx(blip(523.3 * 2 ** (-k / 12), 0.12, -0.3), td, -0.3 + k * 0.12, db(-28))
cue("six hands come down", CU["drops"][0])
# we forget our own near-misses, and know little about other drivers
sfx(whoosh(1.2, 2400, 400), T["be"] + 0.15, 0, db(-27)); sfx(blip(880, 0.1, 0.2), T["forget"] + 0.02, 0, db(-27)); cue("thought bubble", T["forget"])
sfx(horn(0.3), T["near"] + 0.02, 0.2, db(-30)); cue("near-miss horn", T["near"])
sfx(puff(0.4), T["near"] + 0.6, 0, db(-26)); cue("the bubble fades (forgotten)", T["near"] + 0.6)
for k, tq in enumerate(CU["qs"]): sfx(blip(659.3 + k * 40, 0.08, 0.35), tq, 0.6 * np.sin(k * 2.1), db(-29))
cue("question marks", CU["qs"][0])
# in trading: the hand clicks, the counter runs
sfx(whoosh(1.0, 300, 2000), T["drivers"] + 0.2, 0, db(-27)); cue("down behind you to the chart", T["drivers"] + 0.3)
tt = T["trade7"] - 0.3; k = 0
while tt < T["rehook"] - 0.15: sfx(click(), tt, 0.3 * np.sin(k), db(-27 if k % 2 == 0 else -30)); tt += 0.075 + 0.04 * (k % 3 == 0); k += 1
cue("clicks: trades 1 to 41", T["trade7"] - 0.3)
# the rehook: the music stops; three wins; the stamp; it falls
sfx(thud(64, 32, 0.6), T["rehook"] + 0.05, 0, db(-21)); sfx(whoosh(0.6, 300, 2400), T["rehook"] + 0.15, 0, db(-26)); cue("rehook", T["rehook"])
for k, tk in enumerate(CU["ticks"]): sfx(blip(523.3 * 2 ** (k * 4 / 12), 0.16), tk, -0.2 + k * 0.1, db(-23))
cue("three wins", CU["ticks"][0])
sfx(stamp(), T["proof"] - 0.03, 0, db(-19)); sfx(ding([784, 1174.7, 1568], 1.0), T["proof"] + 0.02, 0, db(-25)); cue("above average (stamp)", T["proof"])
sfx(thud(110, 40, 0.35), T["arent"] + 0.02, 0, db(-20)); sfx(whoosh(0.6, 2600, 300), T["arent"] + 0.05, -0.2, db(-25)); cue("the stamp falls", T["arent"])
# the households, the bars, the cost of trading
sfx(whoosh(0.8, 500, 2800), T["households"] - 0.1, 0, db(-25)); cue("households board", T["households"])
for k in range(5): sfx(tick(2000 + k * 160, 0.014, 0.4), T["households"] + k * 0.1, -0.4 + k * 0.2, db(-29))
sfx(blip(784, 0.12, 0.2), T["most"] + 0.02, 0.2, db(-26)); sfx(blip(330, 0.22, -0.35), T["least"] + 0.02, 0.2, db(-25)); cue("traded most / earned least", T["most"])
sfx(blip(392, 0.6, 0.5, 0.15), T["eleven"] + 0.02, -0.1, db(-26)); cue("11.4% bar", T["eleven"])
sfx(blip(523.3, 0.6, 0.6, 0.15), T["market"] + 0.02, 0.1, db(-25)); sfx(ding([523.3, 784], 0.9), T["eighteen"] + 0.05, 0.1, db(-26)); cue("17.9% bar", T["market"])
sfx(whoosh(0.7, 500, 2000), T["picks"] + 0.02, 0, db(-28)); cue("before costs (ghost bar)", T["picks"])
sfx(thud(90, 40, 0.4), T["trading11"] - 0.03, 0, db(-20)); sfx(blip(262, 0.25, -0.3), T["trading11"] + 0.05, 0, db(-26)); cue("the cost of trading (red)", T["trading11"])
# back in the yard: the board turns back, every hand up, yours
sfx(whoosh(0.9, 2600, 500), T["b12"] + 0.05, 0, db(-26)); sfx(flap(0.4), T["b12"] + 0.2, 0, db(-24)); cue("back to the yard", T["b12"])
for k in range(6): sfx(blip(587.3 * 2 ** (k / 12), 0.07, 0.25), T["b12"] + 0.25 + k * 0.08, 0.5 * np.sin(k * 1.9), db(-30))
sfx(ding([587.3, 880, 1174.7], 1.2), T["n93b"] + 0.05, 0, db(-23)); cue("93 hands", T["n93b"])
sfx(bell(1174.7), T["yours"] + 0.02, 0, db(-25)); sfx(ding([880, 1318.5], 1.0), T["yours"] + 0.1, 0, db(-27)); cue("yours (glow)", T["yours"])
sfx(noise_bed(DUR - T["b13"], 150, 700, 0.1, 0.6, 1.5), T["b13"], 0, db(-37)); cue("dusk", T["b13"])
# the last card: a clear bell, a softer one for the second line, a small one for the check
sfx(ding([587.3, 880, 1174.7], 1.6), T["maybe"], 0, db(-23)); sfx(ding([523.3, 784], 1.4), T["every"], 0, db(-25)); sfx(ding([784, 1174.7], 1.2), T["use"], 0, db(-27)); cue("last card", T["maybe"])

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
