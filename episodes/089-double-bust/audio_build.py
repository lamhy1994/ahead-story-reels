# Soundtrack for "Double Bust" (episode 89, turn format): soft music + casino-hall and blackjack-table sounds, all synthesized.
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


# ───────── music: D minor, 84 BPM. Light and quick at the table, lower at the turn, a steady pulse for the board,
# the music holds its breath on the rehook, a firmer pulse for the coin and the months, a few slow notes under the last line.
BEAT = 60 / 84
CH = {"Dm": ["D", "F", "A"], "Dm9": ["D", "F", "A", "E"], "Bb": ["Bb", "D", "F"], "Bb7": ["Bb", "D", "F", "A"], "F": ["F", "A", "C"], "C": ["C", "E", "G"], "Gm": ["G", "Bb", "D"], "A": ["A", "C#", "E"], "As": ["A", "D", "E"]}
ROOT = {"Dm": "D2", "Dm9": "D2", "Bb": "Bb1", "Bb7": "Bb1", "F": "F2", "C": "C2", "Gm": "G1", "A": "A1", "As": "A1"}
PROG = [(0, "Dm9"), (T["busts1"], "F"), (T["takes1"], "Gm"), (T["turn"], "As"), (T["how"], "Dm"), (T["bust4"], "Bb"), (T["lost4"], "Gm"), (T["b5"], "Dm"),
        (T["still5"], "Bb"), (T["six5"], "A"), (T["b6"], "Dm"), (T["dips7"], "Gm"), (T["gone7"], "A"), (T["rehook"], "As"), (T["b9"], "Gm"), (T["day9"], "Bb"),
        (T["b10"], "Dm"), (T["five10"], "A"), (T["b11"], "Bb7"), (T["ten11"], "Gm"), (T["maybe1"], "Dm9"), (T["maybe2"], "Bb7"), (T["end"] + 0.4, "Dm9"), (DUR, "Dm9")]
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
    d = t1 - t0; lvl = 0.8 if t0 >= T["maybe1"] - 0.1 else 0.62 if T["rehook"] <= t0 < T["b9"] else 1.0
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
arp(0.0, T["turn"] - 0.1, BEAT / 2, [0, 2, 4, 2, 3, 5, 4, 2], 4, 0.3, kalimba)                    # the table: light and quick
arp(T["turn"] + 0.3, T["how"] - 0.1, BEAT, [0, 2, 1, 3], 3, 0.34)                                 # the turn: slower, lower
arp(T["how"] + 0.4, T["b6"] - 0.2, BEAT / 2, [0, 2, 3, 2, 4, 3, 2, 1], 3, 0.34)                   # you play first; same rules, still -5.7 cents
arp(T["b6"] + 0.1, T["rehook"] - 0.15, BEAT / 2, [0, 2, 4, 2, 3, 5, 4, 2], 3, 0.34)              # 10x: the dip, OUT (then a breath)
drums(T["b6"], T["rehook"] - 0.3, 0.2)
arp(T["b9"] + 0.15, T["b11"] - 0.2, BEAT / 2, [0, 1, 2, 3, 4, 5, 4, 3], 3, 0.34)                 # the coin, the months
drums(T["b9"] + 0.15, T["b11"] - 0.3, 0.22)
arp(T["b11"] + 0.1, T["maybe1"] - 0.3, BEAT, [0, 2, 1, 3], 3, 0.3)                                # the dollar over the table
MEL = ["A4", None, "F4", "D4", None, "F4", "E4", None, "D4", None, None, "A3"]                       # the last lines: a few slow notes, then quiet
for k, n in enumerate(MEL):
    if n: mus(kalimba(hz(n) * 2, 2.2), T["maybe1"] + 0.3 + k * BEAT, 0.15, 0.22)
t = np.arange(N) / SR; fo = np.minimum(1, (DUR - t) / 1.6) ** 1.2
for ch in MUS: ch *= fo

# ───────── sound effects
cues = []
def cue(name, t): cues.append((round(t, 2), name))
def flick():                                 # a card leaving the shoe: a short papery swish
    n = int(0.12 * SR); tt = np.arange(n) / SR; x = signal.sosfilt(signal.butter(2, [1800, 7000], btype="band", fs=SR, output="sos"), rng.standard_normal(n))
    return x * np.sin(np.pi * tt / 0.12) ** 1.5 * 0.9
def slap():                                  # a card landing on felt
    n = int(0.06 * SR); x = signal.sosfilt(signal.butter(2, [500, 3200], btype="band", fs=SR, output="sos"), rng.standard_normal(n)); return x * env_exp(n, 0.012, 0.0006) * 1.6
def chipclack():                             # clay chips knocking
    f = rng.uniform(1900, 2600); n = int(0.09 * SR); tt = np.arange(n) / SR
    x = (np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.012) + 0.5 * np.sin(2 * np.pi * f * 1.7 * tt) * np.exp(-tt / 0.008)) + 0.4 * rng.standard_normal(n) * np.exp(-tt / 0.006)
    return signal.sosfilt(signal.butter(2, [700, 6000], btype="band", fs=SR, output="sos"), x) * 0.6
def chipslide(dur):                          # a stack pushed across the felt
    n = int(dur * SR); tt = np.arange(n) / SR; x = signal.sosfilt(signal.butter(2, [300, 1800], btype="band", fs=SR, output="sos"), rng.standard_normal(n))
    return x * np.sin(np.pi * tt / dur) ** 0.8 * 0.55
def sting(f0=196):                           # BUST: a short falling two-note
    return np.concatenate([blip(f0 * 1.5, 0.14, -0.1), blip(f0, 0.32, -0.25)])
def step(): n = int(0.09 * SR); return signal.sosfilt(signal.butter(2, [120, 900], btype="band", fs=SR, output="sos"), rng.standard_normal(n)) * env_exp(n, 0.02, 0.002) * 1.4
def cheer(dur=1.0):                          # the players who stood get paid: a small "hey!" crowd swell
    n = int(dur * SR); tt = np.arange(n) / SR; out = []
    for ch in range(2):
        x = signal.sosfilt(signal.butter(2, [350, 2400], btype="band", fs=SR, output="sos"), rng.standard_normal(n))
        out.append(x * np.sin(np.pi * tt / dur) ** 1.4 * (0.7 + 0.3 * np.sin(2 * np.pi * 7 * tt)))
    return out[0] * 0.5, out[1] * 0.5

sfx(thud(85, 42, 0.42), 0.0, 0, db(-24)); sfx(ding([587.3, 880, 1174.7], 1.3), 0.0, 0, db(-28)); cue("first frame", 0.0)
sfx(murmur(DUR), 0.0, 0, db(-34)); sfx(noise_bed(DUR, 140, 700, 0.09, 0.6, 1.5), 0.0, 0, db(-39)); cue("casino murmur", 0.0)
for k, tj in enumerate([3.4, 7.9, 12.6, 18.4, 23.0, 29.4, 33.0, 38.6, 43.9]):                   # slot machines along the walls, a little way off
    for j in range(3): sfx(blip([1318.5, 1568, 1760][j], 0.07), tj + j * 0.08, 0.6 * (1 if k % 2 else -1), db(-38))
# hand A: your card is in the air on frame 0, it lands: BUST; he turns his card, draws: BUST too; his rake takes your chips; the others get paid
sfx(flick(), 0.0, 0.1, db(-27)); sfx(slap(), T["bust1"] + 0.05, -0.05, db(-23)); sfx(sting(220), T["bust1"] + 0.08, 0, db(-26)); cue("your card lands: BUST 26", T["bust1"])
sfx(flick(), T["flip"], 0.1, db(-29)); sfx(slap(), T["flip"] + 0.28, 0.1, db(-26)); cue("he turns his card", T["flip"])
sfx(flick(), T["beat2"] - 0.32, 0.15, db(-28)); sfx(slap(), T["beat2"], 0.1, db(-23)); sfx(sting(185), T["beat2"] + 0.04, 0.05, db(-25)); sfx(whoosh(0.35, 700, 3200), T["beat2"] - 0.1, 0, db(-31)); cue("beat 2: he busts too", T["beat2"])
sfx(chipslide(0.55), T["rake"] + 0.05, -0.05, db(-25)); 
for k in range(4): sfx(chipclack(), CU["chipsA"] + k * 0.05, 0.05, db(-25))
sfx(blip(262, 0.4, -0.3), T["takes1"] + 0.1, 0, db(-28)); cue("his rake takes your chips", T["rake"])
for k, tp in enumerate(CU["paid"]):
    for j in range(2): sfx(chipclack(), tp + j * 0.05, 0.5 * (-1 if k < 2 else 1), db(-28))
sfx(cheer(1.1), T["paid"] + 0.3, 0, db(-30)); cue("the players who stood get paid", T["paid"])
# the turn: a low hit, the big screen rises: a trade dips through the red line (OUT), climbs (called it), STILL LOST
sfx(thud(64, 32, 0.6), T["turn"] - 0.05, 0, db(-19)); sfx(whoosh(0.8, 200, 2200), T["turn"] - 0.1, 0, db(-23)); cue("the turn: the big screen rises", T["turn"])
sfx(thud(72, 38, 0.4), T["turn"] + 0.75, -0.1, db(-25)); sfx(blip(330, 0.18, -0.2), T["turn"] + 0.78, -0.1, db(-28)); cue("OUT on the screen", T["turn"] + 0.75)
sfx(ding([659.3, 987.8], 0.8), T["right2"] - 0.02, 0.15, db(-27)); cue("called it", T["right2"])
sfx(thud(66, 33, 0.5), T["same2"] - 0.05, 0, db(-21)); cue("STILL LOST", T["same2"])
sfx(ding([392, 587.3], 1.0), T["how"] + 0.05, 0, db(-26)); cue("here's why", T["how"])
# hand B: dealt at the bridge; 1 YOU, 2 DEALER; your third card: BUST; your chips go while his card stays face down
for k, td in enumerate(CU["deals"]): sfx(flick(), td - 0.3, 0.1, db(-31)); sfx(slap(), td, 0.1 * (-1) ** k, db(-28))
sfx(bell(880), T["play4"] - 0.05, -0.1, db(-27)); sfx(bell(660), T["first4"] + 0.05, 0.1, db(-29)); cue("1 YOU, 2 DEALER", T["play4"])
sfx(flick(), T["hit2"], 0.1, db(-28)); sfx(slap(), T["bust4"] + 0.02, 0, db(-23)); sfx(sting(220), T["bust4"] + 0.06, 0, db(-26)); cue("replay: BUST", T["bust4"])
sfx(chipslide(0.5), T["rake2"] + 0.05, 0, db(-25))
for k in range(3): sfx(chipclack(), CU["chipsB"] + k * 0.05, 0.05, db(-26))
cue("your chips go", T["rake2"]); sfx(tick(1500, 0.03, 0.6), T["before4"] + 0.12, 0.2, db(-27)); sfx(blip(494, 0.25, 0.1), T["turns4"] + 0.1, 0.2, db(-29)); cue("his card: not turned", T["before4"])
# same rules as the dealer: the boxes, the rules, "=", every $1, the slice: -5.7 cents
sfx(whoosh(0.6, 400, 2600), T["b5"] - 0.1, 0, db(-27))
sfx(blip(784, 0.12, 0.1), T["copy5"] + 0.02, -0.2, db(-28)); sfx(blip(784, 0.12, 0.1), T["copy5"] + 0.12, 0.2, db(-28)); cue("YOU and DEALER", T["copy5"])
for k in range(4): sfx(tick(2200 + 120 * k, 0.018, 0.4), T["every5"] + k * 0.07, 0.3 * np.sin(k), db(-30))
sfx(ding([523.3, 784], 0.7), T["move5"] + 0.05, 0, db(-28)); cue("same rules: =", T["move5"])
for k in range(10): sfx(tick(2600 - k * 60, 0.014, 0.4), T["six5"] - 0.05 + k * 0.06, -0.1, db(-31))
sfx(thud(70, 36, 0.5), T["cents5"] + 0.02, 0, db(-21)); sfx(blip(247, 0.45, -0.3), T["cents5"] + 0.08, 0, db(-27)); cue("-5.7 cents", T["cents5"])
# leverage: your bet gets its 10x tag; the dip, OUT, the market plays on
sfx(blip(988, 0.1, 0.1), T["lev6"] + 0.05, 0.1, db(-27)); sfx(chipclack(), T["lev6"] + 0.05, 0.1, db(-27)); cue("your bet: 10x", T["lev6"])
n_ = 12
for k in range(n_): sfx(blip(660 * 2 ** (-k / 14), 0.07, -0.05), T["price7"] + k * (T["gone7"] - T["price7"] - 0.1) / n_, -0.2 + 0.03 * k, db(-30))
cue("the price dips", T["price7"])
sfx(thud(60, 30, 0.6), T["gone7"] - 0.02, 0, db(-19)); sfx(puff(0.35), T["gone7"], 0, db(-28)); sfx(blip(220, 0.45, -0.35), T["gone7"] + 0.06, 0, db(-27)); cue("OUT: margin gone", T["gone7"])
sfx(whoosh(0.9, 300, 1800), T["market7"] - 0.05, 0.2, db(-28)); cue("the market plays on", T["market7"])
# the rehook: a breath, a low hit; the line climbs, your arms go up; YOU WERE OUT
sfx(thud(64, 32, 0.6), T["rehook"] + 0.02, 0, db(-21)); sfx(whoosh(0.6, 300, 2400), T["rehook"] + 0.1, 0, db(-27)); cue("rehook", T["rehook"])
for k in range(8): sfx(blip(440 * 2 ** (k / 10), 0.07, 0.05), T["rehook"] + 0.1 + k * 0.12, 0.1 + 0.03 * k, db(-30))
sfx(cheer(0.8), T["climbs8"] + 0.05, 0, db(-31)); sfx(ding([523.3, 659.3, 784], 0.9), T["climbs8"] + 0.1, 0, db(-27)); cue("it climbs, like you said", T["climbs8"])
sfx(thud(62, 31, 0.6), T["right8"] - 0.05, 0, db(-19)); sfx(sting(175), T["right8"] + 0.02, 0, db(-26)); cue("YOU WERE OUT", T["right8"])
# ten times on a coin moving 3% a day: the paths draw, a few hit the line
for k in range(26): sfx(tick(2200 + (k % 5) * 140, 0.013, 0.4), CU["coinPaths"] + k * 0.13, 0.4 * np.sin(k * 1.3), db(-32))
for tx in (T["coin9"] + 0.3, T["three9"] + 0.2, T["day9"] + 0.1): sfx(tick(1300, 0.03, 0.6), tx, -0.2, db(-28))
cue("the coin's paths", CU["coinPaths"])
# the months that end up: five cards, the fifth turns red: 1 in 5
for k, tm in enumerate(CU["months"]): sfx(blip(523.3 * 2 ** (k / 7), 0.1, 0.05), tm + 0.05, -0.4 + 0.2 * k, db(-28))
cue("five months that end up", CU["months"][0])
sfx(thud(66, 33, 0.5), CU["red5"] + 0.02, 0.3, db(-21)); sfx(sting(196), CU["red5"] + 0.05, 0.3, db(-26)); cue("the fifth: OUT FIRST, 1 in 5", CU["red5"])
# the dollar over the table: it rises; six cents pulled away; then the whole dollar goes
sfx(whoosh(0.8, 250, 2200), T["b11"] - 0.1, 0, db(-25)); sfx(coin(), T["b11"] + 0.4, 0, db(-27)); cue("the dollar rises", T["b11"])
sfx(coin(), T["six11"] + 0.02, -0.2, db(-25)); sfx(blip(392, 0.2, -0.15), T["six11"] + 0.06, -0.2, db(-28)); cue("six cents", T["six11"])
sfx(thud(58, 29, 0.7), T["whole11"] - 0.02, 0, db(-19)); sfx(whoosh(0.7, 400, 2600), T["whole11"] + 0.3, 0.2, db(-26)); cue("the whole dollar", T["whole11"])
sfx(noise_bed(DUR - T["ten11"], 150, 700, 0.1, 0.6, 1.5), T["ten11"], 0, db(-37)); cue("golden light", T["ten11"])
# you step back; the dealer deals the next hand
for j in range(5): sfx(step(), T["leave"] + 0.2 + j * 0.4, 0.2 * np.sin(j), db(-31 - j))
sfx(flick(), T["went12"] - 0.25, 0.2, db(-33)); sfx(slap(), T["went12"] + 0.05, 0.2, db(-31)); cue("the next hand", T["went12"])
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

