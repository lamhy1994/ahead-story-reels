# Soundtrack for "Picked for Luck" (episode 115, turn format): a light lounge bed on the chapel street, a low hit at the turn, a breath at the rehook, a few slow notes under the last line. All synthesized.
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

# ───────── music: F major / D minor, 96 BPM. Bright and quick on the chapel street, lower when the trade comes in, almost nothing at the end.
BEAT = 60 / 96
CH = {"F": ["F", "A", "C"], "Fmaj7": ["F", "A", "C", "E"], "Dm": ["D", "F", "A"], "Dm9": ["D", "F", "A", "E"], "Bb": ["Bb", "D", "F"], "Bb7": ["Bb", "D", "F", "A"], "C": ["C", "E", "G"], "Gm": ["G", "Bb", "D"], "A": ["A", "C#", "E"], "As": ["A", "D", "E"], "Am": ["A", "C", "E"]}
ROOT = {"F": "F2", "Fmaj7": "F2", "Dm": "D2", "Dm9": "D2", "Bb": "Bb1", "Bb7": "Bb1", "C": "C2", "Gm": "G1", "A": "A1", "As": "A1", "Am": "A1"}
PROG = [(0, "Fmaj7"), (T["beat2"] + 0.4, "Bb7"), (T["s1"], "C"), (T["turn"], "Dm"), (T["trade"], "As"), (T["why"] + 0.3, "F"), (T["three"], "C"), (T["jackpot"], "F"),
        (T["b5"], "Bb"), (T["ended"], "Gm"), (T["b6"], "Dm"), (T["eight"], "Bb"), (T["four"], "A"),
        (T["rehook"], "Dm"), (T["money"], "Gm"), (T["b8"], "Dm"), (T["wrong"], "As"), (T["b9"], "Bb"), (T["thousand"], "A"),
        (T["b10"], "F"), (T["then"], "C"), (T["b11"], "Dm9"), (T["maybe2"], "Bb7"), (T["end"] + 0.4, "Fmaj7"), (DUR, "Fmaj7")]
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
    d = t1 - t0; lvl = 0.8 if t0 >= T["b11"] - 0.1 else 1.1 if T["rehook"] + 1.2 <= t0 < T["b9"] else 1.0
    fr = [hz(f"{n}{3 if n in ('D', 'E', 'F', 'C', 'C#') else 2}") * (2 if n in ("G", "A", "Bb") else 1) for n in CH[c]]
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
        if b in (2, 3, 6): mus(tek(2100 if b != 3 else 2500), t, 0.25 if b == 3 else -0.2, gain * (0.34 if b == 3 else 0.42))
        k += 1; t += BEAT / 2
arp(0.0, T["turn"] - 0.1, BEAT / 2, [0, 2, 4, 2, 3, 5, 4, 2], 4, 0.3, kalimba, 0.04)              # the chapel street: light and quick, a little swing
drums(0.0, T["turn"] - 0.2, 0.18)
arp(T["same"] + 0.3, T["why"] - 0.1, BEAT, [0, 2, 1, 3], 3, 0.34)                                 # the turn: slower, lower
arp(T["why"] + 0.4, T["b6"] - 0.2, BEAT / 2, [0, 2, 3, 2, 4, 3, 2, 1], 3, 0.36)                   # the reason: the jackpot, the hearts
drums(T["why"] + 0.4, T["b5"] - 0.2, 0.2)
arp(T["b6"] + 0.2, T["rehook"] - 0.15, BEAT / 2, [0, 1, 2, 3, 4, 5, 4, 3], 3, 0.38)                # the orders (the music holds its breath on the rehook)
arp(T["money"] + 0.1, T["b9"] - 0.2, BEAT / 2, [0, 2, 4, 2, 3, 5, 4, 2], 3, 0.36)                 # the coins
drums(T["money"] + 0.1, T["b9"] - 0.3, 0.26)
arp(T["b9"] + 0.3, T["b10"] - 0.3, BEAT, [0, 2, 1, 3], 3, 0.3)                                     # the number: steady
arp(T["b10"] + 0.2, T["b11"] - 0.5, BEAT, [5, 3, 4, 2], 4, 0.2, kalimba)                           # the couple and your price
MEL = ["A4", None, "F4", "C4", None, "F4", "E4", None, "D4", None, None, "A3"]                       # the last line: a few slow notes, then quiet
for k, n in enumerate(MEL):
    if n: mus(kalimba(hz(n) * 2, 2.2), T["b11"] + 0.3 + k * BEAT, 0.15, 0.22)
t = np.arange(N) / SR; fo = np.minimum(1, (DUR - t) / 1.6) ** 1.2
for ch in MUS: ch *= fo

# ───────── sound effects
cues = []
def cue(name, t): cues.append((round(t, 2), name))
def cheer(dur=1.6):                          # a small crowd cheering: band noise with a quick swell and wobble
    n = int(dur * SR); t = np.arange(n) / SR; out = []
    for ch in range(2):
        x = signal.sosfilt(signal.butter(2, [500, 3200], btype="band", fs=SR, output="sos"), rng.standard_normal(n))
        am = signal.sosfilt(signal.butter(2, 9, btype="low", fs=SR, output="sos"), np.abs(rng.standard_normal(n))); am = am / (am.max() + 1e-9)
        e = np.minimum(1, t / 0.12) * np.exp(-np.maximum(0, t - 0.3) / (dur / 2.2)); out.append(x * (0.4 + 0.6 * am) * e)
    return out[0], out[1]
def crack():                                 # a small dry crack (a heart breaking)
    n = int(0.09 * SR); x = signal.sosfilt(signal.butter(2, [900, 4800], btype="band", fs=SR, output="sos"), rng.standard_normal(n)); return x * env_exp(n, 0.018, 0.0006)
def stamp(): return thud(150, 70, 0.22) * 0.9 + np.pad(tick(1200, 0.05, 0.9), (0, int(0.22 * SR) - int(0.05 * SR)))
sfx(thud(85, 42, 0.42), 0.0, 0, db(-24)); sfx(ding([698.5, 880, 1046.5], 1.3), 0.0, 0, db(-26)); cue("first frame", 0.0)
sfx(murmur(T["why"] + 0.6), 0.0, 0, db(-34)); sfx(murmur(T["rehook"] - T["b5"]), T["b5"], 0, db(-37)); sfx(murmur(T["b11"] - T["b8"]), T["b8"] + 0.3, 0, db(-38)); cue("street murmur", 0.0)
# newlyweds: a cheer and a bell when each couple comes out; confetti pops on every burst
for tw in CU["weds"]:
    if 0 <= tw + 0.5 < DUR - 1: sfx(cheer(1.8), tw + 0.45, rng.uniform(-0.3, 0.3), db(-27 if tw < T["rehook"] else -30)); sfx(bell(1318.5), tw + 0.5, -0.1, db(-31)); sfx(bell(1760), tw + 0.62, 0.1, db(-33))
cue("couples come out (cheers, bells)", CU["weds"][1])
for tb, nb in CU["bursts"]:
    if tb >= -0.4:
        for k in range(5): sfx(puff(0.14), max(0, tb) + k * 0.035, rng.uniform(-0.5, 0.5), db(-30))
        for k in range(min(10, nb // 4)): sfx(tick(3400 + rng.uniform(-600, 600), 0.012, 0.5), max(0, tb) + 0.05 + k * 0.03, rng.uniform(-0.6, 0.6), db(-34))
cue("confetti", CU["bursts"][0][0])
# the queue moves up: soft footsteps
for ta in CU["adv"]:
    if inq := (ta < T["turn"] or T["b10"] < ta < T["b11"]):
        for k in range(3): sfx(tek(900), ta + k * 0.18, 0.3, db(-36))
# beat2: the limo door, the second line spills out, a cheer
sfx(thud(110, 55, 0.3), T["beat2"] - 0.2, 0.3, db(-22)); sfx(cheer(2.2), T["beat2"], 0.2, db(-24)); cue("beat2: the second line floods in", T["beat2"])
for k, tq in enumerate(CU["line2"]): sfx(tek(1200 + 60 * k), tq + 0.3, 0.4, db(-33))
# the slot reels: ticks while they spin, a clunk at each stop; the 7-7-7s ring, the 8-8-8 is a softer ding
for (s0, r1, r2, r3, res) in CU["spins"]:
    t = max(0.0, s0)
    while t < r3 - 0.02: sfx(tick(2600, 0.012, 0.4), t, -0.4, db(-33)); t += 0.075
    for k, tr in enumerate((r1, r2, r3)):
        if tr >= 0: sfx(thud(160 - k * 10, 80, 0.14), tr, -0.4 + 0.2 * k, db(-25)); sfx(blip(784 if res == '777' else 659.3, 0.1), tr + 0.01, -0.4 + 0.2 * k, db(-29))
    if res == '777' and r3 >= 0:
        for k in range(6): sfx(coin(), r3 + 0.05 + k * 0.07, rng.uniform(-0.6, 0.6), db(-26))
        sfx(ding([1046.5, 1318.5, 1568], 1.2), r3 + 0.05, 0, db(-25))
cue("slot lands 7-7-7", CU["spins"][0][3]); cue("jackpot", CU["spins"][2][3])
# the turn: a low hit, the sign wipes to your order
sfx(thud(64, 32, 0.6), T["same"] + 0.05, 0, db(-18)); sfx(whoosh(0.7, 300, 2800), T["same"] - 0.1, 0, db(-23)); cue("the turn", T["same"])
for tsg in CU["sign"]: sfx(whoosh(0.4, 1800, 6000), tsg, -0.3, db(-29)); sfx(blip(880, 0.09), tsg + 0.3, -0.3, db(-29)); sfx(blip(1174.7, 0.09), tsg + 0.4, -0.3, db(-30))
sfx(whoosh(0.6, 400, 3200), T["why"] + 0.1, 0, db(-25)); cue("up over the street", T["why"] + 0.4)
sfx(whoosh(0.5, 500, 3000), T["luck"] + 0.1, -0.3, db(-26)); cue("to the slot sign", T["luck"] + 0.35)
# the hearts: a soft pop as the panel comes in, a crack for every heart that breaks, a bell on the counts
sfx(blip(523.3, 0.12), T["dutch"], 0, db(-26)); sfx(whoosh(0.4, 900, 3000), T["dutch"] - 0.1, 0, db(-29)); cue("hearts panel", T["dutch"])
for k, side in enumerate(CU["breaks"]):
    for tb in side: sfx(crack(), tb + (0.02 if k else 0), -0.35 if k == 0 else 0.35, db(-29))
sfx(ding([587.3, 880], 0.9), T["often"], 0, db(-26)); cue("the hearts break", CU["breaks"][0][0])
# the orders: two bars grow, a rising run for the 8, a shorter one for the 4
sfx(whoosh(0.5, 500, 2800), T["b6"] + 0.1, 0, db(-27)); sfx(blip(659.3, 0.12), T["taiwan"], 0, db(-27))
for k in range(7): sfx(blip(523.3 * 2 ** (k * 2 / 12), 0.07), T["eight"] + k * 0.06, -0.2, db(-27))
for k in range(4): sfx(blip(392 * 2 ** (k * 2 / 12), 0.07), T["four"] + k * 0.08, 0.2, db(-28))
cue("orders bars", T["eight"])
# the rehook: the music breathes, a low hit, the crane rises; coins clink up into the tower
sfx(thud(58, 30, 0.8), T["rehook"] + 0.05, 0, db(-18)); sfx(whoosh(1.6, 150, 2200), T["rehook"] + 0.1, 0, db(-22)); sfx(noise_bed(T["b8"] - T["rehook"], 120, 600, 0.2, 0.5, 0.8), T["rehook"] + 0.1, 0, db(-34)); cue("rehook", T["rehook"])
sfx(ding([392, 587.3], 1.2), T["firms"] + 0.5, 0.3, db(-27))
for k, tc in enumerate(CU["coins"]):
    if k % 2 == 0 and tc < DUR - 0.5: sfx(coin(), tc, rng.uniform(-0.5, 0.7), db(-29 if k < 60 else -27))
cue("coins into the tower", CU["coins"][0])
sfx(blip(330, 0.18, -0.2), T["money"] + 0.05, 0, db(-25))
# your order: paper, then the STALE stamp; the wrong days
sfx(whoosh(0.5, 3000, 500), T["b8"] + 0.1, 0, db(-26)); sfx(puff(0.3), T["b8"] + 0.5, 0.2, db(-26))
sfx(stamp(), T["unwatched"] + 0.25, 0.2, db(-19)); cue("STALE", T["unwatched"] + 0.25)
for k in range(3): sfx(blip(440 * 2 ** (-k * 3 / 12), 0.12, -0.1), T["wrong"] + k * 0.12, 0, db(-27))
# the number: a slam and a falling run
sfx(whoosh(0.5, 500, 2800), T["b9"] + 0.2, 0, db(-27)); sfx(thud(70, 34, 0.6), T["superst"], 0, db(-19)); sfx(ding([392, 587.3], 1.0), T["thousand"], 0, db(-24)); cue("the number", T["superst"])
for k in range(5): sfx(blip(523.3 * 2 ** (-k * 2 / 12), 0.09), T["thousand"] + 0.2 + k * 0.07, 0, db(-28))
# the hit: a bell for the couple's date, a softer one for your price
sfx(whoosh(0.5, 500, 2600), T["b10"] + 0.2, 0, db(-27)); sfx(ding([1046.5, 1568], 1.0), T["couple"], -0.2, db(-25)); sfx(ding([784, 1174.7], 1.0), T["then"] + 0.1, 0.2, db(-25)); cue("the two rows", T["couple"])
sfx(noise_bed(DUR - T["b11"], 150, 700, 0.1, 0.6, 1.5), T["b11"], 0, db(-36)); cue("night", T["b11"])
# the last card: a clear bell, a softer one for the second line, a small one for the check
sfx(ding([698.5, 880, 1046.5], 1.6), T["maybe1"], 0, db(-23)); sfx(ding([587.3, 880], 1.4), T["maybe2"], 0, db(-25)); sfx(ding([880, 1318.5], 1.2), T["use"], 0, db(-27)); cue("last card", T["maybe1"])
if T.get("point"): sfx(ding([880, 1318.5], 1.1), T["point"], 0, db(-26)); sfx(tick(2400, 0.03, 0.3), T["point"] + 0.02, 0, db(-30)); cue("pointer card", T["point"])   # the pointer card opens: one small bright note (SKILL.md §0)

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
