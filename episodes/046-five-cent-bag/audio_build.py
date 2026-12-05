# Soundtrack for "The Five-Cent Bag" (episode 46, turn format): soft music + gentle shop sounds, all synthesized.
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

# ───────── music: F major / D minor, 84 BPM. Light and quick at the till, a low hit on the turn, a held breath on the rehook,
# a few slow notes under the last line.
BEAT = 60 / 84
CH = {"Dm": ["D", "F", "A"], "Dm9": ["D", "F", "A", "E"], "Bb": ["Bb", "D", "F"], "Bb7": ["Bb", "D", "F", "A"], "F": ["F", "A", "C"], "C": ["C", "E", "G"], "Gm": ["G", "Bb", "D"], "A": ["A", "C#", "E"], "As": ["A", "D", "E"]}
ROOT = {"Dm": "D2", "Dm9": "D2", "Bb": "Bb1", "Bb7": "Bb1", "F": "F2", "C": "C2", "Gm": "G1", "A": "A1", "As": "A1"}
PROG = [(0, "F"), (T["dodge"], "C"), (T["turn"], "Dm"), (T["trade"], "Gm"), (T["why"], "Bb"), (T["b4"], "F"), (T["fell"], "C"), (T["b5"], "Dm"),
        (T["nothing"], "Bb"), (T["b6"], "Gm"), (T["loss6"], "A"), (T["b7"], "Dm"), (T["b8"], "Bb"), (T["losers"], "C"), (T["rehook"], "As"), (T["isnt"], "Dm"),
        (T["b11"], "Bb"), (T["sold"], "F"), (T["kept"], "Gm"), (T["pct"], "C"), (T["b12"], "F"), (T["five12"], "C"), (T["b13"], "Dm"), (T["red"], "Gm"),
        (T["b14"], "Dm9"), (T["maybe2"], "Bb7"), (T["end"] + 0.4, "F"), (DUR, "F")]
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
    d = t1 - t0; lvl = 0.8 if t0 >= T["b14"] - 0.1 else 0.5 if T["rehook"] <= t0 < T["isnt"] else 1.0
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
arp(0.0, T["turn"] - 0.1, BEAT / 2, [0, 2, 4, 2, 3, 5, 4, 2], 4, 0.3, kalimba)                    # the till: light and quick
arp(T["trade"] + 0.3, T["why"] - 0.1, BEAT, [0, 2, 1, 3], 3, 0.34)                                # the turn: slower, lower
arp(T["why"] + 0.5, T["b6"] - 0.2, BEAT / 2, [0, 2, 3, 2, 4, 3, 2, 1], 3, 0.36)                   # the county, the stores
drums(T["b4"], T["b6"] - 0.2, 0.2)
arp(T["b6"] + 0.1, T["b7"] - 0.1, BEAT, [0, 2, 1, 3], 3, 0.3)                                     # the balance
arp(T["b7"] + 0.1, T["rehook"] - 0.15, BEAT / 2, [0, 1, 2, 3, 4, 5, 4, 3], 3, 0.38)              # selling, keeping
drums(T["b8"], T["rehook"] - 0.2, 0.24)
arp(T["isnt"] + 0.4, T["b12"] - 0.2, BEAT / 2, [0, 2, 4, 2, 3, 5, 4, 2], 3, 0.34)                 # the study
drums(T["b11"] + 0.3, T["b12"] - 0.3, 0.2)
arp(T["b12"] + 0.2, T["b14"] - 0.4, BEAT, [5, 3, 4, 2], 4, 0.22, kalimba)                         # back at the till, a whole year
MEL = ["C5", None, "A4", "F4", None, "A4", "G4", None, "F4", None, None, "C4"]                       # the last line: a few slow notes, then quiet
for k, n in enumerate(MEL):
    if n: mus(kalimba(hz(n) * 2, 2.2), T["b14"] + 0.3 + k * BEAT, 0.15, 0.22)
t = np.arange(N) / SR; fo = np.minimum(1, (DUR - t) / 1.6) ** 1.2
for ch in MUS: ch *= fo

# ───────── sound effects
cues = []
def cue(name, t): cues.append((round(t, 2), name))
def rustle(dur=0.6):                                                                                # a plastic bag being shaken: crackly bursts of bright noise
    n = int(dur * SR); x = signal.sosfilt(signal.butter(2, [2500, 9000], btype="band", fs=SR, output="sos"), rng.standard_normal(n))
    cr = np.zeros(n); k = 0
    while k < n: L = int(rng.uniform(0.004, 0.02) * SR); cr[k:k + L] += rng.uniform(0.3, 1.0); k += int(rng.uniform(0.005, 0.03) * SR)
    t = np.arange(n) / SR; return x * cr[:n] * np.minimum(1, t / 0.03) * np.minimum(1, (dur - t) / 0.08) * 0.9
def scan(f=1850): return blip(f, 0.075, 0.0, 0.05)                                                  # a till scanner beep
def roll(dur=1.2):                                                                                  # an apple rolling on tiles
    n = int(dur * SR); t = np.arange(n) / SR; x = signal.sosfilt(signal.butter(2, [120, 900], btype="band", fs=SR, output="sos"), rng.standard_normal(n))
    return x * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 7 * t))) * np.exp(-t / (dur / 2.2)) * 0.8
sfx(thud(85, 42, 0.42), 0.0, 0, db(-24)); sfx(ding([698.5, 880, 1046.5], 1.3), 0.0, 0, db(-26)); cue("first frame", 0.0)
sfx(murmur(DUR), 0.0, 0, db(-38)); sfx(noise_bed(DUR, 60, 170, 0.05, 0.3, 1.0), 0.0, 0, db(-39)); cue("shop murmur, belt hum", 0.0)
for ts, l in CU["serves"]:                                                                          # the other tills scan and ring up
    for k in range(3): sfx(scan(1850 if l < 0 else 2050), ts - 1.2 + k * 0.38, 0.55 * l, db(-34))
    sfx(coin(), ts, 0.55 * l, db(-33))
cue("the other tills beep", CU["serves"][0][0])
for k in range(10): sfx(tek(1300 + 150 * (k % 3)), 0.15 + k * 0.27, 0.1, db(-33))                 # your pile wobbling
sfx(whoosh(0.4, 900, 2600), T["beat2"] - 0.05, 0.2, db(-29)); cue("the apple rolls off", T["beat2"])
sfx(thud(220, 120, 0.16), T["beat2"] + 0.82, 0, db(-21)); sfx(thud(240, 140, 0.12), T["beat2"] + 1.15, 0, db(-26)); sfx(roll(1.4), T["beat2"] + 1.2, -0.2, db(-30)); cue("bonk, bonk, roll", T["beat2"] + 0.82)
sfx(rustle(1.3), T["dodge"] + 0.1, -0.3, db(-27)); cue("the cashier shakes a bag", T["dodge"] + 0.1)
sfx(ding([1046.5, 1318.5], 0.6), T["five0"] + 0.05, 0, db(-29))
sfx(whoosh(0.35, 700, 2000), T["bagq"] + 0.02, 0.3, db(-30)); sfx(blip(392, 0.1, -0.2), T["bagq"] + 0.12, 0.2, db(-29)); sfx(blip(330, 0.12, -0.2), T["bagq"] + 0.26, 0.2, db(-29)); cue("no thanks", T["bagq"])
# the turn: a low hit, your shopping turns green and red
sfx(thud(64, 32, 0.6), T["trade"] + 0.05, 0, db(-18)); sfx(whoosh(0.6, 300, 2800), T["trade"] - 0.15, 0, db(-23)); cue("the turn", T["trade"])
for k in range(3): sfx(blip(660 * 2 ** (k * 4 / 12), 0.1, 0.12), T["trade"] + 0.05 + k * 0.06, 0.25, db(-26))
for k in range(3): sfx(blip(330 * 2 ** (-k * 3 / 12), 0.12, -0.15), T["trade"] + 0.25 + k * 0.06, -0.25, db(-25))
sfx(whoosh(0.7, 500, 3000), T["why"] + 0.1, 0, db(-25)); cue("up over the lanes", T["why"] + 0.2)
# one county charges five cents: the signs glow, the bar falls, half the plastic bags become totes
sfx(bell(1318.5), T["charged"] + 0.05, -0.2, db(-25)); cue("the charge", T["charged"])
for k in range(10): sfx(tick(2400, 0.014, 0.35), T["fell"] + k * (T["half"] + 0.25 - T["fell"]) / 10, 0.2, db(-29))
for ts in CU["swaps"]: sfx(blip(784, 0.09, 0.2), ts, rng.uniform(-0.5, 0.5), db(-27))
sfx(ding([698.5, 1046.5], 1.0), T["half"] + 0.05, 0, db(-23)); cue("about half", T["half"])
# the reward: five cents back, and almost nothing changes
sfx(whoosh(0.6, 500, 2600), T["reward"] - 0.25, 0.3, db(-26)); sfx(coin(), T["reward"] + 0.05, 0.3, db(-24)); sfx(coin(), T["reward"] + 0.13, 0.35, db(-27)); cue("the reward", T["reward"])
sfx(blip(392, 0.26, -0.18), T["nothing"] + 0.05, 0, db(-24)); sfx(blip(330, 0.34, -0.2), T["nothing"] + 0.3, 0, db(-25)); cue("almost nothing", T["nothing"])
# the balance: same five cents, the loss goes down
sfx(whoosh(0.5, 600, 2600), T["b6"] - 0.2, 0, db(-26)); sfx(coin(), T["b6"] + 0.35, 0.3, db(-22)); sfx(coin(), T["charge6"] + 0.25, -0.3, db(-21))
sfx(creak(0.7), T["loss6"] - 0.3, -0.2, db(-27)); sfx(thud(90, 40, 0.5), T["loss6"] + 0.2, -0.2, db(-20)); cue("the loss side goes down", T["loss6"])
# selling would make the loss real
sfx(whoosh(0.6, 500, 2800), T["b7"] + 0.1, 0, db(-26)); sfx(thud(70, 36, 0.45), T["sell7"] + 0.02, 0, db(-21)); cue("the loss is real", T["sell7"])
# the winners fly to the belt and are sold; the losers are hugged
for tf in CU["fly"]: sfx(whoosh(0.4, 900, 3000), tf, 0.2, db(-27)); sfx(thud(180, 110, 0.12), tf + 0.48, 0.1, db(-25))
for ts in CU["sold"]: sfx(scan(2100), ts - 0.12, 0.2, db(-27)); sfx(ding([1046.5, 1568], 0.5), ts, 0.2, db(-26))
cue("winners sold", CU["fly"][0]); sfx(thud(120, 70, 0.3), T["losers"] + 0.05, 0, db(-23)); cue("losers kept", T["losers"])
# the rehook: the music stops, a low hit; "it isn't"
sfx(thud(64, 32, 0.6), T["rehook"] + 0.05, 0, db(-21)); sfx(whoosh(0.6, 300, 2400), T["rehook"] + 0.15, 0, db(-26)); cue("rehook", T["rehook"])
sfx(thud(90, 40, 0.5), T["isnt"] + 0.02, 0, db(-19)); cue("it isn't", T["isnt"])
# the study: the chart draws itself, the gap lands
sfx(whoosh(0.7, 400, 2600), T["study"] - 0.1, 0, db(-25)); cue("the study", T["study"])
for k in range(16): sfx(tick(2600 if k % 2 else 2300, 0.012, 0.35), T["win11"] + k * (T["pct"] - 0.1 - T["win11"]) / 16, 0.3 * np.sin(k), db(-30))
sfx(ding([698.5, 880, 1046.5], 1.3), T["pct"] + 0.05, 0, db(-21)); cue("3.4 points", T["pct"])
# back at the till: the bag again, no thanks again
sfx(whoosh(0.6, 2600, 500), T["b12"] + 0.1, 0, db(-26)); sfx(rustle(1.2), T["b12"] + 0.45, -0.3, db(-28))
for k in range(8): sfx(tek(1300 + 150 * (k % 3)), T["juggle12"] + 0.1 + k * 0.27, 0.1, db(-33))
sfx(blip(392, 0.1, -0.2), T["five12"] + 0.12, 0.2, db(-29)); sfx(blip(330, 0.12, -0.2), T["five12"] + 0.26, 0.2, db(-29)); cue("no thanks, again", T["five12"])
# a whole year: the months tick over, the shop empties
for k, tm in enumerate(CU["months"]): sfx(tick(1900 + 60 * k, 0.02, 0.3), tm, 0.25, db(-26))
for tl in CU["leaves"]:
    for k in range(4): sfx(thud(150, 90, 0.1), tl + k * 0.26, -0.3, db(-31))
sfx(thud(70, 36, 0.5), T["red"] + 0.05, 0, db(-22)); cue("one red number", T["red"])
# the last card: a clear bell, a softer one for the second line, a small one for the check
sfx(ding([698.5, 1046.5, 1396.9], 1.6), T["maybe1"], 0, db(-23)); sfx(ding([587.3, 880], 1.4), T["maybe2"], 0, db(-25)); sfx(ding([880, 1318.5], 1.2), T["use"], 0, db(-27)); cue("last card", T["maybe1"])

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
