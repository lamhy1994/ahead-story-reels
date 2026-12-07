# Soundtrack for "The Second Visit" (episode 53, turn format): music + sound effects, all synthesized.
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

# ───────── music: G major, 96 BPM. A warm evening at a bistro: plucked strings and a soft music box over a light brush groove in the hook,
# a low hit and a minor chord on the turn, a steady pulse through the reason and the chart; the music holds its breath on the rehook;
# a few slow notes under the last line.
BEAT = 60 / 96
CH = {"G": ["G", "B", "D"], "C": ["C", "E", "G"], "D": ["D", "F#", "A"], "Em": ["E", "G", "B"], "Am": ["A", "C", "E"], "Bm": ["B", "D", "F#"],
      "Em7": ["E", "G", "B", "D"], "Cmaj7": ["C", "E", "G", "B"], "Gmaj7": ["G", "B", "D", "F#"], "Dsus": ["D", "G", "A"], "Am7": ["A", "C", "E", "G"]}
ROOT = {"G": "G1", "C": "C2", "D": "D2", "Em": "E2", "Am": "A1", "Bm": "B1", "Em7": "E2", "Cmaj7": "C2", "Gmaj7": "G1", "Dsus": "D2", "Am7": "A1"}
PROG = [(0, "G"), (T["beat2"], "C"), (T["never1"], "D"), (T["turn"], "Em"), (T["slumps"], "Am"), (T["why"] + 0.3, "C"), (T["b4"], "G"), (T["table4"], "D"), (T["b5"], "Em"),
        (T["one5"], "C"), (T["sixteen"], "D"), (T["b6"], "G"), (T["lucky"], "C"), (T["b7"], "Am"), (T["join7"], "Dsus"), (T["rehook"], "Em7"), (T["b9"] + 0.2, "C"), (T["b10"], "G"),
        (T["b11"], "Am"), (T["double"], "D"), (T["b12"], "Cmaj7"), (T["joined"], "D"), (T["b13"], "Em7"), (T["maybe2"], "Cmaj7"), (T["end"] + 0.4, "Gmaj7"), (DUR, "Gmaj7")]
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
    d = t1 - t0; lvl = 0.8 if t0 >= T["b12"] - 0.1 else 0.55 if T["rehook"] <= t0 < T["b9"] + 0.1 else 1.0
    fr = [hz(f"{n}3") for n in CH[c]]
    mus(pad(fr, d), t0 - 0.25, 0, 0.9 * lvl); mus(pad([f * 2 for f in fr[:3]], d, 1.4), t0 - 0.25, 0, 0.26 * lvl); mus(bass(hz(ROOT[c]), d), t0, 0, 0.55 * lvl)
def arp(t0, t1, step_, pat, lo, gain, kind=pluck, sw=0.0):
    k = 0; t = t0
    while t < t1 - 0.05:
        ts = tones(chord_at(t + 0.02), lo); f = ts[pat[k % len(pat)] % len(ts)]
        mus(kind(f), t + (sw if k % 2 else 0), 0.35 * np.sin(k * 1.9), gain * (1.0 if k % 2 == 0 else 0.72)); k += 1; t += step_
def brush(t0, t1, gain):                       # a soft brush groove: a low knock on 1 and 3, brushes on the off-beats
    t = t0; k = 0
    while t < t1 - 0.1:
        b = k % 8
        if b in (0, 4): mus(doum(), t, 0, gain * 0.8)
        if b % 2 == 1: mus(tek(4200), t, 0.3, gain * 0.2)
        if b in (2, 6): mus(tek(2100), t, -0.2, gain * 0.35)
        k += 1; t += BEAT / 2
arp(0.0, T["turn"] - 0.1, BEAT / 4, [0, 2, 4, 2, 3, 5, 4, 2], 4, 0.22, kalimba, 0.03)               # the evening: quick, bright
arp(0.0, T["turn"] - 0.1, BEAT / 2, [0, 2, 1, 2], 3, 0.2)
brush(0.0, T["turn"] - 0.15, 0.2)
arp(T["turn"] + 0.2, T["why"] - 0.1, BEAT, [0, 2, 1, 3], 3, 0.34)                                    # the turn: slower, lower
arp(T["why"] + 0.4, T["rehook"] - 0.2, BEAT / 2, [0, 2, 3, 2, 4, 3, 2, 1], 3, 0.3)                  # the reason, the coins, the list
brush(T["b4"], T["b6"] - 0.1, 0.13); brush(T["b6"], T["rehook"] - 0.2, 0.15)
arp(T["b9"] + 0.25, T["b12"] - 0.3, BEAT / 2, [0, 2, 3, 2, 4, 3, 2, 1], 3, 0.27)                    # a normal year, six in ten, over double (the music held its breath on the rehook)
brush(T["b10"], T["b12"] - 0.3, 0.12)
MEL = ["B4", None, "D5", "G4", None, "A4", "F#4", None, "E4", None, None, "D4"]                      # the last line: a few slow notes, then quiet
for k, n in enumerate(MEL):
    if n: mus(kalimba(hz(n), 2.2), T["b12"] + 0.3 + k * BEAT * 1.25, 0.15, 0.24)
t = np.arange(N) / SR; fo = np.minimum(1, (DUR - t) / 1.6) ** 1.2
for ch in MUS: ch *= fo

# ───────── sound effects
cues = []
def cue(name, t): cues.append((round(t, 2), name))
def plate(t, g=-24):                           # a plate set down on a table: a short bright clack over a soft knock
    sfx(tick(3400, 0.03, 0.4), t, 0.1, db(g)); sfx(thud(140, 70, 0.18), t, 0.1, db(g - 4)); sfx(coin(), t + 0.01, 0.1, db(g - 6))
def clinks(t0, t1, every=1.4, g=-35):          # cutlery and glasses round the terrace
    r = np.random.default_rng(53); t = t0
    while t < t1: sfx(coin(), t, r.uniform(-0.7, 0.7), db(g + r.uniform(-3, 2))); t += every * r.uniform(0.5, 1.5)
sfx(thud(85, 42, 0.42), 0.0, 0, db(-25)); sfx(ding([392, 587.3, 784], 1.3), 0.0, 0, db(-29)); cue("first frame", 0.0)
sfx(chatter(DUR), 0.0, 0, db(-30)); sfx(noise_bed(DUR, 120, 900, 0.09, 0.5, 1.0), 0.0, 0, db(-39)); clinks(0.4, DUR - 2.0); cue("a terrace at dinner: voices, cutlery", 0.0)
# beat 2: your plate lands; two stars drop and clatter on the stones
plate(CU["plate"] - 0.02); cue("your plate lands", CU["plate"])
for k, td in enumerate(CU["starDrops"]):
    sfx(fall(0.45, 1900 - 200 * k, 700), td - 0.5, 0.3, db(-29)); sfx(clank(1500 - 150 * k), td, 0.35, db(-25)); sfx(clank(1300 - 150 * k), td + 0.12, 0.35, db(-31))
sfx(nope(0.34), CU["starDrops"][1] + 0.15, 0.2, db(-25)); cue("two stars drop", CU["starDrops"][0])
pop_(T["never1"] + 0.05, 784, -0.2, -27); pop_(T["good"] + 0.1, 659.3, 0.2, -28); cue("never as good", T["never1"])
# the turn: a low hit; the chalkboard turns over; the months rise; the short one; you join
sfx(thud(64, 32, 0.6), T["turn"] - 0.03, 0, db(-18)); cue("the turn", T["turn"])
f0, f1 = CU["flip"]; sfx(whoosh(f1 - f0 + 0.3, 500, 2600), f0, 0.3, db(-25)); sfx(creak(0.6), f0 + 0.1, 0.3, db(-31)); sfx(thud(110, 60, 0.25), f1, 0.3, db(-27)); cue("the board turns over", f0)
for k, tb in enumerate(CU["bars"][:5]): sfx(blip(392 * 2 ** (k / 12 * 2), 0.12, 0.3), tb + 0.05, 0.3, db(-29 + (3 if k == 4 else 0)))
sfx(ding([1174.7, 1568], 0.7), CU["bars"][4] + 0.25, 0.3, db(-28)); cue("the months rise: the tall one", CU["bars"][0])
sfx(blip(330, 0.35, -0.35), CU["bars"][5] + 0.05, 0.3, db(-25)); cue("the short month", CU["bars"][5])
pop_(T["join2"] + 0.1, 880, 0.3, -25); cue("you join", T["join2"])
sfx(whoosh(0.7, 400, 3000), T["why"] + 0.05, 0, db(-26)); cue("here's why: back to your table", T["why"])
# luck lining up: a light wave along the string lights
sfx(shimmer(1.1, 1500, 4200), T["luck4"] + 0.05, -0.2, db(-27)); cue("the lights over your table, one after another", T["luck4"])
# four coins come up heads: table, food, waiter, mood
for k, tc in enumerate(CU["coinsPop"]): sfx(coin(), tc, -0.4 + 0.27 * k, db(-24)); sfx(blip(587.3 * 2 ** (k * 4 / 12), 0.14, 0.2), tc + 0.35, -0.4 + 0.27 * k, db(-30))
cue("four coins: table, food, waiter, mood", CU["coinsPop"][0])
sfx(whoosh(0.6, 700, 2600), CU["coinsRow"], 0, db(-29))
for k in range(4): sfx(kalimba(hz(["G5", "B5", "D6", "G6"][k]), 0.9), CU["coinsRow"] + 0.45 + k * 0.11, -0.3 + 0.2 * k, db(-25))
cue("four heads in a row", CU["coinsRow"])
for k, tn in enumerate(CU["nights"]): sfx(tick(2000 + 90 * k, 0.012, 0.35), tn + 0.05, -0.5 + k / 16, db(-33))
sfx(ding([1568, 2349.3], 0.9), T["sixteen"] + 0.05, 0.2, db(-25)); cue("16 nights, one all heads", CU["nights"][0])
# the coins fly to the tall month and stack on it
sfx(whoosh(T["lucky"] - T["tops"] + 0.4, 300, 3200), T["tops"] - 0.05, 0.3, db(-25)); cue("the coins fly to the tall month", T["tops"])
for k, tl in enumerate(CU["coinsFly"]): sfx(clank(1800 + 120 * k), tl, 0.3, db(-26))
pop_(T["tops"] + 0.2, 880, 0.3, -27); sfx(bell(1174.7), T["lucky"] + 0.05, 0.3, db(-28)); cue("a lucky month: #1 on the list", T["lucky"])
sfx(shimmer(0.8, 1800, 3800), T["see"] + 0.05, 0.3, db(-29)); pop_(T["join7"] + 0.05, 880, 0.3, -25); cue("you see them, you join", T["see"])
# the rehook: the music holds its breath, a low hit, a rising breath; the next month turns red
sfx(thud(64, 32, 0.6), T["rehook"] + 0.05, 0, db(-21)); sfx(whoosh(1.4, 300, 2400), T["rehook"] + 0.2, 0, db(-27)); cue("rehook: their next month", T["rehook"])
sfx(nope(0.36), T["lost"] + 0.05, 0.3, db(-24)); cue("lost it?", T["lost"])
# it isn't: the rest of the year rises to the normal line
for k, tb in enumerate(CU["bars"][6:]): sfx(blip(523.3, 0.1, 0.2), tb + 0.05, -0.3 + 0.12 * k, db(-31))
sfx(whoosh(0.5, 800, 2000), T["isnt"] + 0.35, 0, db(-30)); sfx(ding([784, 1174.7], 0.8), T["isnt"] + 0.6, 0, db(-28)); cue("a normal year: the normal line", T["isnt"])
# six trades in ten
for tw, c in CU["trades"]: sfx(blip(880 if c == "w" else 330, 0.1, 0.2 if c == "w" else -0.3), tw + 0.05, 0.1, db(-29 if c == "w" else -30))
cue("six wins in ten", CU["trades"][0][0])
# best month against a normal one: the double line, x2.5
sfx(blip(392, 0.5, 0.6), T["best11"], 0.3, db(-28)); sfx(whoosh(0.6, 600, 2400), T["double"] - 0.1, 0.3, db(-28)); sfx(ding([1318.5, 1975.5], 0.8), T["double"] + 0.25, 0.3, db(-25))
pop_(T["normal"] + 0.05, 784, 0.3, -27); cue("over double: x2.5", T["double"])
# the hit: the best night over your table, the best month on the board
sfx(whoosh(0.9, 2400, 500), T["b12"] + 0.05, 0, db(-27)); sfx(bell(1046.5), T["night12"] + 0.02, -0.3, db(-26)); sfx(bell(1174.7), T["month12"] + 0.02, 0.3, db(-26)); cue("the best night / the best month", T["b12"])
# the last card
sfx(ding([392, 587.3, 784], 1.6), T["maybe1"], 0, db(-23)); sfx(ding([493.9, 740], 1.4), T["maybe2"], 0, db(-25)); sfx(ding([587.3, 880], 1.2), T["use"], 0, db(-27)); cue("last card", T["maybe1"])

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

