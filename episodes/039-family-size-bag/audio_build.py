# Soundtrack for "The Family-Size Bag" (episode 39, turn format): soft music + gentle sound effects, all synthesized.
# Reads audio/cues.json (exported from the scene) so every sound sits on the picture.
import json, numpy as np, soundfile as sf
from scipy import signal
SR = 48000
CU = json.load(open("audio/cues.json")); T = CU["T"]; DUR = CU["DUR"]; N = int(DUR * SR)
OPEN = CU.get("open", {}); ARM = CU.get("arm", "N")
rng = np.random.default_rng(1239)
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

# ───────── music: G major on match day; E minor at the turn; the sums in A minor/D; back to G for the ending. 92 BPM.
BEAT = 60 / 92
CH = {"G": ["G", "B", "D"], "Em": ["E", "G", "B"], "C": ["C", "E", "G"], "D": ["D", "F#", "A"], "Am": ["A", "C", "E"], "Bm": ["B", "D", "F#"], "Em9": ["E", "G", "B", "F#"], "Cmaj7": ["C", "E", "G", "B"]}
ROOT = {"G": "G1", "Em": "E2", "C": "C2", "D": "D2", "Am": "A1", "Bm": "B1", "Em9": "E2", "Cmaj7": "C2"}
PROG = [(0, "G"), (T["beat2"], "C"), (T["because"], "D"), (T["turn"], "Em"), (T["coinLand"], "C"), (T["how"], "D"), (T["b4"], "G"), (T["spoon4"], "C"), (T["b5"], "Am"),
        (T["twice"], "D"), (T["b6"], "G"), (T["b7"], "Em"), (T["looks"], "C"), (T["rehook"], "Em9"), (T["sackLand"], "C"), (T["b9"], "Am"), (T["ten"], "D"), (T["b10"], "Em"),
        (T["hundred"], "C"), (T["times10"], "D"), (T["b11"], "G"), (T["see"], "Em"), (T["b12"], "Cmaj7"), (T["maybe2"], "Am"), (T["end"] + 0.4, "G"), (DUR, "G")]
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
    d = t1 - t0; lvl = 0.7 if T["rehook"] <= t0 < T["sackLand"] else 0.85 if t0 >= T["b12"] - 0.1 else 1.0
    fr = [hz(f"{n}3") for n in CH[c]]
    mus(pad(fr, d), t0 - 0.25, 0, 0.9 * lvl); mus(pad([f * 2 for f in fr[:3]], d, 1.4), t0 - 0.25, 0, 0.26 * lvl); mus(bass(hz(ROOT[c]), d), t0, 0, 0.55 * lvl)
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
arp(0.0, T["turn"] - 0.1, BEAT / 2, [0, 2, 4, 2, 3, 5, 4, 2], 4, 0.3, kalimba)                    # match day: light and quick
drums(0.0, T["turn"] - 0.15, 0.24)
arp(T["turn"] + 0.3, T["how"] - 0.1, BEAT, [0, 2, 1, 3], 3, 0.34)                                   # the turn: slower, lower
arp(T["how"] + 0.3, T["rehook"] - 0.15, BEAT / 2, [0, 2, 3, 2, 4, 3, 2, 1], 3, 0.34)               # the study, one unit, the coin
drums(T["b4"], T["rehook"] - 0.2, 0.18)
arp(T["sackLand"] + 0.2, T["b11"] - 0.2, BEAT / 2, [0, 2, 1, 3, 2, 4, 3, 1], 3, 0.34)              # the sums (the music held its breath on the rehook)
drums(T["b9"], T["b11"] - 0.3, 0.2)
arp(T["b11"] + 0.25, T["b12"] - 0.2, BEAT, [0, 2, 4, 2], 4, 0.24, kalimba)                          # back home
MEL = ["B4", None, "G4", "E4", None, "G4", "A4", None, "G4", None, None, "D4"]                       # the last line: a few slow notes, then quiet
for k, n in enumerate(MEL):
    if n: mus(kalimba(hz(n) * 2, 2.2), T["b12"] + 0.2 + k * BEAT, 0.15, 0.22)
t = np.arange(N) / SR; fo = np.minimum(1, (DUR - t) / 1.6) ** 1.2
for ch in MUS: ch *= fo

# ───────── sound effects
cues = []
def cue(name, t): cues.append((round(t, 2), name))
sfx(thud(85, 42, 0.42), 0.0, 0, db(-26)); sfx(ding([783.99, 987.77, 1174.66], 1.3), 0.0, 0, db(-28)); cue("first frame", 0.0)
sfx(murmur(T["turn"] + 0.3), 0.0, 0, db(-27)); cue("the match on the TV (crowd)", 0.0)
sfx(noise_bed(1.3, 400, 2600, 0.5, 0.2, 0.35), 0.45, -0.3, db(-27)); cue("the crowd on the TV swells", 0.45)
sfx(crinkle(0.35), 0.05, 0.25, db(-30))
for tc in (0.33, 1.23): sfx(crunch(), tc, 0.2, db(-25)); sfx(crunch(0.1), tc + 0.09, 0.2, db(-29))
cue("you eat from the family-size bag", 0.05)
# beat 2: the bag goes upside down, empty; crumbs
sfx(crinkle(0.55), T["beat2"] - 0.05, 0.1, db(-25)); sfx(whoosh(0.4, 600, 2800), T["beat2"] - 0.05, 0.1, db(-26)); cue("beat 2: you tip the bag, it is empty", T["beat2"])
sfx(rattle(0.8, 30, 2600, 4800), T["beat2"] + 0.35, 0.1, db(-29)); cue("crumbs", T["beat2"] + 0.35)
for k in range(3): sfx(blip(523.25 * 2 ** (-k * 3 / 12), 0.12, -0.05), T["beat2"] + 0.45 + k * 0.13, 0.1, db(-27))
cue("empty", T["beat2"] + 0.45)
sfx(noise_bed(0.25, 1500, 5000, 0.1, 0.1, 0.06), T["hungry"] + 0.05, -0.2, db(-25)); sfx(blip(330, 0.14, -0.2), T["hungry"] + 0.08, -0.2, db(-26)); cue("hungry, crossed out", T["hungry"])
# the turn: a low hit, the TV flips to 1¢, the coin falls and lands
sfx(thud(64, 32, 0.6), T["turn"] + 0.08, 0, db(-17)); sfx(whoosh(0.45, 400, 3000), T["turn"] - 0.2, 0, db(-25)); sfx(blip(880, 0.08), T["turn"] + 0.12, -0.3, db(-26)); cue("the turn: the TV flips to 1¢", T["turn"])
sfx(whoosh(T["coinLand"] - T["coinDrop"], 900, 3600), T["coinDrop"], 0.15, db(-27))
sfx(coin(), T["coinLand"], 0.15, db(-16)); sfx(coin(), T["coinLand"] + 0.12, 0.15, db(-21)); sfx(coin(), T["coinLand"] + 0.3, 0.15, db(-25)); cue("the coin lands on the table", T["coinLand"])
sfx(blip(659.25, 0.1), T["cheap2"] + 0.02, 0.2, db(-26)); cue("1¢ · cheap?", T["cheap2"])
sfx(whoosh(0.7, 400, 2600), T["how"] + 0.05, -0.2, db(-26)); cue("to the sweets bowl", T["how"])
sfx(ding([1174.66, 1567.98], 0.8), T["study"] + 0.05, 0, db(-27)); cue("one study", T["study"])
sfx(rattle(0.35, 12, 2800, 4200), T["sweets"] + 0.1, -0.1, db(-27))
# the spoon x4, one scoop, twice
sfx(pop(420), T["spoon4"] - 0.1, -0.15, db(-22)); sfx(coin(4200, 5200), T["spoon4"] + 0.12, -0.15, db(-25)); cue("the spoon four times bigger", T["spoon4"])
sfx(thud(120, 60, 0.25), T["four"] + 0.02, 0, db(-21)); sfx(ding([987.77, 1318.51], 0.7), T["four"] + 0.05, 0, db(-25)); cue("x4", T["four"])
sfx(rattle(0.3, 10, 3000, 4500), T["took"] + 0.05, -0.2, db(-25)); sfx(blip(784, 0.09), T["one5"] + 0.03, -0.2, db(-27)); cue("one scoop", T["took"])
sfx(rattle(0.55, 30, 2600, 4600), T["scoop5"] + 0.2, -0.25, db(-21)); cue("the scoop pours onto the plate", T["scoop5"] + 0.2)
sfx(pop(600), T["twice"] + 0.12, 0.1, db(-23)); sfx(ding([783.99, 1567.98], 0.9), T["twice"] + 0.22, 0, db(-23)); cue("x2", T["twice"])
for k in range(4): sfx(blip(587.33 * 2 ** (k * 2 / 12), 0.08), T["one6"] + 0.07 + k * 0.1, -0.3 + k * 0.2, db(-27))
cue("one unit each", T["one6"])
sfx(coin(), T["unit7"] + 0.05, 0.1, db(-21)); sfx(blip(880, 0.08), T["unit7"] + 0.1, 0.1, db(-27)); cue("1 coin", T["unit7"])
for k, td in enumerate(CU["dashes"]): sfx(tick(1800 + k * 140, 0.016, 0.3), td, 0.15, db(-28))
sfx(ding([1318.51, 1975.53], 0.7), CU["dashes"][-1] + 0.1, 0.15, db(-25)); cue("room to grow: the arrow climbs", CU["dashes"][0])
# the rehook: the music holds its breath; up out of the room; the bag lands
sfx(thud(60, 30, 0.7), T["rehook"] + 0.05, 0, db(-19)); sfx(whoosh(1.3, 300, 2600), T["rehook"] + 0.1, 0, db(-24)); cue("rehook: up out of the room", T["rehook"])
sfx(blip(1400, 0.5, -0.6, 0.1), T["sackLand"] - 0.55, 0.1, db(-30)); sfx(whoosh(0.55, 500, 2200), T["sackLand"] - 0.55, 0.1, db(-26))
sfx(thud(72, 36, 1.0), T["sackLand"], 0, db(-17)); sfx(noise_bed(0.6, 60, 400, 0.3, 0.3, 0.05), T["sackLand"], 0, db(-22))
for k in range(16): sfx(coin(), T["sackLand"] + 0.05 + rng.uniform(0, 0.6), rng.uniform(-0.5, 0.5), db(-27 - rng.uniform(0, 5)))
cue("the bag lands in the garden", T["sackLand"])
sfx(tick(2600, 0.02, 0.3), T["times9"] + 0.05, 0, db(-26)); sfx(blip(659.25, 0.1), T["trillion"] + 0.05, 0, db(-26)); cue("1¢ x a trillion coins", T["trillion"])
sfx(ding([783.99, 987.77, 1174.66], 1.0), T["ten"] + 0.05, 0, db(-22)); sfx(coin(), T["ten"] + 0.1, 0.2, db(-24)); cue("= $10,000,000,000", T["ten"])
sfx(blip(587.33, 0.1), T["dollar"] + 0.05, 0, db(-26)); cue("$1 x a trillion", T["dollar"])
sfx(blip(523.25, 0.22, 0.45), T["bag10"] + 0.05, 0.1, db(-25)); sfx(whoosh(0.6, 300, 1500), T["grow10"] - 0.05, 0.1, db(-27)); cue("x? and the bag swells", T["bag10"])
for k, tg in enumerate(CU["grid"]): sfx(thud(140 + 30 * (k % 5), 70, 0.12), tg, 0.6 * np.sin(k * 1.3), db(-30)); sfx(coin(3000, 4600), tg + 0.02, 0.6 * np.sin(k * 1.3), db(-34))
sfx(ding([587.33, 880, 1174.66, 1760], 1.4), T["times10"] + 0.05, 0, db(-21)); cue("a hundred bags, x100", CU["grid"][0])
sfx(whoosh(0.9, 2600, 300), T["b11"] + 0.05, 0, db(-24)); cue("back down into the room", T["b11"])
sfx(pop(420), T["whatever11"] + 0.02, -0.15, db(-25)); sfx(pop(560), T["spoon11"] + 0.02, -0.15, db(-25)); cue("the spoon swaps", T["whatever11"])
sfx(coin(), T["cent11"] + 0.05, 0.1, db(-21)); cue("one cent", T["cent11"])
sfx(whoosh(1.6, 300, 2000), T["whatever11b"], 0, db(-27)); cue("back and up to the house and the bags", T["whatever11b"])
# the last card: a clear bell, a softer one for the second line, a small one for the check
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
