# Soundtrack for "The Lucky Nine" (episode 85, turn format): soft music + lottery-square and screen sounds, all synthesized.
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

# ───────── music: D minor, 84 BPM. Light and quick while the draw runs and the winners count up, slower and lower on the turn, a groove
# while the balls line up and the jackpot splits, plainer on the screen, the music holds its breath on the rehook, a pulse under the cascade,
# a few slow notes under the last line.
BEAT = 60 / 84
CH = {"Dm": ["D", "F", "A"], "Dm9": ["D", "F", "A", "E"], "Bb": ["Bb", "D", "F"], "Bb7": ["Bb", "D", "F", "A"], "F": ["F", "A", "C"], "C": ["C", "E", "G"], "Gm": ["G", "Bb", "D"], "A": ["A", "C#", "E"], "As": ["A", "D", "E"]}
ROOT = {"Dm": "D2", "Dm9": "D2", "Bb": "Bb1", "Bb7": "Bb1", "F": "F2", "C": "C2", "Gm": "G1", "A": "A1", "As": "A1"}
PROG = [(0, "Dm9"), (T["n433a"], "Bb7"), (T["turn"], "Gm"), (T["hit2"], "As"), (T["b4"], "Dm"), (T["nine4"], "Bb"), (T["b5"], "Gm"), (T["split"], "F"),
        (T["b6"], "Dm"), (T["round6"], "Bb"), (T["b7"], "Gm"), (T["crowd"], "A"), (T["rehook"], "As"), (T["b9"], "Dm"), (T["once"], "Bb"), (T["lower"], "Gm"), (T["b10"], "F"), (T["twice"], "C"),
        (T["b11"], "Dm9"), (T["your11"], "Bb7"), (T["b12"], "Dm9"), (T["maybe2"], "Bb7"), (T["end"] + 0.4, "Dm9"), (DUR, "Dm9")]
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
    d = t1 - t0; lvl = 0.8 if t0 >= T["b11"] - 0.1 else 0.62 if T["rehook"] <= t0 < T["b9"] else 1.0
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
arp(0.0, T["turn"] - 0.1, BEAT / 2, [0, 2, 4, 2, 3, 5, 4, 2], 4, 0.3, kalimba)                    # the draw, the winners: light and quick
arp(T["turn"] + 0.3, T["why"] - 0.1, BEAT, [0, 2, 1, 3], 3, 0.34)                                 # the turn: slower, lower
arp(T["b4"], T["b6"] - 0.1, BEAT / 2, [0, 2, 3, 2, 4, 3, 2, 1], 3, 0.32)                          # the balls in order, the jackpot splits
drums(T["b5"], T["b6"] - 0.2, 0.2)
arp(T["b6"] + 0.2, T["rehook"] - 0.15, BEAT / 2, [0, 2, 4, 2, 3, 5, 4, 2], 4, 0.24, kalimba)        # a round number, your stop, the crowd's
arp(T["b9"] + 0.1, T["b11"] - 0.3, BEAT / 2, [0, 2, 1, 3, 2, 4, 3, 1], 3, 0.34)                   # the cascade, real orders
drums(T["b9"] + 0.1, T["b11"] - 0.4, 0.22)
MEL = ["A4", None, "F4", "D4", None, "F4", "E4", None, "D4", None, None, "A3"]                       # the last lines: a few slow notes, then quiet
for k, n in enumerate(MEL):
    if n: mus(kalimba(hz(n) * 2, 2.2), T["b11"] + 0.3 + k * BEAT, 0.15, 0.22)
t = np.arange(N) / SR; fo = np.minimum(1, (DUR - t) / 1.6) ** 1.2
for ch in MUS: ch *= fo

# ───────── sound effects
cues = []
def cue(name, t): cues.append((round(t, 2), name))
def ooh(dur=1.4):                            # the square's "ooh" as the tickets go up
    n = int(dur * SR); tt = np.arange(n) / SR; out = []
    for ch in range(2):
        x = signal.sosfilt(signal.butter(2, [300, 1400], btype="band", fs=SR, output="sos"), rng.standard_normal(n)); f = np.sin(np.pi * tt / dur) ** 1.4
        out.append(x * f * (0.85 + 0.15 * np.sin(2 * np.pi * 2.5 * tt)))
    return out[0], out[1]
def cheer(dur=1.6):
    n = int(dur * SR); tt = np.arange(n) / SR; out = []
    for ch in range(2):
        x = signal.sosfilt(signal.butter(2, [400, 2200], btype="band", fs=SR, output="sos"), rng.standard_normal(n)); f = np.sin(np.pi * tt / dur) ** 1.2
        out.append(x * f)
    return out[0], out[1]
def rustle(dur=0.5):                         # paper: tickets held up
    n = int(dur * SR); tt = np.arange(n) / SR; x = signal.sosfilt(signal.butter(2, [2500, 9000], btype="band", fs=SR, output="sos"), rng.standard_normal(n))
    am = np.abs(signal.sosfilt(signal.butter(1, 40, btype="low", fs=SR, output="sos"), rng.standard_normal(n))); am /= am.max() + 1e-9
    return x * am * np.sin(np.pi * tt / dur) ** 0.7 * 0.8
def blower(dur):                             # the draw machine's air and the balls knocking inside the drum
    n = int(dur * SR); tt = np.arange(n) / SR
    air = signal.sosfilt(signal.butter(2, [200, 1800], btype="band", fs=SR, output="sos"), rng.standard_normal(n)) * 0.5
    knock = np.zeros(n); k = 0.0
    while k < dur - 0.05:
        i = int(k * SR); m = min(int(0.02 * SR), n - i); f = rng.uniform(1800, 3400); x = np.sin(2 * np.pi * f * np.arange(m) / SR) * np.exp(-np.arange(m) / SR / 0.004)
        knock[i:i + m] += x * rng.uniform(0.3, 1.0); k += rng.exponential(0.045)
    return air + knock * 0.6
def clack():                                 # a ball landing in the rack
    n = int(0.16 * SR); tt = np.arange(n) / SR; x = np.sin(2 * np.pi * 950 * tt) * np.exp(-tt / 0.02) + 0.5 * np.sin(2 * np.pi * 2300 * tt) * np.exp(-tt / 0.01)
    return x * 0.8
def zip_up(dur=0.8):                         # a ball sucked up the tube
    n = int(dur * SR); tt = np.arange(n) / SR; f = 500 + 1600 * (tt / dur) ** 1.5
    x = signal.sosfilt(signal.butter(2, [600, 5000], btype="band", fs=SR, output="sos"), rng.standard_normal(n)) * 0.6 + 0.25 * np.sin(2 * np.pi * np.cumsum(f) / SR)
    return x * np.sin(np.pi * tt / dur) ** 1.2
def flurry(dur):                             # paper settling everywhere: the sea of tickets
    n = int(dur * SR); tt = np.arange(n) / SR; out = []
    for ch in range(2):
        x = signal.sosfilt(signal.butter(2, [1800, 8000], btype="band", fs=SR, output="sos"), rng.standard_normal(n))
        am = np.abs(signal.sosfilt(signal.butter(1, 25, btype="low", fs=SR, output="sos"), rng.standard_normal(n))); am /= am.max() + 1e-9
        out.append(x * (0.4 + 0.6 * am) * np.minimum(1, tt / (dur * 0.3)) * np.minimum(1, (dur - tt) / (dur * 0.4)))
    return out[0], out[1]
def shimmer(dur=1.6, f0=1318.5):
    n = int(dur * SR); tt = np.arange(n) / SR; x = np.zeros(n)
    for k, m in enumerate((1, 1.5, 2, 3)): x += np.sin(2 * np.pi * f0 * m * tt + k) * (0.5 ** k)
    return x * np.sin(np.pi * tt / dur) ** 1.5 * (0.7 + 0.3 * np.sin(2 * np.pi * 6 * tt)) * 0.3
def rumble(dur=1.2):                         # blocks rising out of the paving
    n = int(dur * SR); tt = np.arange(n) / SR; x = signal.sosfilt(signal.butter(2, [40, 260], btype="band", fs=SR, output="sos"), rng.standard_normal(n))
    return x * np.sin(np.pi * tt / dur) ** 0.8 * 2.2
def popper():                                # a confetti popper
    n = int(0.25 * SR); tt = np.arange(n) / SR; x = signal.sosfilt(signal.butter(2, [800, 6000], btype="band", fs=SR, output="sos"), rng.standard_normal(n)); return x * np.exp(-tt / 0.03) * 1.4
def pop_snd(f=900):                          # a speech bubble or a little figure popping up
    return blip(f, 0.09, 0.35, 0.15)
def zap(dur=0.35):                           # a stop hit: a quick falling buzz
    n = int(dur * SR); tt = np.arange(n) / SR; f = 900 * (1 - 0.7 * tt / dur); x = signal.sawtooth(2 * np.pi * np.cumsum(f) / SR) * 0.5
    x = signal.sosfilt(signal.butter(2, [200, 3000], btype="band", fs=SR, output="sos"), x); return x * env_exp(n, dur / 2.5, 0.002)
def burst(dur=0.5):                          # the jackpot block bursting into coins
    n = int(dur * SR); tt = np.arange(n) / SR; x = signal.sosfilt(signal.butter(2, [500, 7000], btype="band", fs=SR, output="sos"), rng.standard_normal(n)); return x * np.exp(-tt / 0.07) * 1.6
def fall(dur=1.6, f0=880, f1=180):          # the price falling through the stops
    n = int(dur * SR); tt = np.arange(n) / SR; f = f0 * (f1 / f0) ** (tt / dur); x = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.3 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    return x * np.sin(np.pi * tt / dur) ** 0.7 * 0.5
sfx(thud(85, 42, 0.42), 0.0, 0, db(-25)); sfx(ding([587.3, 880, 1174.7], 1.3), 0.0, 0, db(-28)); cue("first frame", 0.0)
sfx(murmur(DUR), 0.0, 0, db(-33)); sfx(noise_bed(DUR, 120, 600, 0.09, 0.6, 1.5), 0.0, 0, db(-39)); cue("the square: murmur and air", 0.0)
bl = blower(DUR); tt0 = np.arange(len(bl)) / SR; bl_env = np.where(tt0 < T["turn"], 1.0, np.where(tt0 < T["b6"], 0.5, 0.25)); sfx(bl * bl_env, 0.0, -0.2, db(-35)); cue("the draw machine: air and tumbling balls", 0.0)
# beat 2: the sixth ball lands, the winners count up to 433, the square holds up its tickets, confetti
sfx(clack(), T["beat2"], -0.1, db(-19)); sfx(blip(1100, 0.12, 0.05), T["beat2"] + 0.03, 0, db(-29)); cue("the sixth ball lands", T["beat2"])
k = 0; tt = CU["win"][0]
while tt < CU["win"][1]: sfx(tick(2600 + (k % 5) * 130, 0.012, 0.5), tt, 0.3 * np.sin(k), db(-31)); k += 1; tt += max(0.03, 0.11 * (1 - (tt - CU["win"][0]) / (CU["win"][1] - CU["win"][0] + 0.2)))
sfx(ding([784, 1174.7, 1568], 1.4), CU["win"][1], 0.2, db(-23)); cue("433 winners", CU["win"][1])
sfx(ooh(1.5), T["beat2"] + 0.05, 0, db(-29)); sfx(cheer(2.6), T["beat2"] + 0.2, 0.1, db(-26)); sfx(popper(), T["beat2"] + 0.02, 0.4, db(-22)); sfx(popper(), T["beat2"] + 0.14, -0.3, db(-24)); cue("the square holds up its tickets, confetti", T["beat2"])
for k, tc in enumerate(CU["crowdUp"]):
    if k % 3 == 0: sfx(rustle(0.4), tc, -0.8 + 1.6 * (k / len(CU["crowdUp"])), db(-34))
for k, tb in enumerate(CU["bub"]): sfx(pop_snd(760 + 140 * k), max(0.0, tb) + 0.02, [-0.3, 0.2, 0.6][k], db(-27))
cue("speech bubbles: rigged!", 0.0)
sfx(whoosh(0.6, 2200, 400), T["wordOut"], 0, db(-27)); cue("the word lifts away", T["wordOut"])
# the turn: a low hit, the screen becomes your stop-loss; the stop is hit
sfx(thud(64, 32, 0.6), T["turn"] + 0.05, 0, db(-18)); sfx(whoosh(0.7, 300, 2800), T["turn"] - 0.1, 0, db(-23)); cue("the turn", T["turn"])
for k in range(8): sfx(tick(1500 + 120 * k, 0.018, 0.45), T["turn"] + 0.5 + k * 0.17, -0.3 + k * 0.08, db(-33))
sfx(zap(0.4), T["hit2"] - 0.02, 0.2, db(-20)); sfx(thud(90, 40, 0.35), T["hit2"] + 0.03, 0, db(-21)); cue("stop hit", T["hit2"])
# here's why: the balls hop into order; nine times one ... nine times six; a lucky nine
sfx(whoosh(0.9, 400, 3000), T["why"] - 0.1, 0, db(-25)); cue("here's why: to the rack", T["why"])
for k in range(6): sfx(blip(520 + 60 * k, 0.1, 0.4), T["why"] + 0.12 + k * 0.05 + 0.3, -0.25 + 0.1 * k, db(-31))
for k, tn in enumerate(CU["nines"]): sfx(blip(587.3 * 2 ** (k / 6), 0.14, 0.05), tn + 0.02, -0.3 + 0.12 * k, db(-25))
cue("nine times one ... six", CU["nines"][0])
sfx(shimmer(1.6, 1174.7), T["nine4"], 0, db(-26)); sfx(ding([587.3, 880, 1174.7], 1.2), T["lucky4"], 0, db(-24)); cue("a lucky nine", T["lucky4"])
# hundreds bet that pattern: the camera rises, the tickets appear across the square; the jackpot bursts, 433 coins fly
sfx(whoosh(1.6, 200, 1800), T["b5"] + 0.1, 0, db(-25)); sfx(flurry(2.0), CU["tixIn"][0], 0, db(-27)); cue("433 tickets across the square", CU["tixIn"][0])
sfx(burst(0.6), T["split"], 0.3, db(-19)); sfx(thud(70, 36, 0.5), T["split"] + 0.02, 0.2, db(-20)); sfx(shimmer(1.8, 1568), T["split"] + 0.1, 0, db(-26)); cue("the jackpot splits", T["split"])
for k, tc in enumerate(CU["coinLand"]):
    if k % 9 == 0: sfx(coin(), tc, 0.6 * np.sin(k), db(-30))
sfx(ding([523.3, 784, 1046.5], 1.2), T["ways"], 0, db(-26)); cue("433 ways", T["ways"])
# back on the screen: a round number; your stop, the crowd's stops
sfx(whoosh(1.2, 1800, 300), T["b6"] + 0.2, 0, db(-26)); cue("down to the screen", T["b6"])
sfx(ding([392, 587.3], 1.0), T["round6"] + 0.02, 0, db(-24)); cue("a round number: 60,000", T["round6"])
sfx(pop_snd(980), T["under"] + 0.04, 0.3, db(-23)); cue("your stop", T["under"])
for k, ts in enumerate(CU["stopsIn"]):
    if ts > T["under"] + 0.1: sfx(pop_snd(700 + 25 * (k % 9)), ts + 0.01, -0.4 + 0.8 * (k / len(CU["stopsIn"])), db(-33))
cue("the crowd's stops", CU["stopsIn"][1])
# the rehook: the music holds its breath; the price dips; a red ring closes on your stop
sfx(thud(64, 32, 0.6), T["rehook"] + 0.05, 0, db(-20)); sfx(whoosh(0.6, 300, 2400), T["rehook"] + 0.15, 0, db(-26)); cue("rehook", T["rehook"])
sfx(blip(660, 0.2, -0.3), T["dips"], 0, db(-27)); cue("the price dips", T["dips"])
sfx(creak(0.9), T["feels"], 0, db(-30)); sfx(blip(1760, 0.08), T["hunt"] + 0.02, 0, db(-25)); sfx(blip(1760, 0.08), T["hunt"] + 0.14, 0, db(-25)); cue("the ring locks on your stop", T["hunt"])
# every stop fires at once: a wave of sells, the price falls through
sfx(thud(58, 30, 0.6), T["fires"] - 0.02, 0, db(-18)); sfx(fall(1.9), T["fires"], 0, db(-26)); cue("the cascade", T["fires"])
for k, tf in enumerate(CU["fire"]): sfx(tick(1200 + 40 * (k % 7), 0.03, 0.55), tf, -0.6 + 1.2 * (k / len(CU["fire"])), db(-27))
sfx(thud(48, 26, 0.7), T["lower"] + 0.02, 0, db(-20)); cue("lower", T["lower"])
# real orders: the bars grow, twice
sfx(rumble(1.2), T["show"] - 0.05, 0, db(-26)); sfx(ding([523.3, 784], 1.0), T["twice"] + 0.12, 0, db(-23)); cue("the bars, 2x", T["twice"])
# golden: the square holds up its tickets again; the coins come back; the screen's two crowds
sfx(whoosh(0.8, 400, 2400), T["b11"] + 0.1, 0, db(-26)); sfx(flurry(1.6), CU["tixBack"][0], 0, db(-30)); sfx(shimmer(1.6, 1046.5), T["shared"], 0, db(-26)); cue("433 people shared", T["shared"])
sfx(ding([587.3, 880], 1.1), T["shares"] + 0.05, 0, db(-25)); cue("your stop shares one round number", T["shares"])
sfx(noise_bed(DUR - T["b12"], 150, 700, 0.1, 0.6, 1.5), T["b12"], 0, db(-38)); cue("sunset", T["b12"])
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
