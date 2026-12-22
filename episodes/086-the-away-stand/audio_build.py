# Soundtrack for "The Away Stand" (episode 86, turn format): soft music + stadium sounds, all synthesized.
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

# ───────── music: D minor, 90 BPM. Light and quick while the stands sing, a low hit on the turn, a held breath on the rehook, a few slow notes at the end.
BEAT = 60 / 90
CH = {"Dm": ["D", "F", "A"], "Dm9": ["D", "F", "A", "E"], "Bb": ["Bb", "D", "F"], "Bb7": ["Bb", "D", "F", "A"], "F": ["F", "A", "C"], "C": ["C", "E", "G"], "Gm": ["G", "Bb", "D"], "A": ["A", "C#", "E"], "As": ["A", "D", "E"]}
ROOT = {"Dm": "D2", "Dm9": "D2", "Bb": "Bb1", "Bb7": "Bb1", "F": "F2", "C": "C2", "Gm": "G1", "A": "A1", "As": "A1"}
PROG = [(0, "Dm9"), (T["beat2"], "F"), (T["both1"], "Bb"), (T["turn"], "Gm"), (T["trade2"], "As"), (T["why"] + 0.4, "F"), (T["own4"], "Dm"), (T["six4"], "F"),
        (T["five5"], "Bb"), (T["paid6"], "Gm"), (T["sure6"], "C"), (T["b7"], "F"), (T["become7"], "Dm9"), (T["likely8"], "Bb7"), (T["rehook"], "As"), (T["away9"], "Dm"),
        (T["b10"], "Bb"), (T["long10"], "Gm"), (T["short10"], "A"), (T["b11"], "Bb7"), (T["exactly11"], "F"), (T["b12"], "Dm9"), (T["so12"], "Bb7"), (T["b13"], "Dm9"), (T["end"] + 0.4, "Dm9"), (DUR, "Dm9")]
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
    d = t1 - t0; lvl = 0.8 if t0 >= T["b13"] - 0.1 else 0.65 if T["rehook"] <= t0 < T["away9"] else 1.0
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
arp(0.0, T["beat2"] - 0.05, BEAT / 2, [0, 2, 4, 2, 3, 5, 4, 2], 4, 0.32, kalimba)                  # the stands sing: light and bright
drums(0.0, T["turn"] - 0.1, 0.24)
arp(T["beat2"] + 0.3, T["turn"] - 0.1, BEAT / 2, [0, 2, 1, 3, 2, 4, 3, 5], 3, 0.3)                # the cards go up
arp(T["trade2"] + 0.2, T["why"] - 0.1, BEAT, [0, 2, 1, 3], 3, 0.34)                                # the turn: your trade
arp(T["why"] + 0.5, T["rehook"] - 0.2, BEAT / 2, [0, 2, 3, 2, 4, 3, 2, 1], 3, 0.36)               # the reason: picks, results, weeks, your trade
drums(T["b4"], T["b7"] - 0.3, 0.2)
arp(T["away9"] + 0.3, T["b11"] - 0.3, BEAT / 2, [5, 3, 4, 2, 3, 1, 2, 0], 3, 0.34)                 # the away stand, the arcs (the music holds its breath on the rehook)
arp(T["b11"] + 0.3, T["b12"] - 0.2, BEAT / 2, [0, 2, 4, 2, 3, 5, 4, 2], 4, 0.22, kalimba)          # the equal bars
arp(T["b12"] + 0.2, T["b13"] - 0.2, BEAT / 2, [0, 2, 4, 2, 3, 5, 4, 2], 3, 0.3)                  # golden light: both stands flip to 6/10
drums(T["b12"] + 0.2, T["b13"] - 0.3, 0.16)
MEL = ["A4", None, "F4", "D4", None, "F4", "E4", None, "D4", None, None, "A3"]                       # the last line: a few slow notes, then quiet
for k, n in enumerate(MEL):
    if n: mus(kalimba(hz(n) * 2, 2.2), T["b13"] + 0.3 + k * BEAT, 0.15, 0.22)
t = np.arange(N) / SR; fo = np.minimum(1, (DUR - t) / 1.6) ** 1.2
for ch in MUS: ch *= fo

# ───────── sound effects
cues = []
def cue(name, t): cues.append((round(t, 2), name))
def whistle(dur=0.38, f=2900):               # a referee's pea whistle: a tone with a fast trill
    n = int(dur * SR); tt = np.arange(n) / SR; fm = f * (1 + 0.035 * np.sin(2 * np.pi * 42 * tt)); x = np.sin(2 * np.pi * np.cumsum(fm) / SR) + 0.25 * np.sin(4 * np.pi * np.cumsum(fm) / SR)
    x += 0.12 * signal.sosfilt(signal.butter(2, [f * 0.8, f * 1.3], btype="band", fs=SR, output="sos"), rng.standard_normal(n))
    e = np.minimum(1, tt / 0.012) * np.minimum(1, (dur - tt) / 0.05); return x * e * 0.5
def crowd(dur, lo=250, hi=2400, rate=4.0):   # a stadium crowd: broad noise with a slow swell and chatter
    n = int(dur * SR); tt = np.arange(n) / SR; out = []
    for ch in range(2):
        x = signal.sosfilt(signal.butter(2, [lo, hi], btype="band", fs=SR, output="sos"), rng.standard_normal(n))
        am = signal.sosfilt(signal.butter(2, rate, btype="low", fs=SR, output="sos"), np.abs(rng.standard_normal(n))); am = am / (am.max() + 1e-9)
        out.append(x * (0.5 + 0.5 * am) * np.minimum(1, tt / 0.6) * np.minimum(1, (dur - tt) / 0.6))
    return out[0], out[1]
def roar(dur=1.6, lo=300, hi=3000):          # a cheer: a quick swell that dies away
    n = int(dur * SR); tt = np.arange(n) / SR; e = np.minimum(1, tt / 0.18) * np.exp(-np.maximum(0, tt - 0.18) / (dur / 2.6)); out = []
    for ch in range(2): out.append(signal.sosfilt(signal.butter(2, [lo, hi], btype="band", fs=SR, output="sos"), rng.standard_normal(n)) * e)
    return out[0], out[1]
def groan(dur=1.0):                          # a crowd's "ooh": a falling band of noise
    n = int(dur * SR); tt = np.arange(n) / SR; x = rng.standard_normal(n); out = np.zeros(n); fc = 900 * (380 / 900) ** (tt / dur)
    for i in range(0, n, 480): out[i:i + 480] = signal.sosfilt(signal.butter(2, [max(80, fc[i] * 0.6), fc[i] * 1.6], btype="band", fs=SR, output="sos"), x[i:i + 480])
    return out * np.sin(np.pi * tt / dur) ** 0.8 * 1.4
def shutter():                               # a camera shutter: two quick clicks
    return np.concatenate([tick(4200, 0.012, 0.7), np.zeros(int(0.035 * SR)), tick(3000, 0.016, 0.6)])
def net():                                   # the ball hits the net: a soft, wide thump with a swish
    n = int(0.5 * SR); tt = np.arange(n) / SR; x = signal.sosfilt(signal.butter(2, [200, 2600], btype="band", fs=SR, output="sos"), rng.standard_normal(n))
    return x * np.exp(-tt / 0.12) * 0.9
def flap(f=2400):                             # one card turned or lifted: a short papery burst
    n = int(0.035 * SR); x = signal.sosfilt(signal.butter(2, [f * 0.5, min(f * 2.2, 20000)], btype="band", fs=SR, output="sos"), rng.standard_normal(n)); return x * env_exp(n, 0.008, 0.0015) * 0.8
def chant(dur, rate=1.45):                    # a stand singing: a crowd band pulsing on the beat
    n = int(dur * SR); tt = np.arange(n) / SR; out = []
    for ch in range(2):
        x = signal.sosfilt(signal.butter(2, [220, 1800], btype="band", fs=SR, output="sos"), rng.standard_normal(n))
        am = 0.55 + 0.45 * np.maximum(0, np.sin(2 * np.pi * rate * tt + ch * 0.4)) ** 1.5
        out.append(x * am * np.minimum(1, tt / 0.4) * np.minimum(1, (dur - tt) / 0.8))
    return out[0], out[1]
def cards(ev, pan, gain):                     # a block's card event: every row flaps in turn (bottom first going up, top first coming down)
    for e in ev:
        for r in range(e["rows"]):
            tt = e["t"] + r * e["dt"] + rng.uniform(0, 0.02)
            for j in range(3): sfx(flap(rng.uniform(1700, 3400)), tt + j * 0.03 + rng.uniform(0, 0.01), pan + rng.uniform(-0.25, 0.25), gain * (0.6 if e["kind"] == "down" else 1.0))
sfx(thud(85, 42, 0.42), 0.0, 0, db(-24)); sfx(ding([587.3, 880, 1174.7], 1.3), 0.0, 0, db(-27)); cue("first frame: a soft hit", 0.0)
sfx(crowd(DUR), 0.0, 0, db(-33)); cue("the crowd", 0.0)
sfx(chant(T["turn"] + 0.8), 0.0, -0.35, db(-27)); sfx(chant(T["turn"] + 0.6, 1.6), 0.0, 0.45, db(-29)); cue("both stands sing", 0.0)
sfx(chant(DUR - T["b12"] + 0.3), T["b12"] - 0.2, 0, db(-32)); cue("the stand sings again", T["b12"])
for tk in CU["ticks"]: sfx(tick(1500, 0.025, 0.4), tk, 0.1, db(-33))
cue("the countdown clock ticks", 1.0)
for k in range(8): sfx(tick(rng.uniform(700, 1100), 0.03, 0.7), 0.15 + k * 0.5 + rng.uniform(0, 0.1), -0.2, db(-35))           # boots on the ball
cards(CU["cards"]["A"], 0.45, db(-27)); cards(CU["cards"]["H"], -0.45, db(-27)); cue("card displays (rows flap)", T["beat2"])
sfx(roar(1.6, 350, 3000), T["beat2"] + 0.1, 0.5, db(-24)); cue("beat 2: the away cards rise, a roar", T["beat2"])
sfx(blip(660, 0.12, 0.3), 0.02, -0.3, db(-27)); sfx(blip(740, 0.12, 0.3), T["away1"] + 0.05, 0.4, db(-26)); cue("we'll win! bubbles", T["away1"])
sfx(roar(1.4, 300, 2800), T["both1"], -0.4, db(-27)); sfx(roar(1.4, 320, 3000), T["both1"] + 0.08, 0.4, db(-27)); cue("both", T["both1"])
sfx(whoosh(0.6, 500, 2600), T["wordOut"] - 0.05, 0, db(-25)); cue("the word lifts away", T["wordOut"])
# the turn: a low hit as the screen becomes your trade; your phone; LONG
sfx(thud(64, 32, 0.6), T["turn"] + 0.05, 0, db(-18)); sfx(whoosh(0.7, 300, 2800), T["turn"] - 0.1, 0, db(-24)); cue("the turn", T["turn"])
sfx(blip(880, 0.08), T["open2"], -0.2, db(-26)); sfx(blip(1318.5, 0.1), T["open2"] + 0.09, -0.2, db(-26)); sfx(ding([784, 1174.7], 0.8), T["trade2"] + 0.05, 0.2, db(-25)); cue("your phone, LONG", T["trade2"])
sfx(whoosh(0.9, 400, 3200), T["why"] + 0.05, 0, db(-24)); cue("up over the pitch", T["why"] + 0.3)
sfx(whoosh(0.7, 3000, 500), T["own4"] + 0.2, 0, db(-26))
for k in range(6): sfx(blip(392 * 2 ** (k * 2 / 12), 0.08, 0.1), T["six4"] - 0.05 + k * 0.058, -0.3 + 0.1 * k, db(-27))
sfx(ding([880, 1318.5], 1.0), T["six4"] + 0.35, 0, db(-24)); cue("six in ten", T["six4"])
sfx(thud(75, 36, 0.45), T["five5"] + 0.02, 0, db(-20)); sfx(blip(330, 0.3, -0.4), T["five5"] + 0.02, 0.2, db(-25)); cue("it wins five", T["five5"])
for tc in CU["coins"]: sfx(coin(), tc - 0.05, rng.uniform(-0.5, 0.5), db(-26))
sfx(whoosh(0.6, 2600, 600), T["paid6"] - 0.1, 0, db(-27)); cue("coins rain: paid to be right", T["paid6"])
for k in range(17): sfx(tick(2200 + 40 * k, 0.02, 0.3), T["sure6"] + k * (T["months6"] + 0.2 - T["sure6"]) / 17, 0.2, db(-29))
sfx(ding([698.5, 1046.5], 0.9), T["months6"] + 0.3, 0.2, db(-25)); cue("weeks 1 to 17", T["sure6"])
sfx(blip(880, 0.08), T["b7"] + 0.12, -0.2, db(-27)); sfx(blip(1318.5, 0.1), T["b7"] + 0.21, -0.2, db(-27))
sfx(ding([784, 1174.7, 1568], 1.2), T["become7"] + 0.3, -0.2, db(-24)); sfx(roar(1.2, 380, 3000), T["fan7"], -0.3, db(-28)); cue("you become its fan: the green arrow", T["become7"])
sfx(blip(784, 0.14, 0.3), T["likely8"], -0.1, db(-26)); cue("likely!", T["likely8"])
sfx(whoosh(0.6, 500, 3400), T["because8"] - 0.05, 0.2, db(-25)); sfx(blip(523.3, 0.5, 0.6), T["because8"] + 0.05, 0.2, db(-27)); sfx(blip(659.3, 0.16, 0.2), T["want8"] + 0.05, 0.1, db(-27)); cue("the dotted line shoots up", T["because8"])
# the rehook: a low hit, a rising whoosh, the music holds its breath; then the away stand's red arrow
sfx(thud(58, 28, 0.7), T["rehook"] + 0.02, 0, db(-18)); sfx(whoosh(1.1, 300, 2600), T["rehook"] + 0.1, 0.3, db(-24)); sfx(noise_bed(1.6, 120, 900, 0.3, 0.3, 0.5), T["rehook"] + 0.1, 0, db(-31)); cue("the rehook", T["rehook"])
sfx(thud(66, 30, 0.6), T["away9"] + 0.05, 0.3, db(-20)); sfx(groan(1.1), T["away9"] + 0.3, 0.4, db(-27)); cue("the away stand's red arrow", T["away9"])
sfx(whoosh(0.9, 2400, 500), T["every10"] - 0.1, 0, db(-26))
for k, ta in enumerate(CU["arcs"]): sfx(blip(587.3 * 2 ** ((k % 6) / 12), 0.12, 0.25), ta, -0.5 + k / 22, db(-28))
cue("arcs: one long, one short", CU["arcs"][0])
sfx(tick(2600, 0.02, 0.3), T["long10"], -0.3, db(-26)); sfx(tick(2000, 0.02, 0.3), T["short10"], 0.3, db(-26))
sfx(whoosh(0.7, 3000, 500), T["never11"] + 0.1, 0, db(-26))
for k in range(8): sfx(blip(330 * 2 ** (k * 2 / 12), 0.07, 0.1), T["never11"] + k * (T["theirs11"] + 0.25 - T["never11"]) / 8, -0.2 + 0.05 * k, db(-29))
sfx(thud(72, 36, 0.5), T["exactly11"] + 0.02, 0, db(-20)); sfx(ding([587.3, 880, 1174.7], 1.1), T["exactly11"] + 0.05, 0, db(-23)); cue("= the same size", T["exactly11"])
sfx(whoosh(1.0, 2600, 400), T["b12"] + 0.1, 0, db(-26)); cue("golden light: both flip to 6/10", T["b12"])
sfx(ding([698.5, 1046.5], 1.0), T["six12"] + 0.2, -0.3, db(-26)); sfx(ding([659.3, 987.8], 1.0), T["theirs12"] + 0.2, 0.3, db(-26))
sfx(noise_bed(DUR - T["b13"], 150, 700, 0.1, 0.6, 1.5), T["b13"], 0, db(-36)); cue("sunset", T["b13"])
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
