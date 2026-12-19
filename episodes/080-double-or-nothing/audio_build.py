# Soundtrack for "Double or Nothing" (episode 80, turn format): soft music + food-court sounds, all synthesized.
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

# ───────── music: D minor, 84 BPM. Light and quick in the food court, lower at the turn, a quick pulse while the tables play their
# rounds and the account goes all in, the music holds its breath on the rehook, it climbs with the coin test, drops when 17 go broke,
# lifts when a tenth a flip brings them back, a few slow notes under the last line.
BEAT = 60 / 84
CH = {"Dm": ["D", "F", "A"], "Dm9": ["D", "F", "A", "E"], "Bb": ["Bb", "D", "F"], "Bb7": ["Bb", "D", "F", "A"], "F": ["F", "A", "C"], "C": ["C", "E", "G"], "Gm": ["G", "Bb", "D"], "A": ["A", "C#", "E"], "As": ["A", "D", "E"]}
ROOT = {"Dm": "D2", "Dm9": "D2", "Bb": "Bb1", "Bb7": "Bb1", "F": "F2", "C": "C2", "Gm": "G1", "A": "A1", "As": "A1"}
PROG = [(0, "Dm9"), (T["friend1"], "Bb7"), (T["toss1"], "Gm"), (T["turn"], "As"), (T["why"], "Dm"), (T["keep4"], "Bb"), (T["one4"], "A"),
        (T["b5"], "Dm"), (T["but5"], "Gm"), (T["all5"], "A"), (T["b6"], "Dm"), (T["same6"], "A"), (T["rehook"], "As"), (T["b8"], "Dm"), (T["coin8"], "Bb"),
        (T["b9"], "F"), (T["b10"], "Gm"), (T["broke10"], "A"), (T["b11"], "Bb"), (T["nobody11"], "F"), (T["b12"], "Dm9"), (T["trade12"], "Bb7"),
        (T["b13"], "Dm9"), (T["maybe2"], "Bb7"), (T["end"] + 0.4, "Dm9"), (DUR, "Dm9")]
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
    d = t1 - t0; lvl = 0.8 if t0 >= T["b13"] - 0.1 else 0.6 if T["rehook"] <= t0 < T["b8"] else 1.0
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
arp(0.0, T["turn"] - 0.1, BEAT / 2, [0, 2, 4, 2, 3, 5, 4, 2], 4, 0.3, kalimba)                    # the food court: light and quick
arp(T["turn"] + 0.3, T["why"] - 0.1, BEAT, [0, 2, 1, 3], 3, 0.34)                                 # the turn: slower, lower
arp(T["why"] + 0.4, T["b5"] - 0.2, BEAT / 2, [0, 2, 3, 2, 4, 3, 2, 1], 3, 0.36)                   # the rounds
drums(T["four4"] - 0.2, T["b5"] - 0.3, 0.2)
arp(T["b5"] + 0.1, T["rehook"] - 0.15, BEAT / 2, [0, 2, 4, 2, 3, 5, 4, 2], 3, 0.32)              # fair flips, your tower, the account all in (then the breath)
drums(T["b6"] + 0.05, T["rehook"] - 0.3, 0.2)
arp(T["b8"] + 0.2, T["b10"] - 0.1, BEAT / 2, [0, 1, 2, 3, 4, 5, 4, 3], 3, 0.34)                 # the coin test: climbing
drums(T["heads9"] - 0.2, T["b10"] - 0.2, 0.22)
arp(T["b10"] + 0.3, T["b11"] - 0.1, BEAT, [3, 2, 1, 0], 3, 0.28)                                  # 17 go broke: falling, slower
arp(T["tenth11"], T["b12"] - 0.2, BEAT / 2, [0, 2, 4, 5, 4, 2, 3, 5], 3, 0.32)                   # a tenth a flip: they come back
arp(T["b12"] + 0.2, T["b13"] - 0.3, BEAT, [0, 2, 1, 3], 3, 0.28)                                  # over lunch: your wallet, your phone
MEL = ["A4", None, "F4", "D4", None, "F4", "E4", None, "D4", None, None, "A3"]                       # the last lines: a few slow notes, then quiet
for k, n in enumerate(MEL):
    if n: mus(kalimba(hz(n) * 2, 2.2), T["b13"] + 0.3 + k * BEAT, 0.15, 0.22)
t = np.arange(N) / SR; fo = np.minimum(1, (DUR - t) / 1.6) ** 1.2
for ch in MUS: ch *= fo

# ───────── sound effects
cues = []
def cue(name, t): cues.append((round(t, 2), name))
def aww(dur=1.2):                            # a table groans
    n = int(dur * SR); tt = np.arange(n) / SR; out = []
    for ch in range(2):
        x = signal.sosfilt(signal.butter(2, [220, 900], btype="band", fs=SR, output="sos"), rng.standard_normal(n)); f = np.sin(np.pi * tt / dur) ** 1.5
        out.append(x * f * (0.8 + 0.2 * np.sin(2 * np.pi * 3 * tt)))
    return out[0], out[1]
def flip(dur=0.6):                           # a coin spinning up: a fast flutter of ticks
    n = int(dur * SR); tt = np.arange(n) / SR; x = signal.sosfilt(signal.butter(2, [2500, 7000], btype="band", fs=SR, output="sos"), rng.standard_normal(n))
    am = 0.5 + 0.5 * np.sign(np.sin(2 * np.pi * (28 - 12 * tt / dur) * tt)); e = np.sin(np.pi * tt / dur) ** 0.8
    return x * am * e * 0.35
sfx(thud(85, 42, 0.42), 0.0, 0, db(-24)); sfx(ding([587.3, 880, 1174.7], 1.3), 0.0, 0, db(-27)); cue("first frame", 0.0)
sfx(murmur(DUR), 0.0, 0, db(-33)); sfx(noise_bed(DUR, 140, 700, 0.09, 0.6, 1.5), 0.0, 0, db(-40)); cue("food-court murmur", 0.0)
for k in range(26): sfx(tick(rng.uniform(3000, 5200), 0.018, 0.4), 0.4 + k * DUR / 26 + rng.uniform(0, 0.8), rng.uniform(-0.7, 0.7), db(-40))   # cutlery far off
# the toss your friend loses: a flutter in the air on frame 0, a clink as it lands, your cheer
sfx(flip(0.75), 0.0, 0.1, db(-30)); sfx(coin(), CU["land0"], 0.1, db(-25)); sfx(blip(784, 0.12, 0.12), CU["land0"] + 0.06, 0.1, db(-27)); cue("the toss lands", CU["land0"])
# beat 2: the whole food court tosses at once; your friend pushes in a matching pile
sfx(whoosh(0.5, 500, 2800), T["beat2"] - 0.15, 0, db(-27)); cue("beat 2: everyone tosses", T["beat2"])
for k, tl in enumerate(CU["b2tosses"]): sfx(flip(0.6), tl - 0.75, 0.6 * np.sin(k * 1.7), db(-33)); sfx(coin(), tl, 0.6 * np.sin(k * 1.7), db(-31))
for k in range(2): sfx(coin(), T["beat2"] + 0.38 + k * 0.07, -0.1, db(-28))
sfx(blip(587.3, 0.14, 0.15), T["beat2"] + 0.5, 0, db(-27))
# the turn: a low hit, the menu board flips into a trading screen
sfx(thud(64, 32, 0.6), T["every2"] - 0.1, 0, db(-19)); sfx(whoosh(0.8, 200, 2200), T["every2"] - 0.15, 0, db(-23)); cue("the turn: the board flips", T["every2"])
for k in range(16): sfx(tick(1700 + (k % 3) * 220, 0.016, 0.45), T["trade2"] + 0.1 + k * 0.05, -0.3 + k * 0.04, db(-31))
sfx(ding([392, 587.3], 1.0), T["why"] + 0.25, 0, db(-26)); sfx(whoosh(0.9, 300, 2600), T["why"] + 0.3, 0, db(-26)); cue("here's how", T["why"])
# the rounds: a flutter while sixteen coins are in the air; the winners' piles clink, the losers' fly off with a low blip
for r, tr_ in enumerate(CU["rounds"]):
    sfx(flip(0.62), tr_ - 0.62, 0, db(-28 if r < 3 else -26))
    won, lost = CU["alive"][r + 1], CU["alive"][r] - CU["alive"][r + 1]
    for k in range(min(won, 6)): sfx(coin(), tr_ + 0.08 + k * 0.05, rng.uniform(-0.5, 0.5), db(-30))
    sfx(puff(0.4), tr_ + 0.05, -0.2, db(-30 if r < 3 else -25)); sfx(blip(330 - 40 * r, 0.22, -0.2), tr_ + 0.15, 0, db(-29 if r < 3 else -25))
    cue(f"round {r + 1}: {CU['alive'][r]} -> {won}", tr_)
sfx(ding([587.3, 880, 1174.7], 1.1), T["sixteen4"] + 0.05, 0.2, db(-25)); cue("1 in 16", T["sixteen4"])
sfx(kalimba(hz("A5"), 1.2), T["b5"] + 0.15, 0, db(-27)); sfx(kalimba(hz("A5"), 1.0), T["fair5"], 0, db(-28)); cue("50:50 coin", T["b5"])
sfx(thud(70, 36, 0.5), T["all5"] + 0.03, 0, db(-19)); sfx(aww(1.2), T["all5"] + 0.12, 0, db(-31)); cue("your tower goes", T["all5"])
for k in range(5): sfx(coin(), T["all5"] + 0.2 + k * 0.06, 0.4, db(-33))
# the account, all in: two wins up, then the loss; SAME GAME
sfx(whoosh(0.7, 2400, 400), T["b6"] - 0.3, 0, db(-26))
for k, tt_ in enumerate(CU["trades"]):
    if k < 2: sfx(blip(659.3 * 2 ** (k * 4 / 12), 0.12, 0.12), tt_ + 0.03, 0.2, db(-25)); sfx(coin(), tt_ + 0.08, 0.2, db(-31))
    else: sfx(thud(62, 30, 0.6), tt_ + 0.02, 0, db(-20)); sfx(blip(196, 0.35, -0.3), tt_ + 0.1, 0, db(-26))
cue("all in, three trades", CU["trades"][0])
sfx(ding([392, 523.3], 1.0), T["game6"] + 0.05, 0, db(-25)); cue("same game", T["game6"])
# the rehook: the music stops, a low hit, the gold coin glints
sfx(thud(64, 32, 0.6), T["rehook"] + 0.05, 0, db(-20)); sfx(whoosh(0.6, 300, 2400), T["rehook"] + 0.15, 0, db(-26)); cue("rehook", T["rehook"])
sfx(kalimba(hz("A6"), 1.4), T["edge7"] - 0.05, 0.2, db(-24)); sfx(kalimba(hz("E7"), 1.0), T["edge7"] + 0.12, 0.25, db(-28)); cue("60% coin", T["edge7"])
sfx(blip(150, 0.4, -0.2), T["save7"] + 0.1, 0, db(-27))
# the coin test: the players sit down, a coin over every head, flips; 17 go grey; a tenth a flip brings them back
sfx(whoosh(0.9, 300, 2600), T["b8"] - 0.1, 0, db(-26))
for k, tp in enumerate(CU["pops"]): sfx(blip(392 * 2 ** ((k % 8) * 2 / 12), 0.09, 0.15), tp + 0.05, -0.5 + (k % 8) * 0.14, db(-31))
cue("61 players sit down", CU["pops"][0])
sfx(ding([784, 1174.7, 1568], 1.2), T["coin8"] - 0.05, 0, db(-26)); cue("a coin for everyone", T["coin8"])
for k in range(8): sfx(flip(0.5), T["heads9"] - 0.2 + k * 0.32, rng.uniform(-0.6, 0.6), db(-32))
sfx(blip(880, 0.12, 0.1), T["six9"] + 0.02, 0.2, db(-26)); cue("heads 6 in 10", T["six9"])
for k, tg_ in enumerate(CU["greys"]): sfx(blip(262 * 2 ** (-(k % 6) / 12), 0.12, -0.2), tg_ + 0.02, -0.5 + (k % 9) * 0.12, db(-31))
sfx(thud(66, 33, 0.55), T["broke10"] + 0.05, 0, db(-21)); cue("17 go broke", CU["greys"][0])
sfx(whoosh(0.7, 400, 2800), T["b11"] - 0.15, 0, db(-26))
for k in range(8): sfx(blip(392 * 2 ** (k * 2 / 12), 0.1, 0.15), T["nobody11"] - 0.1 + k * 0.05, -0.4 + k * 0.1, db(-28))
sfx(ding([587.3, 880, 1174.7, 1568], 1.4), T["nobody11"] + 0.4, 0, db(-24)); cue("they come back", T["nobody11"])
# over lunch: the wallet goes down and straight back; the phone
sfx(thud(120, 70, 0.18), T["lunch12"] + 0.75, 0.1, db(-28)); sfx(whoosh(0.4, 600, 2600), T["wallet12"] + 0.25, 0.1, db(-30)); cue("your wallet: never", T["wallet12"])
sfx(blip(988, 0.08, 0.05), T["trade12"] + 0.2, 0.15, db(-27)); sfx(blip(1318.5, 0.08, 0.05), T["trade12"] + 0.31, 0.15, db(-28)); cue("your phone", T["trade12"])
sfx(blip(220, 0.3, -0.15), T["account12"] + 0.05, 0, db(-27))
sfx(noise_bed(DUR - T["b13"], 150, 700, 0.1, 0.6, 1.5), T["b13"], 0, db(-38)); cue("golden light", T["b13"])
# your friend tosses again
sfx(flip(0.9), CU["toss2"][0], 0.15, db(-33)); sfx(coin(), CU["toss2"][1], 0.15, db(-30))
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
