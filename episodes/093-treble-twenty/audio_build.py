# Soundtrack for "The Treble Twenty" (episode 93, turn format): soft festive music + gentle sound effects, all synthesized.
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

# ───────── music: F major / D minor, 88 BPM. Light and quick in the pub garden (a music box and sleigh-bell ticks), a low hit on the turn,
# steady under the board and the charts, the music holds its breath on the rehook, warm under the averages, a few slow notes under the last line.
BEAT = 60 / 88
CH = {"F": ["F", "A", "C"], "Fmaj7": ["F", "A", "C", "E"], "Dm": ["D", "F", "A"], "Dm7": ["D", "F", "A", "C"], "Bb": ["Bb", "D", "F"], "Bbmaj7": ["Bb", "D", "F", "A"], "C": ["C", "E", "G"], "Gm": ["G", "Bb", "D"], "A": ["A", "C#", "E"], "Csus": ["C", "F", "G"]}
ROOT = {"F": "F2", "Fmaj7": "F2", "Dm": "D2", "Dm7": "D2", "Bb": "Bb1", "Bbmaj7": "Bb1", "C": "C2", "Gm": "G1", "A": "A1", "Csus": "C2"}
PROG = [(0, "Fmaj7"), (T["between"], "Bbmaj7"), (T["turn"], "Dm"), (T["trade2"], "A"), (T["why"] + 0.3, "Dm7"), (T["b4"], "Bb"), (T["hit4"], "A"), (T["b5"], "Dm"), (T["drop"], "Gm"),
        (T["b6"], "Bb"), (T["half"], "C"), (T["first"], "A"), (T["rehook"], "Dm"), (T["t20b"], "F"), (T["b8"], "Bb"), (T["b9"], "Gm"), (T["b10"], "C"), (T["n13"], "F"),
        (T["b11"], "Bbmaj7"), (T["then11"], "Gm"), (T["top11"], "A"), (T["b12"], "Dm7"), (T["maybe2"], "Bbmaj7"), (T["end"] + 0.4, "Fmaj7"), (DUR, "Fmaj7")]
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
    d = t1 - t0; lvl = 0.8 if t0 >= T["b12"] - 0.1 else 1.1 if T["b9"] <= t0 < T["b11"] else 0.82 if T["rehook"] <= t0 < T["b8"] else 1.0
    fr = [hz(f"{n}{3 if n in ('D', 'E', 'F', 'C', 'C#') else 2}") * (2 if n in ("G", "A", "Bb") else 1) for n in CH[c]]
    mus(pad(fr, d), t0 - 0.25, 0, 0.9 * lvl); mus(pad([f * 2 for f in fr[:3]], d, 1.4), t0 - 0.25, 0, 0.26 * lvl); mus(bass(hz(ROOT[c]), d), t0, 0, 0.55 * lvl)
def arp(t0, t1, step, pat, lo, gain, kind=pluck, sw=0.0):
    k = 0; t = t0
    while t < t1 - 0.05:
        ts = tones(chord_at(t + 0.02), lo); f = ts[pat[k % len(pat)] % len(ts)]
        mus(kind(f), t + (sw if k % 2 else 0), 0.35 * np.sin(k * 1.9), gain * (1.0 if k % 2 == 0 else 0.72)); k += 1; t += step
def jingle(t0, t1, gain):                    # sleigh-bell ticks on the off-beats
    t = t0; k = 0
    while t < t1 - 0.05:
        for j in range(3): mus(tick(rng.uniform(5200, 7800), 0.03, 0.85), t + j * 0.018, 0.3 * np.sin(k), gain * (0.7 if j else 1.0))
        k += 1; t += BEAT
def drums(t0, t1, gain):
    t = t0; k = 0
    while t < t1 - 0.1:
        b = k % 8
        if b in (0, 5): mus(doum(), t, 0, gain)
        if b in (2, 6): mus(tek(2100), t, -0.2, gain * 0.4)
        k += 1; t += BEAT / 2
arp(0.0, T["turn"] - 0.1, BEAT / 2, [0, 2, 4, 2, 3, 5, 4, 2], 4, 0.3, kalimba)                    # the pub garden: light and quick
jingle(BEAT / 2, T["turn"] - 0.2, 0.16)
arp(T["aim2"] + 0.2, T["b4"] - 0.1, BEAT, [0, 2, 1, 3], 3, 0.32)                                   # the turn: slower, lower
arp(T["b4"] + 0.2, T["rehook"] - 0.15, BEAT / 2, [0, 2, 3, 2, 4, 3, 2, 1], 3, 0.34)                # the board and the charts (the music holds its breath on the rehook)
drums(T["b5"], T["rehook"] - 0.25, 0.18)
arp(T["b8"], T["b11"] - 0.3, BEAT / 2, [0, 1, 2, 3, 4, 5, 4, 3], 3, 0.38)                          # the spreads and the averages: warm
drums(T["b9"], T["b11"] - 0.3, 0.22)
arp(T["b11"] + 0.2, T["b12"] - 0.4, BEAT / 2, [0, 2, 4, 2, 3, 5, 4, 2], 4, 0.26, kalimba)          # the laugh: the garden again
jingle(T["b11"] + 0.2, T["then11"] - 0.1, 0.12)
MEL = ["A4", None, "F4", "C4", None, "F4", "E4", None, "C4", None, None, "A3"]                      # the last line: a few slow notes, then quiet
for k, n in enumerate(MEL):
    if n: mus(kalimba(hz(n) * 2, 2.2), T["b12"] + 0.3 + k * BEAT, 0.15, 0.22)
t = np.arange(N) / SR; fo = np.minimum(1, (DUR - t) / 1.6) ** 1.2
for ch in MUS: ch *= fo

# ───────── sound effects
cues = []
def cue(name, t): cues.append((round(t, 2), name))
def thunk(t, pan=0.0, g=1.0):                # a dart going into the board: a short woody knock with a bright tick on top
    sfx(thud(190, 95, 0.12), t, pan, db(-19) * g); sfx(tick(2600, 0.018, 0.55), t, pan, db(-23) * g)
def swish(t, d, pan=0.0, g=1.0): sfx(whoosh(max(0.25, d), 900, 4200), t, pan, db(-28) * g)
sfx(thud(85, 42, 0.42), 0.0, 0, db(-24)); sfx(ding([523.3, 784, 1046.5], 1.3), 0.0, 0, db(-27)); cue("first frame", 0.0)
sfx(murmur(T["b4"] + 0.4), 0.0, 0, db(-33)); sfx(murmur(T["b8"] - T["rehook"] + 0.6), T["rehook"] - 0.3, 0, db(-34)); sfx(murmur(DUR - T["b11"] + 0.3), T["b11"] - 0.3, 0, db(-33)); cue("pub garden murmur", 0.0)
for k in range(5): sfx(coin(), 0.6 + k * 0.5 + rng.uniform(0, 0.1), 0.55, db(-36))                  # glasses on the landlord's tray
# the darts
for i, (t0, t1) in enumerate(CU["darts"]):
    pan = 0.15 if i != 2 else 0.4
    swish(max(0.0, t0), t1 - max(0.0, t0), pan); thunk(t1, pan * 0.5, 1.15 if i in (1, 2) else 1.0)
cue("dart in the 5", CU["darts"][0][1]); cue("beat 2: dart in the 1", CU["darts"][1][1])
sfx(ding([1046.5, 1318.5, 1568, 2093], 1.2), T["biggest"] + 0.02, 0, db(-23)); cue("treble 20 lights up: 60", T["biggest"])
sfx(blip(330, 0.22, -0.3), T["beat2"] + 0.04, 0.1, db(-25)); cue("unlucky: the 1", T["beat2"])
for k in range(5): sfx(tick(900 + 70 * (k % 2), 0.03, 0.7), T["beat2"] + 0.12 + k * 0.05, -0.3, db(-33))     # an "ooh" shuffle from your friends
sfx(blip(880, 0.12, 0.1), T["one1"], 0.3, db(-25)); sfx(blip(784, 0.12, 0.1), T["five1"], -0.3, db(-25)); cue("the 1 and the 5", T["one1"])
sfx(whoosh(0.5, 600, 3000), T["wordOut"], 0, db(-28)); cue("the word lifts", T["wordOut"])
# the turn: a low hit, the chart climbs (rising blips) and crashes (a falling sweep)
sfx(thud(64, 32, 0.6), T["aim2"], 0, db(-18)); cue("the turn", T["aim2"])
def climb(t0, t1, g=1.0):
    n = 9
    for k in range(n): sfx(blip(392 * 2 ** (k * 1.5 / 12), 0.07, 0.05), t0 + (t1 - t0) * k / n, -0.3 + 0.06 * k, db(-29) * g)
def crash(t0, t1, g=1.0): sfx(blip(880, max(0.3, t1 - t0), -0.75, 0.3), t0, 0.3, db(-25) * g); sfx(thud(90, 40, 0.4), t1, 0.3, db(-24) * g)
climb(T["aim2"] - 0.05, T["trade2"] - 0.1); crash(T["trade2"] - 0.1, T["trade2"] + 0.55); cue("chart: top and drop", T["trade2"])
sfx(whoosh(0.7, 400, 3000), T["why"] + 0.05, 0, db(-27))
# here's why: the aim mark, the finger ring, the dart into the 1
sfx(blip(1568, 0.08, 0.05), T["miss"], 0, db(-27)); sfx(ding([1318.5, 1975.5], 0.6), T["t20a"], 0, db(-28)); cue("aim at the treble 20", T["miss"])
sfx(blip(1046.5, 0.1, 0.1), T["finger4"], 0, db(-27)); cue("a finger's width", T["finger4"])
sfx(blip(294, 0.28, -0.3), T["hit4"] + 0.08, 0.2, db(-24)); cue("in the 1", T["hit4"])
# the chart again
sfx(whoosh(0.6, 500, 2800), T["b5"] + 0.05, 0, db(-27))
climb(T["chart"] - 0.05, T["top5"] + 0.05); sfx(ding([1568, 2093], 0.6), T["top5"] + 0.05, -0.1, db(-27)); crash(T["drop"] - 0.05, T["drop"] + 0.35); cue("the top, the drop", T["top5"])
# ten little charts: a tick for each, a bright ping for a sale, a low knock for a top that turned first
sfx(whoosh(0.7, 400, 2600), T["guess"] - 0.1, 0, db(-27)); cue("ten charts", T["guess"])
for k in range(10): sfx(tick(1800 + 60 * k, 0.015, 0.4), T["guess"] + 0.1 + k * 0.08, -0.4 + 0.08 * k, db(-34))
for tm, hit in CU["minis"]:
    if hit: sfx(blip(1318.5, 0.09, 0.08), tm, -0.2, db(-27))
    else: sfx(thud(150, 80, 0.14), tm, 0.2, db(-25))
sfx(thud(70, 36, 0.5), T["first"], 0, db(-20)); sfx(ding([587.3, 880], 0.9), T["first"] + 0.05, 0, db(-27)); cue("half the time, it turns first", T["first"])
# the rehook: a low hit, the music holds its breath, the pro throws 180, the garden cheers
sfx(thud(64, 32, 0.6), T["rehook"] + 0.05, 0, db(-20)); sfx(whoosh(0.7, 300, 2400), T["rehook"] + 0.15, 0, db(-27)); cue("rehook: the pro", T["rehook"])
sfx(ding([1046.5, 1568, 2093, 2637], 1.4), T["t20b"] + 0.05, 0, db(-21)); cue("180", T["t20b"])
sfx(murmur(1.4), T["t20b"], 0, db(-27)); sfx(noise_bed(1.2, 900, 3600, 2.5, 0.6, 0.2), T["t20b"] + 0.05, 0, db(-33))
for k in range(8): sfx(tick(rng.uniform(1400, 2600), 0.02, 0.6), T["t20b"] + 0.1 + k * 0.09, rng.uniform(-0.6, 0.6), db(-31))   # claps
sfx(blip(1174.7, 0.1, 0.1), T["only"], 0, db(-27)); cue("only if you stray less than this", T["only"])
for k in range(14): sfx(tick(2600 + 40 * k, 0.012, 0.3), T["stray"] + k * 0.07, -0.2 + 0.03 * k, db(-33))
cue("the pro's spread", T["stray"])
# a beginner's spray, then darts at random; the panel counts
sfx(whoosh(1.0, 300, 2400), T["b9"] - 0.1, 0, db(-26)); cue("a beginner's spray", T["beginner9"])
for k, tm in enumerate(CU["spray"]): sfx(tick(rng.uniform(1700, 2500), 0.016, 0.5), tm, rng.uniform(-0.6, 0.6), db(-30))
for k in range(10): sfx(tick(1500 + k * 90, 0.014, 0.3), T["averages"] + (k + 0.5) * (T["ten"] + 0.15 - T["averages"]) / 10, 0, db(-31))
sfx(ding([880, 1174.7], 0.9), T["ten"] + 0.1, -0.2, db(-24)); cue("10.2", T["ten"])
for k, tm in enumerate(CU["rand"]): sfx(tick(rng.uniform(2600, 3600), 0.014, 0.4), tm, rng.uniform(-0.6, 0.6), db(-31))
for k in range(12): sfx(tick(1500 + k * 100, 0.014, 0.3), T["random"] + (k + 0.5) * (T["n13"] + 0.15 - T["random"]) / 12, 0, db(-31))
sfx(ding([1174.7, 1760, 2349.3], 1.1), T["n13"] + 0.1, 0.2, db(-22)); cue("12.8", T["n13"])
# the laugh, the wild dart, then you aim at the top and it turns first
sfx(whoosh(1.2, 2400, 400), T["b11"] + 0.05, 0, db(-26))
for k in range(4): sfx(blip(rng.choice([523.3, 659.3, 784]), 0.08, 0.1), T["laugh"] + k * 0.13, -0.4 + 0.2 * k, db(-28))
cue("ha ha", T["laugh"])
sfx(blip(330, 0.18, -0.2), T["n60"] + 0.08, -0.4, db(-26)); cue("the wild dart", T["n60"])
sfx(ding([1046.5, 1568], 0.7), T["aim11"], 0, db(-27)); cue("your sell", T["aim11"])
climb(T["then11"] + 0.05, T["top11"]); crash(T["top11"] + 0.02, T["top11"] + 0.55, 1.1); cue("it turns first", T["top11"])
# the last card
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
