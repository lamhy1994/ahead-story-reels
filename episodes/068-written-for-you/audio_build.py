# Soundtrack for "Written for You" (episode 68, turn format): a seaside pier, a fortune machine; soft music + gentle sound effects, all synthesized.
# Reads audio/cues.json (exported from the scene) so every sound sits on the picture.
import json, numpy as np, soundfile as sf
from scipy import signal
SR = 48000
CU = json.load(open("audio/cues.json")); T = CU["T"]; DUR = CU["DUR"]; N = int(DUR * SR)
OPEN = CU.get("open", {}); ARM = CU.get("arm", "K")          # the opening from the hook lab and the CTA arm (scene.js exports them)
rng = np.random.default_rng(6813)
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

def gull(dur=0.42, f0=1850):                  # a gull's "kee-ow": a bent tone with a rough edge
    n = int(dur * SR); t = np.arange(n) / SR; u = t / dur; f = f0 * (1 + 0.25 * np.sin(np.pi * u * 0.8)) * (1 - 0.35 * u)
    ph = 2 * np.pi * np.cumsum(f) / SR; x = np.sin(ph) + 0.4 * np.sin(2 * ph) + 0.15 * np.sin(3 * ph) + 0.25 * rng.standard_normal(n) * np.sin(ph)
    x = signal.sosfilt(signal.butter(2, [700, 6000], btype="band", fs=SR, output="sos"), x); return x * np.sin(np.pi * u) ** 0.7 * 0.35
def whirr(dur=0.5):                          # the fortune machine printing a card
    n = int(dur * SR); t = np.arange(n) / SR; x = signal.sosfilt(signal.butter(2, [900, 3500], btype="band", fs=SR, output="sos"), rng.standard_normal(n)) * (0.6 + 0.4 * np.sin(2 * np.pi * 38 * t))
    x += 0.5 * np.sin(2 * np.pi * 110 * t) * (0.5 + 0.5 * np.sin(2 * np.pi * 19 * t)); return x * np.sin(np.pi * t / dur) ** 0.6 * 0.5
def slap(dur=0.16):                          # a rubber stamp coming down
    n = int(dur * SR); x = signal.sosfilt(signal.butter(2, [200, 2500], btype="band", fs=SR, output="sos"), rng.standard_normal(n)); return x * env_exp(n, 0.025, 0.001) * 2.0
def waves(dur):                              # the sea under the pier: slow swells
    n = int(dur * SR); t = np.arange(n) / SR; out = []
    for ch in range(2):
        x = signal.sosfilt(signal.butter(2, [90, 900], btype="band", fs=SR, output="sos"), rng.standard_normal(n))
        hi = signal.sosfilt(signal.butter(2, [1500, 5000], btype="band", fs=SR, output="sos"), rng.standard_normal(n))
        sw = 0.5 + 0.5 * np.sin(2 * np.pi * 0.11 * t + ch * 0.7 + rng.uniform(0, 6.28)); sw2 = np.clip(np.sin(2 * np.pi * 0.11 * t + ch * 0.7 + 1.4), 0, 1) ** 3
        out.append((x * (0.35 + 0.65 * sw) + 0.25 * hi * sw2) * np.minimum(1, t / 1.0) * np.minimum(1, (dur - t) / 1.0))
    return out[0], out[1]

# ───────── music: F major into D minor, 84 BPM. A music box on the pier, plucked strings for the reason, a held breath on the rehook, a few slow notes at the end.
BEAT = 60 / 84
CH = {"Dm": ["D", "F", "A"], "Dm9": ["D", "F", "A", "E"], "Bb": ["Bb", "D", "F"], "Bb7": ["Bb", "D", "F", "A"], "F": ["F", "A", "C"], "C": ["C", "E", "G"], "Gm": ["G", "Bb", "D"], "A": ["A", "C#", "E"], "As": ["A", "D", "E"]}
ROOT = {"Dm": "D2", "Dm9": "D2", "Bb": "Bb1", "Bb7": "Bb1", "F": "F2", "C": "C2", "Gm": "G1", "A": "A1", "As": "A1"}
PROG = [(0, "F"), (T["friends"], "C"), (T["sounds"], "Dm"), (T["like1"], "Bb"), (T["same2"], "Gm"), (T["trade2"], "As"), (T["why"] + 0.4, "Dm"), (T["n39"], "Bb"), (T["personal"], "F"),
        (T["b5"], "C"), (T["same5"], "Dm9"), (T["astro"], "Bb7"), (T["b6"], "F"), (T["n43"], "C"), (T["b7"], "Gm"), (T["big"], "A"), (T["rehook"], "As"), (T["down8"], "A"),
        (T["b9"], "Dm"), (T["b10"], "Bb"), (T["n68"], "Gm"), (T["b11"], "A"), (T["n48"], "Dm"), (T["b12"], "F"), (T["one2"], "C"),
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
    d = t1 - t0; lvl = 0.8 if t0 >= T["b13"] - 0.1 else 0.55 if T["rehook"] <= t0 < T["b9"] else 1.0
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
arp(0.0, T["turn"] - 0.1, BEAT / 2, [0, 2, 4, 5, 4, 2, 3, 1], 4, 0.32, kalimba)                    # the pier: a music box (the carousel)
arp(T["same2"] + 0.3, T["why"] - 0.1, BEAT, [0, 2, 1, 3], 3, 0.34)                                  # the turn: slower, lower
arp(T["why"] + 0.5, T["b7"] - 0.15, BEAT / 2, [0, 2, 3, 2, 4, 3, 2, 1], 3, 0.36)                    # the class and its readings
drums(T["n39"], T["b7"] - 0.2, 0.2)
arp(T["b7"] + 0.3, T["rehook"] - 0.15, BEAT / 2, [0, 2, 4, 2, 3, 5, 4, 2], 3, 0.38)                 # the market call (the music holds its breath on the rehook)
drums(T["b7"] + 0.3, T["rehook"] - 0.2, 0.24)
arp(T["b9"] + 0.4, T["b12"] - 0.3, BEAT, [0, 2, 1, 3], 3, 0.33)                                     # the study: steady
drums(T["b10"], T["b12"] - 0.3, 0.16)
arp(T["b12"] + 0.2, T["b13"] - 0.5, BEAT, [5, 3, 4, 2], 4, 0.22, kalimba)                            # one reading, one call
MEL = ["A4", None, "F4", "D4", None, "F4", "E4", None, "D4", None, None, "A3"]                        # the last line: a few slow notes, then quiet
for k, n in enumerate(MEL):
    if n: mus(kalimba(hz(n) * 2, 2.2), T["b13"] + 0.3 + k * BEAT, 0.15, 0.22)
t = np.arange(N) / SR; fo = np.minimum(1, (DUR - t) / 1.6) ** 1.2
for ch in MUS: ch *= fo

# ───────── sound effects
cues = []
def cue(name, t): cues.append((round(t, 2), name))
sfx(thud(85, 42, 0.42), 0.0, 0, db(-24)); sfx(ding([698.5, 880, 1046.5], 1.3), 0.0, 0, db(-26)); cue("first frame", 0.0)
sfx(waves(DUR), 0.0, 0, db(-31)); cue("the sea under the pier", 0.0)
sfx(murmur(T["why"] + 0.5), 0.0, 0, db(-37)); sfx(murmur(T["b9"] - T["same5"]), T["same5"], 0, db(-39))
for tg, pan in ((0.7, -0.5), (5.2, 0.6), (12.9, -0.3), (23.4, 0.5), (33.6, -0.6)): sfx(gull(0.42, rng.uniform(1700, 2100)), tg, pan, db(-30)); sfx(gull(0.3, rng.uniform(1900, 2300)), tg + 0.5, pan * 0.7, db(-33))
cue("gulls", 0.7)
# frame 0: your card is already coming out of the machine
sfx(whirr(0.45), 0.0, 0.2, db(-30)); sfx(whoosh(0.5, 900, 3600), 0.05, 0.1, db(-30)); sfx(tick(2600, 0.02, 0.4), 0.55, 0.1, db(-27)); cue("your card flies out", 0.0)
# beat2: a card for everyone in line
sfx(whirr(0.9), T["beat2"] - 0.1, 0.2, db(-28)); cue("the machine shoots cards down the line", T["beat2"])
for k, ta in enumerate(CU["fly"]): sfx(whoosh(0.5, 800, 3400), ta - 0.5, -0.3 + k * 0.08, db(-31)); sfx(tick(2400 + k * 70, 0.02, 0.4), ta, -0.3 + k * 0.08, db(-28))
sfx(blip(784, 0.14, 0.15), T["sounds"], 0.1, db(-25)); sfx(blip(880, 0.14, 0.15), T["like1"], -0.1, db(-25)); cue("so me, so me", T["sounds"])
# the turn: a low hit, the sign flips, the board rises, its candles pop
sfx(thud(64, 32, 0.6), T["same2"] + 0.05, 0, db(-18)); sfx(whoosh(0.7, 300, 2800), T["same2"] - 0.1, 0, db(-23)); sfx(tick(900, 0.05, 0.7), T["same2"] + 0.12, 0, db(-24)); cue("the turn: MARKET CALL", T["same2"])
for k in range(12): sfx(blip(523.3 * 2 ** ((k % 6) * 2 / 12), 0.07), T["same2"] + 0.35 + k * 0.07, -0.3 + k * 0.05, db(-29))
sfx(whoosh(0.6, 400, 3200), T["why"] + 0.1, 0, db(-25)); cue("up over the pier", T["why"] + 0.4)
sfx(blip(659.3, 0.12), T["psych"], 0, db(-27))
for k, tj in enumerate(CU["joins"]): sfx(tick(1800 + (k % 8) * 120, 0.016, 0.45), tj, 0.7 * np.sin(k * 1.3), db(-31))
sfx(ding([698.5, 1046.5], 0.9), T["n39"] + 1.0, 0, db(-26)); cue("39 in line", T["n39"])
for k in range(39): sfx(tick(3000, 0.012, 0.7), T["personal"] + 0.02 * k, 0.6 * np.sin(k), db(-33))
cue("a sealed reading each", T["personal"])
for k in range(39): sfx(tick(2200, 0.014, 0.6), T["same5"] + 0.02 * k, 0.6 * np.sin(k * 0.7), db(-32))
sfx(thud(90, 45, 0.35), T["same5"] + 0.35, 0, db(-20)); sfx(slap(), T["same5"] + 0.35, 0, db(-24)); sfx(ding([587.3, 880], 1.0), T["same5"] + 0.4, 0, db(-25)); cue("x39: the same text", T["same5"] + 0.35)
for k, n in enumerate(["C6", "E6", "G6", "C7"]): sfx(kalimba(hz(n), 0.9), T["astro"] + k * 0.08, 0.3 * np.sin(k), db(-30))
cue("an astrology book", T["astro"])
for k in range(5): sfx(blip(659.3 * 2 ** (k * 2 / 12), 0.1), T["n43"] + k * 0.17, -0.4 + k * 0.2, db(-27))
sfx(ding([784, 1174.7], 1.0), T["n43"] + 0.85, 0, db(-25)); cue("4.3 out of 5", T["n43"])
sfx(whoosh(0.6, 500, 3000), T["read"], 0, db(-25)); sfx(whirr(0.55), T["big"] - 0.35, 0.1, db(-27)); sfx(tick(2600, 0.02, 0.4), T["big"] - 0.02, 0, db(-26)); sfx(ding([880, 1318.5], 0.8), T["big"], 0, db(-27)); cue("the market call prints", T["big"])
# the rehook: the music holds its breath; up, CALLED IT; down, CALLED IT
sfx(thud(64, 32, 0.6), T["rehook"] + 0.02, 0, db(-21)); sfx(whoosh(0.5, 300, 2400), T["rehook"] + 0.1, 0, db(-27)); cue("rehook", T["rehook"])
for k in range(7): sfx(blip(392 * 2 ** (k * 2 / 12), 0.08), T["up8"] + k * 0.107, 0.1, db(-27))
sfx(slap(), T["called1"], -0.15, db(-22)); sfx(thud(100, 50, 0.3), T["called1"], -0.15, db(-21)); sfx(ding([784, 1174.7], 0.7), T["called1"] + 0.02, -0.15, db(-26)); cue("CALLED IT (up)", T["called1"])
for k in range(7): sfx(blip(784 * 2 ** (-k * 2 / 12), 0.08), T["down8"] + k * 0.107, -0.1, db(-27))
sfx(slap(), T["called2"], 0.15, db(-22)); sfx(thud(100, 50, 0.3), T["called2"], 0.15, db(-21)); sfx(ding([784, 1174.7], 0.7), T["called2"] + 0.02, 0.15, db(-26)); cue("CALLED IT (down)", T["called2"])
sfx(whoosh(0.6, 500, 2800), T["b9"] + 0.2, 0, db(-26)); sfx(whoosh(0.3, 1200, 4000), T["call9"], 0.1, db(-28)); cue("a call that can be wrong", T["call9"])
sfx(whoosh(0.5, 400, 2600), T["study"] - 0.05, 0, db(-27))
for tc, ok in CU["calls"]: sfx(tick(2700, 0.014, 0.35) if ok else blip(262, 0.05, -0.1), tc, 0.5 * np.sin(tc * 7), db(-31 if ok else -30))
cue("100 calls, call by call", CU["calls"][0][0])
sfx(ding([587.3, 880, 1174.7], 1.2), T["n48"], 0, db(-23)); sfx(whoosh(0.6, 400, 2000), T["n48"] + 0.25, 0, db(-29)); cue("48%", T["n48"])
sfx(blip(698.5, 0.12), T["one1"], 0, db(-27))
for k in range(39): sfx(tick(2900, 0.012, 0.5), T["n39b"] + k * 0.018, 0.5 * np.sin(k), db(-33))
sfx(blip(784, 0.12), T["one2"], 0, db(-27))
for k in range(3): sfx(ding([[880, 1318.5], [987.8, 1480], [1174.7, 1760]][k], 0.6), T["every"] - 0.05 + k * 0.17, -0.3 + k * 0.3, db(-27))
cue("one call fits every chart", T["every"])
sfx(noise_bed(DUR - T["b13"], 150, 700, 0.1, 0.6, 1.5), T["b13"], 0, db(-37)); cue("dusk", T["b13"])
for k, n in enumerate(["E6", "A6", "C7"]): sfx(kalimba(hz(n), 1.2), T["yourself"] + k * 0.1, 0.2 * (k - 1), db(-30))
cue("your card shows you", T["yourself"])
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
