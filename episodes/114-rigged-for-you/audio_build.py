# Soundtrack for "Rigged for You" (episode 114, turn format): soft music + sound effects (a living room on game night, a bow, the miss, popcorn, the TV, the dial, tiles), all synthesized.
# Reads audio/cues.json (exported from the scene) so every sound sits on the picture.
import json, numpy as np, soundfile as sf
from scipy import signal
SR = 48000
CU = json.load(open("audio/cues.json")); T = CU["T"]; DUR = CU["DUR"]; N = int(DUR * SR)
OPEN = CU.get("open", {}); ARM = CU.get("arm", "K")          # the opening from the hook lab and the CTA arm (scene.js exports them)
rng = np.random.default_rng(11431)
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

def thunder(dur=2.6, low=38, high=210, crack=0.6):   # a crack, then a rolling rumble that swells and fades
    n = int(dur * SR); t = np.arange(n) / SR; out = []
    for ch in range(2):
        x = signal.sosfilt(signal.butter(2, [low, high], btype="band", fs=SR, output="sos"), rng.standard_normal(n))
        am = signal.sosfilt(signal.butter(2, 3.5, btype="low", fs=SR, output="sos"), np.abs(rng.standard_normal(n))); am = am / (am.max() + 1e-9)
        e = np.minimum(1, t / 0.06) * np.exp(-t / (dur / 2.6)) * (0.45 + 0.55 * am)
        c = signal.sosfilt(signal.butter(2, 1800, btype="high", fs=SR, output="sos"), rng.standard_normal(n)) * np.exp(-t / 0.05) * crack
        out.append((x * 3.2 * e + c) * 0.22)
    return out[0], out[1]
def crack(g=1.0):                             # the sharp snap of a close strike
    n = int(0.35 * SR); t = np.arange(n) / SR
    x = signal.sosfilt(signal.butter(2, 900, btype="high", fs=SR, output="sos"), rng.standard_normal(n)) * (np.exp(-t / 0.012) + 0.35 * np.exp(-t / 0.08))
    return x * g * 0.25
def sizzle(dur=0.7):                          # burnt out: a crackle that dies
    n = int(dur * SR); t = np.arange(n) / SR; x = signal.sosfilt(signal.butter(2, [2500, 9000], btype="band", fs=SR, output="sos"), rng.standard_normal(n))
    gate = (rng.random(n) < 0.06).astype(float); gate = signal.sosfilt(signal.butter(1, 400, btype="low", fs=SR, output="sos"), gate) * 8
    return x * gate * np.exp(-t / (dur / 3)) * 0.8
def rainbed(dur):                             # steady rain: pink-ish noise with a soft patter
    a = noise_bed(dur, 700, 7000, lfo=0.09, depth=0.25, fade=0.4); b = noise_bed(dur, 150, 900, lfo=0.05, depth=0.3, fade=0.4)
    return a[0] * 0.8 + b[0] * 0.5, a[1] * 0.8 + b[1] * 0.5


def wash(dur=1.6, lo=250, hi=2600, att=0.25):  # a wave running up the sand and back: hiss that swells and fades
    n = int(dur * SR); t = np.arange(n) / SR; out = []
    for ch in range(2):
        x = signal.sosfilt(signal.butter(2, [lo, hi], btype="band", fs=SR, output="sos"), rng.standard_normal(n))
        e = np.minimum(1, t / att) ** 1.5 * np.exp(-np.maximum(0, t - att) / (dur / 3.2)); out.append(x * e * 0.9)
    return out[0], out[1]
def crash(dur=2.8):                           # a big wave breaking: a low boom, then a long roar
    n = int(dur * SR); t = np.arange(n) / SR; out = []
    for ch in range(2):
        x = signal.sosfilt(signal.butter(2, [120, 5200], btype="band", fs=SR, output="sos"), rng.standard_normal(n))
        e = np.minimum(1, t / 0.12) * np.exp(-t / (dur / 2.4)); out.append(x * e * 1.3)
    b = thud(70, 34, 0.9); out[0][:len(b)] += b * 0.8; out[1][:len(b)] += b * 0.8
    return out[0], out[1]
def gull():                                    # a gull's cry: a falling squeal
    n = int(0.42 * SR); t = np.arange(n) / SR; f = 1900 - 900 * (t / 0.42) ** 0.7 + 60 * np.sin(2 * np.pi * 23 * t)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.35 * np.sin(4 * np.pi * np.cumsum(f) / SR); return x * np.sin(np.pi * t / 0.42) ** 0.6 * 0.35


def pop_open(g=1.0):                          # an umbrella opening: a quick fabric snap with a soft low thump
    n = int(0.22 * SR); t = np.arange(n) / SR
    x = signal.sosfilt(signal.butter(2, [900, 5200], btype="band", fs=SR, output="sos"), rng.standard_normal(n)) * np.exp(-t / 0.025)
    th = thud(150, 70, 0.18); x[:len(th)] += th * 0.6
    return x * g * 0.9
def murmur(dur):                               # a town square: soft crowd murmur and distant traffic
    a = noise_bed(dur, 250, 1400, lfo=0.21, depth=0.5, fade=0.8); b = noise_bed(dur, 60, 260, lfo=0.07, depth=0.4, fade=1.0)
    return a[0] * 0.7 + b[0] * 0.6, a[1] * 0.7 + b[1] * 0.6
def chirp():                                   # a small bird
    n = int(0.16 * SR); t = np.arange(n) / SR; f = 3600 + 1400 * np.sin(2 * np.pi * 14 * t)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / 0.16) ** 2 * 0.3
def stampx(g=1.0):                             # a rubber stamp landing
    x = thud(120, 55, 0.3) * 0.9; n = int(0.08 * SR); x[:n] += signal.sosfilt(signal.butter(2, [400, 3000], btype="band", fs=SR, output="sos"), rng.standard_normal(n)) * np.exp(-np.arange(n) / SR / 0.012) * 0.5
    return x * g
def needle(dur=0.55):                          # a gauge needle swinging over: a soft rising swish
    n = int(dur * SR); t = np.arange(n) / SR; u = t / dur
    x = signal.sosfilt(signal.butter(2, [600, 4000], btype="band", fs=SR, output="sos"), rng.standard_normal(n)) * np.sin(np.pi * u) ** 2
    return x * 0.5


def twang(g=1.0):                              # a bow released: a short plucked string with a dull thump
    n = int(0.35 * SR); t = np.arange(n) / SR; f = 196 * (1 + 0.15 * np.exp(-t / 0.02))
    x = (np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.4 * np.sin(4 * np.pi * np.cumsum(f) / SR)) * np.exp(-t / 0.09)
    th = thud(110, 60, 0.15); x[:len(th)] += th * 0.5; return x * g * 0.6
def zip_(dur=0.5):                              # an arrow in flight: a thin rising-falling whistle
    n = int(dur * SR); t = np.arange(n) / SR; u = t / dur; f = 1800 + 900 * np.sin(np.pi * u)
    x = signal.sosfilt(signal.butter(2, [1200, 6000], btype="band", fs=SR, output="sos"), rng.standard_normal(n)) * 0.5 + 0.25 * np.sin(2 * np.pi * np.cumsum(f) / SR)
    return x * np.sin(np.pi * u) ** 1.5
def game_miss():                               # the game's miss jingle: three falling square-ish notes
    out = np.zeros(int(0.75 * SR))
    for k, f in enumerate((523.3, 415.3, 311.1)):
        n = int(0.22 * SR); t = np.arange(n) / SR; x = np.sign(np.sin(2 * np.pi * f * t)) * 0.35 + np.sin(2 * np.pi * f * t) * 0.4; x *= np.exp(-t / 0.12)
        i = int(k * 0.17 * SR); out[i:i + n] += x[:len(out) - i]
    return signal.sosfilt(signal.butter(2, 3500, btype="low", fs=SR, output="sos"), out) * 0.7
def game_hit():                                # the game's hit: a bright rising arpeggio
    out = np.zeros(int(0.7 * SR))
    for k, f in enumerate((523.3, 659.3, 784.0, 1046.5)):
        n = int(0.2 * SR); t = np.arange(n) / SR; x = (np.sign(np.sin(2 * np.pi * f * t)) * 0.25 + np.sin(2 * np.pi * f * t) * 0.5) * np.exp(-t / 0.1)
        i = int(k * 0.08 * SR); out[i:i + n] += x[:len(out) - i]
    return signal.sosfilt(signal.butter(2, 4500, btype="low", fs=SR, output="sos"), out) * 0.6
def groan(dur=0.9):                            # friends' "noo!": a low vocal-ish swell (filtered noise with a falling formant)
    n = int(dur * SR); t = np.arange(n) / SR; out = []
    for ch in range(2):
        f0 = 170 - 60 * t / dur; src_ = np.sign(np.sin(2 * np.pi * np.cumsum(f0) / SR)) * 0.6 + rng.standard_normal(n) * 0.15
        x = signal.sosfilt(signal.butter(2, [350, 1100], btype="band", fs=SR, output="sos"), src_)
        out.append(x * np.sin(np.pi * t / dur) ** 0.8 * 1.4)
    return out[0], out[1]
def popk():                                    # a popcorn kernel landing
    return tick(rng.uniform(1300, 2400), 0.025, 0.75) * 0.8
def click():                                   # a controller button
    return tick(3600, 0.012, 0.3) * 0.7
def room(dur):                                 # a quiet living room: a soft low hum and the TV's faint hiss
    a = noise_bed(dur, 80, 300, lfo=0.05, depth=0.3, fade=0.8); b = noise_bed(dur, 2000, 6000, lfo=0.11, depth=0.2, fade=0.8)
    return a[0] * 0.55 + b[0] * 0.12, a[1] * 0.55 + b[1] * 0.12

# ───────── music: C major, 104 BPM. Playful and quick on game night, a low hit at the turn, a steady pulse while the TV explains, it holds its
# breath on the rehook, a quick pulse through the trades, a few slow notes under the last line.
BEAT = 60 / 104
CH = {"C": ["C", "E", "G"], "Cmaj7": ["C", "E", "G", "B"], "F": ["F", "A", "C"], "G": ["G", "B", "D"], "Am": ["A", "C", "E"], "Dm": ["D", "F", "A"], "Em": ["E", "G", "B"], "Gsus": ["G", "C", "D"]}
ROOT = {"C": "C2", "Cmaj7": "C2", "F": "F1", "G": "G1", "Am": "A1", "Dm": "D2", "Em": "E2", "Gsus": "G1"}
PROG = [(0, "Cmaj7"), (T["beat2"], "Am"), (T["turn"], "Dm"), (T["why"] + 0.3, "Gsus"), (T["b4"], "C"), (T["one4"], "G"), (T["b5"], "Am"), (T["makers5"], "F"), (T["b6"], "C"), (T["percent6"], "G"),
        (T["rehook"], "Dm"), (T["b8"], "F"), (T["b9"], "Am"), (T["two9"], "G"), (T["b10"], "F"), (T["normal10"], "G"), (T["b11"], "C"), (T["maybe2"], "F"), (T["end"] + 0.6, "Cmaj7"), (DUR, "Cmaj7")]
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
    d = t1 - t0
    if d <= 0.01: continue
    lvl = 0.8 if t0 >= T["b11"] - 0.1 else 0.5 if T["rehook"] - 0.1 <= t0 < T["b8"] - 0.05 else 1.05 if t0 < T["turn"] else 1.0
    fr = [hz(f"{n}{3 if n in ('C', 'D', 'E', 'F') else 2}") * (2 if n in ("G", "A", "B") else 1) for n in CH[c]]
    mus(pad(fr, d), t0 - 0.25, 0, 0.9 * lvl); mus(pad([f * 2 for f in fr[:3]], d, 1.4), t0 - 0.25, 0, 0.28 * lvl); mus(bass(hz(ROOT[c]), d), t0, 0, 0.55 * lvl)
def arp(t0, t1, step, pat, lo, gain, kind=pluck, sw=0.0):
    k = 0; t = t0
    while t < t1:
        c = chord_at(t); tt = tones(c, lo); f = tt[pat[k % len(pat)] % len(tt)]
        mus(kind(f), t + (sw if k % 2 else 0), np.sin(k * 0.9) * 0.35, gain); k += 1; t += step
def drums(t0, t1, gain):
    t = t0; k = 0
    while t < t1:
        mus(doum(), t, 0, gain * (1.0 if k % 4 == 0 else 0.55)); mus(tek(), t + BEAT / 2, 0.2, gain * 0.35); t += BEAT; k += 1
arp(0.0, T["turn"] - 0.1, BEAT / 2, [0, 2, 4, 5, 4, 2, 3, 1], 4, 0.24, kalimba)                     # game night: light and quick
arp(T["turn"] + 0.2, T["why"] - 0.1, BEAT, [0, 2, 1, 3], 3, 0.3)                                    # the turn: slower, lower
arp(T["why"] + 0.4, T["rehook"] - 0.25, BEAT / 2, [0, 2, 3, 2, 4, 3, 2, 1], 3, 0.27)                # the TV explains
drums(T["b5"] + 0.1, T["rehook"] - 0.35, 0.15)
arp(T["b8"] + 0.1, T["b11"] - 0.3, BEAT / 2, [0, 2, 4, 2], 4, 0.22, kalimba)                        # the trades
drums(T["b9"] + 0.1, T["b11"] - 0.35, 0.13)
MEL = ["E5", None, "D5", "C5", None, "D5", "E5", None, "G4", None, None, "C5"]                       # the last line: a few slow notes
for k, n in enumerate(MEL):
    if n: mus(kalimba(hz(n) * 2, 2.2), T["b11"] + 0.3 + k * BEAT, 0.15, 0.22)
t = np.arange(N) / SR; fo = np.minimum(1, (DUR - t) / 1.6) ** 1.2
for ch in MUS: ch *= fo

# ───────── sound effects
cues = []
def cue(name, t): cues.append((round(t, 2), name))
sfx(thud(85, 42, 0.42), 0.0, 0, db(-26)); cue("first frame", 0.0)
sfx(room(DUR), 0.0, 0, db(-33)); cue("the living room", 0.0)
sfx(twang(), 0.0, -0.3, db(-24)); sfx(zip_(1.4), 0.05, 0.1, db(-27)); cue("the arrow in the air", 0.0)
for k in range(3): sfx(click(), 0.25 + k * 0.33, -0.1, db(-34))
sfx(game_miss(), T["beat2"] - 0.05, 0.2, db(-21)); sfx(stampx(1.1), T["beat2"], 0.2, db(-22)); cue("MISS", T["beat2"])
sfx(groan(0.9), T["beat2"] + 0.08, 0, db(-25)); cue("the friends: no way!", T["beat2"] + 0.08)
for k, tp in enumerate(CU["pops"]): sfx(popk(), tp + 0.45 + 0.03 * (k % 5), ((k % 7) - 3) * 0.12, db(-31))
cue("popcorn", T["beat2"] + 0.4)
sfx(blip(330, 0.18, 0.4), T["beat2"] + 0.3, 0.3, db(-29)); cue("90%?!", T["beat2"] + 0.3)
# the turn: the TV wipes to your trade (a low hit and a whoosh), a red candle, RIGGED?
sfx(thud(58, 30, 0.8), T["flip"], 0, db(-18)); sfx(whoosh(0.7, 400, 3600), T["flip"] - 0.15, 0, db(-26)); cue("the turn: the TV wipes to your trade", T["flip"])
sfx(blip(196, 0.35, -0.35), T["rigged2"] - 0.25, 0.1, db(-26)); sfx(stampx(), T["rigged2"], 0, db(-21)); cue("RIGGED?", T["rigged2"])
sfx(whoosh(0.9, 300, 3000), T["back"] - 0.1, 0, db(-25)); cue("here's why: back to the game", T["back"])
sfx(ding([784, 1174.7], 0.8), T["ninety4"] - 0.1, 0, db(-25)); cue("90%", T["ninety4"])
for i in range(10): sfx(tick(900 if i == 6 else 2300, 0.02, 0.4), T["one4"] + i * 0.08, (i - 4.5) * 0.08, db(-28 if i == 6 else -33))
cue("ten shots, one miss", T["one4"])
sfx(blip(220, 0.3, -0.3), T["misses4"] - 0.05, 0, db(-26)); cue("1 in 10 still misses", T["misses4"])
sfx(whoosh(1.0, 300, 2800), T["b5"] + 0.05, 0.3, db(-25)); cue("the whip to the sofa", T["b5"])
sfx(groan(0.8), T["cheating5"] - 0.1, -0.2, db(-24))
for k in range(4): sfx(blip(392 * 2 ** (k / 12), 0.1), T["cheating5"] - 0.35 + k * 0.13, (k - 1.5) * 0.3, db(-29))
cue("CHEATING! RIGGED!", T["cheating5"])
sfx(whoosh(0.9, 300, 2600), T["so5"] + 0.05, -0.3, db(-26)); cue("back to the TV", T["so5"])
sfx(needle(0.6), T["bend5"] - 0.1, 0.2, db(-26)); sfx(tick(1200, 0.03, 0.3), T["bend5"] + 0.5, 0.2, db(-30)); cue("the dial bends your way", T["bend5"])
sfx(stampx(0.9), T["quietly5"], 0.2, db(-23)); cue("QUIETLY", T["quietly5"])
sfx(whoosh(0.8, 300, 2600), T["b6"] + 0.05, 0, db(-27)); cue("one studio", T["b6"])
sfx(thud(90, 50, 0.3), T["seventy6"] - 0.05, 0, db(-24)); sfx(ding([659.3, 987.8], 0.7), T["seventy6"], 0, db(-27)); cue("76%", T["seventy6"])
sfx(ding([523.3, 784, 1046.5], 0.9), T["percent6"] - 0.1, 0, db(-27)); cue("auto-win", T["percent6"])
for i in range(8): sfx(tick(900 if i == 3 else 2200, 0.02, 0.4), T["you6"] - 0.1 + i * 0.13, (i - 3.5) * 0.1, db(-29 if i == 3 else -33))
sfx(stampx(1.1), T["twice6"], 0, db(-21)); cue("two misses in a row: never", T["twice6"])
# rehook: a low hit and a rising whoosh while the music holds its breath; the dial snaps back to REAL ODDS
sfx(thud(60, 30, 0.8), T["rehook"] + 0.02, 0, db(-20)); sfx(whoosh(1.0, 250, 3200), T["rehook"] - 0.2, 0, db(-24)); cue("rehook", T["rehook"])
sfx(needle(0.4), T["bends7"] - 0.15, -0.2, db(-25)); sfx(tick(700, 0.05, 0.5), T["bends7"] + 0.2, -0.2, db(-26)); cue("the dial snaps back", T["bends7"])
sfx(stampx(1.2), T["trade7"] - 0.05, 0, db(-20)); cue("nobody bends a trade", T["trade7"])
sfx(whoosh(0.8, 300, 2600), T["b8"] + 0.05, 0, db(-27)); cue("nine in ten", T["b8"])
for i in range(10): sfx(tick(900 if i == 3 else 2100, 0.02, 0.4), T["setup8"] - 0.1 + i * 0.07, (i - 4.5) * 0.08, db(-29 if i == 3 else -34))
sfx(ding([784, 1174.7], 0.8), T["nine8"] - 0.05, 0, db(-26)); cue("9 IN 10", T["nine8"])
sfx(whoosh(0.8, 300, 2600), T["b9"] + 0.05, 0, db(-27)); cue("a hundred trades", T["b9"])
for i in range(0, 100, 2): sfx(tick(2500, 0.012, 0.3), T["hundred9"] - 0.1 + i * 0.011, ((i % 20) - 9.5) * 0.05, db(-37))
sfx(blip(185, 0.4, -0.4), T["two9"] - 0.05, 0.2, db(-24)); sfx(ding([587.3, 880], 0.8), T["two9"] + 0.05, 0.2, db(-28)); cue("2 in a row", T["two9"])
sfx(thud(64, 32, 0.5), T["often9"] - 0.3, 0, db(-24)); sfx(ding([523.3, 784, 1046.5], 1.0), T["often9"] - 0.25, 0, db(-24)); cue("59.8%", T["often9"])
sfx(whoosh(0.9, 300, 2400), T["b10"] + 0.05, 0, db(-27)); cue("the game against the market", T["b10"])
sfx(stampx(), T["never10"] - 0.03, -0.3, db(-22)); cue("NEVER", T["never10"])
sfx(stampx(0.9), T["normal10"] - 0.08, 0.3, db(-22)); cue("NORMAL", T["normal10"])
sfx(twang(0.8), T["games11"] - 0.6, -0.2, db(-27)); sfx(zip_(0.7), T["games11"] - 0.55, 0, db(-30)); sfx(game_hit(), T["games11"] + 0.1, 0.2, db(-25)); cue("the shot lands: HIT, + luck", T["games11"] + 0.1)
sfx(tick(700, 0.04, 0.6), T["down"] + 0.4, -0.1, db(-31)); cue("you put the controller down", T["down"])
sfx(ding([659.3, 987.8, 1318.5], 1.6), T["maybe1"], 0, db(-23)); sfx(ding([523.3, 784], 1.4), T["maybe2"], 0, db(-25)); sfx(ding([784, 1174.7], 1.2), T["use"], 0, db(-27)); cue("last card", T["maybe1"])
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
