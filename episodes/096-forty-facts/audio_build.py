# Soundtrack for "Forty Facts" (episode 96, turn format): soft music + racecourse sounds, all synthesized.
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

# ───────── music: D minor, 92 BPM. Light and quick while the course waits for the off, a low hit on the turn, a steady groove while the
# experts' stack grows, the music holds its breath on the rehook (only the hooves), a groove again as the screens rise, a few slow notes under the last line.
BEAT = 60 / 92
CH = {"Dm": ["D", "F", "A"], "Dm9": ["D", "F", "A", "E"], "Bb": ["Bb", "D", "F"], "Bb7": ["Bb", "D", "F", "A"], "F": ["F", "A", "C"], "C": ["C", "E", "G"], "Gm": ["G", "Bb", "D"], "A": ["A", "C#", "E"], "As": ["A", "D", "E"]}
ROOT = {"Dm": "D2", "Dm9": "D2", "Bb": "Bb1", "Bb7": "Bb1", "F": "F2", "C": "C2", "Gm": "G1", "A": "A1", "As": "A1"}
PROG = [(0, "Dm9"), (T["homework"], "Bb7"), (T["turn"], "Gm"), (T["why"], "As"), (T["b4"], "Dm"), (T["facts4"], "Bb"), (T["b5"], "F"), (T["forty5"], "C"),
        (T["b6"], "Gm"), (T["ahead"], "A"), (T["rehook"], "As"), (T["b8"], "Dm"), (T["online8"], "Bb"), (T["b9"], "F"), (T["b10"], "C"), (T["trailed"], "A"),
        (T["b11"], "Gm"), (T["fortyB"], "A"), (T["b12"], "Dm9"), (T["maybe2"], "Bb7"), (T["end"] + 0.4, "Dm9"), (DUR, "Dm9")]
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
    d = t1 - t0; lvl = 0.8 if t0 >= T["b12"] - 0.1 else 0.55 if T["rehook"] <= t0 < T["b8"] else 1.0
    fr = [hz(f"{n}{3 if n in ('D', 'E', 'F', 'C', 'C#') else 2}") * (2 if n in ("G", "A", "Bb") else 1) for n in CH[c]]
    mus(pad(fr, d), t0 - 0.25, 0, 0.9 * lvl); mus(pad([f * 2 for f in fr[:3]], d, 1.4), t0 - 0.25, 0, 0.28 * lvl); mus(bass(hz(ROOT[c]), d), t0, 0, 0.55 * lvl)
def arp(t0, t1, step, pat, lo, gain, kind=pluck, sw=0.0):
    k = 0; t = t0
    while t < t1 - 0.05:
        ts = tones(chord_at(t + 0.02), lo); f = ts[pat[k % len(pat)] % len(ts)]
        mus(kind(f), t + (sw if k % 2 else 0), 0.35 * np.sin(k * 1.9), gain * (1.0 if k % 2 == 0 else 0.72)); k += 1; t += step
def drums(t0, t1, gain, gallop=False):
    t = t0; k = 0
    while t < t1 - 0.1:
        if gallop:
            b = k % 3
            if b == 2: mus(doum(), t, 0, gain)
            else: mus(tek(2100 if b else 1800), t, -0.2 if b else 0.2, gain * 0.4)
            k += 1; t += BEAT / 3; continue
        b = k % 8
        if b in (0, 5): mus(doum(), t, 0, gain)
        if b in (2, 3, 6): mus(tek(1900 if b != 3 else 2300), t, 0.25 if b == 3 else -0.2, gain * (0.34 if b == 3 else 0.42))
        k += 1; t += BEAT / 2
arp(0.0, T["turn"] - 0.1, BEAT / 2, [0, 2, 4, 2, 3, 5, 4, 2], 4, 0.3, kalimba)                    # waiting for the off: light and quick
drums(0.0, T["turn"] - 0.2, 0.16)
arp(T["turn"] + 0.3, T["why"] - 0.1, BEAT, [0, 2, 1, 3], 3, 0.34)                                 # the turn: slower, lower
arp(T["why"] + 0.5, T["rehook"] - 0.15, BEAT / 2, [0, 2, 3, 2, 4, 3, 2, 1], 3, 0.36)              # the experiment: the stack, the panel
drums(T["b4"] + 0.2, T["rehook"] - 0.3, 0.2)
drums(T["rehook"] + 0.4, T["b8"] - 0.1, 0.22, gallop=True)                                         # the race: a galloping figure under the hooves
arp(T["b8"] + 0.3, T["b12"] - 0.4, BEAT / 2, [0, 2, 1, 3, 2, 4, 3, 1], 3, 0.36)                   # online: the screens, the bars
drums(T["b8"] + 0.3, T["b12"] - 0.5, 0.17)
MEL = ["A4", None, "F4", "D4", None, "F4", "E4", None, "D4", None, None, "A3"]                       # the last line: a few slow notes, then quiet
for k, n in enumerate(MEL):
    if n: mus(kalimba(hz(n) * 2, 2.2), T["b12"] + 0.3 + k * BEAT, 0.15, 0.22)
t = np.arange(N) / SR; fo = np.minimum(1, (DUR - t) / 1.6) ** 1.2
for ch in MUS: ch *= fo

# ───────── sound effects
cues = []
def cue(name, t): cues.append((round(t, 2), name))
def cheer(dur=1.6, lo=400, hi=2200):         # a crowd's roar
    n = int(dur * SR); tt = np.arange(n) / SR; out = []
    for ch in range(2):
        x = signal.sosfilt(signal.butter(2, [lo, hi], btype="band", fs=SR, output="sos"), rng.standard_normal(n)); f = np.sin(np.pi * tt / dur) ** 1.2
        out.append(x * f)
    return out[0], out[1]
def roar_build(dur=1.6):                     # the stand urging the field on: rising into the finish
    n = int(dur * SR); tt = np.arange(n) / SR; out = []
    for ch in range(2):
        x = signal.sosfilt(signal.butter(2, [300, 2400], btype="band", fs=SR, output="sos"), rng.standard_normal(n)); out.append(x * (0.35 + 0.65 * (tt / dur) ** 1.5))
    return out[0], out[1]
def hoof(f0=120):                            # one hoof on dirt: a low knock with a little grit
    n = int(0.11 * SR); x = thud(f0, f0 * 0.5, 0.11) * 0.9 + signal.sosfilt(signal.butter(2, [300, 1800], btype="band", fs=SR, output="sos"), rng.standard_normal(n)) * env_exp(n, 0.012, 0.001) * 0.5
    return x
def hooves(t0, t1, n_horses=7, fade_from=None):
    for h in range(n_horses):
        per = 0.43 + 0.02 * h; t = t0 + rng.uniform(0, per)
        while t < t1:
            g = 1.0 if fade_from is None else max(0.0, 1 - (t - fade_from) / max(0.1, t1 - fade_from))
            for off in (0.0, 0.065, 0.17, 0.235): sfx(hoof(rng.uniform(95, 140)), t + off, rng.uniform(-0.6, 0.6), db(-27) * g * rng.uniform(0.6, 1.0))
            t += per
def rustle(dur=0.35):                        # paper: torn tickets, a ticket waved
    n = int(dur * SR); x = signal.sosfilt(signal.butter(2, [1800, 7000], btype="band", fs=SR, output="sos"), rng.standard_normal(n))
    am = np.abs(signal.sosfilt(signal.butter(1, 40, btype="low", fs=SR, output="sos"), rng.standard_normal(n))); am /= am.max() + 1e-9
    return x * am * np.sin(np.pi * np.arange(n) / n) * 0.8
def click(): n = int(0.05 * SR); x = rng.standard_normal(n) * env_exp(n, 0.004, 0.0003); return signal.sosfilt(signal.butter(2, [1500, 9000], btype="band", fs=SR, output="sos"), x) * 1.4
def rise(dur=0.8, f0=300, f1=1200):          # a rising tone (the candle jumps, the bar grows)
    n = int(dur * SR); tt = np.arange(n) / SR; f = f0 * (f1 / f0) ** (tt / dur); ph = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(ph) + 0.25 * np.sin(2 * ph)) * np.minimum(1, tt / 0.03) * np.minimum(1, (dur - tt) / 0.12) * 0.5
def fall(dur=0.7, f0=880, f1=220): return rise(dur, f0, f1)
def page(dur=0.12):                         # one sheet landing on the stack: a soft slap
    n = int(dur * SR); x = signal.sosfilt(signal.butter(2, [700, 5200], btype="band", fs=SR, output="sos"), rng.standard_normal(n)) * env_exp(n, 0.018, 0.0008)
    return x * 0.9 + thud(150, 90, dur) * 0.25
def ring(dur=0.9):                           # an old desk phone's bell
    n = int(dur * SR); tt = np.arange(n) / SR; am = (np.sin(2 * np.pi * 22 * tt) > 0).astype(float) * 0.6 + 0.4
    x = (np.sin(2 * np.pi * 1180 * tt) + 0.6 * np.sin(2 * np.pi * 1520 * tt)) * am * np.minimum(1, tt / 0.01) * np.minimum(1, (dur - tt) / 0.08); return x * 0.35
def beep(f=1320, dur=0.07): return blip(f, dur, 0.0, 0.1)
sfx(thud(85, 42, 0.42), 0.0, 0, db(-24)); sfx(ding([587.3, 880, 1174.7], 1.3), 0.0, 0, db(-27)); cue("first frame", 0.0)
sfx(murmur(DUR), 0.0, 0, db(-34)); sfx(noise_bed(DUR, 150, 900, 0.07, 0.5, 1.5), 0.0, 0, db(-41)); cue("the racecourse: the stand murmurs", 0.0)
hooves(0.0, 6.5, 7, fade_from=2.0); cue("the field canters past to the start", 0.0)
for k in range(6): sfx(tick(2600, 0.02, 0.3), 0.15 + k * 1.0, 0.2, db(-32)); cue("the clock ticks down", 0.15)
# beat 2: the whole stand raises its form guides; the screen floods with facts
sfx(whoosh(0.7, 500, 4200), T["beat2"] - 0.1, 0, db(-25)); cue("beat 2: form guides up", T["beat2"])
for k in range(10): sfx(rustle(0.3 + 0.08 * (k % 3)), T["beat2"] + k * 0.11, -0.7 + 0.15 * k, db(-29))
for k in range(12): sfx(tick(2200 + 120 * (k % 5), 0.014, 0.4), T["beat2"] + 0.15 + k * 0.1, 0.4 * np.sin(k), db(-33)); cue("facts flood the screen", T["beat2"] + 0.15)
sfx(murmur(2.0), T["beat2"], 0, db(-31))
# the turn: a low hit; the screen becomes a trading screen; lines pile on; TOO MUCH?
sfx(thud(64, 32, 0.6), T["turn"] + 0.05, 0, db(-18)); sfx(whoosh(0.7, 300, 2800), T["turn"] - 0.1, 0, db(-23)); cue("the turn", T["turn"])
for k in range(9): sfx(blip(500 + 90 * k, 0.08, 0.1), T["screen2"] + k * 0.12, -0.4 + 0.1 * k, db(-31)); cue("indicator lines pile on", T["screen2"])
sfx(blip(330, 0.3, 0.2), T["problem"] + 0.02, 0, db(-24)); cue("too much?", T["problem"])
sfx(whoosh(0.6, 400, 3200), T["why"] + 0.1, 0, db(-25)); sfx(ding([392, 587.3], 1.0), T["why"] + 0.3, 0, db(-26)); cue("here's why", T["why"])
# the experts raise their papers; the same 40 races, four picks
sfx(whoosh(0.9, 300, 2400), T["b4"] + 0.05, 0, db(-26)); for_k = None
for k in range(8): sfx(rustle(0.25), T["experts"] + k * 0.06, -0.5 + 0.14 * k, db(-30)); cue("the eight experts", T["experts"])
for k in range(4): sfx(tick(2000 + 200 * k, 0.02, 0.3), T["four"] + 0.05 + k * 0.12, 0, db(-29)); cue("picked four times", T["four"])
# the stack: 5, 10, 20, 40 sheets land
for tb, n in zip(CU["sheets"], (5, 5, 10, 20)):
    for j in range(n): sfx(page(), tb + 0.18 + j * (0.025 if n < 20 else 0.012), -0.2 + 0.02 * j, db(-28 + (3 if j == 0 else 0)))
    sfx(blip(660 if n < 20 else 880, 0.1, 0.1), tb + 0.05, 0.1, db(-28))
cue("sheets land on the stack", CU["sheets"][0])
sfx(blip(440, 0.25, 0.0), T["flat"] + 0.02, 0, db(-26)); cue("winners: flat", T["flat"])
sfx(rise(1.2, 330, 1100), T["confidence"] + 0.02, 0.2, db(-26)); sfx(ding([698.5, 1046.5], 0.9), T["ahead"] + 0.1, 0.2, db(-27)); cue("confidence climbs past", T["confidence"])
# the rehook: the music holds its breath; the race thunders past; the sheets blow away
sfx(thud(64, 32, 0.6), T["rehook"] + 0.05, 0, db(-20)); sfx(whoosh(0.9, 300, 2400), T["rehook"] + 0.2, 0, db(-25)); cue("rehook: the whip pan", T["rehook"])
sfx(roar_build(CU["pass"] - T["rehook"] + 0.2), T["rehook"], 0.1, db(-27)); hooves(T["rehook"] + 0.4, T["b8"] + 0.9, 7, fade_from=CU["pass"] + 0.3); cue("the field thunders down the straight", T["rehook"] + 0.4)
sfx(cheer(2.6, 350, 2600), CU["pass"] - 0.1, 0, db(-24)); sfx(whoosh(1.0, 400, 4200), CU["blow"], -0.2, db(-23)); cue("the field passes you", CU["pass"])
for k in range(12): sfx(rustle(0.3 + 0.1 * (k % 3)), CU["blow"] + k * 0.09, -0.6 + 0.1 * k, db(-27)); cue("the forty sheets blow away", CU["blow"])
sfx(whoosh(0.9, 300, 2600), T["b8"] + 0.05, 0, db(-26)); cue("the crane over the course", T["b8"])
# phoning a broker: a red desk phone pops up and rings; online: forty screens rise one by one; more trades
sfx(blip(523.3, 0.12, 0.2), T["phoning"] - 0.1, 0.3, db(-26)); sfx(ring(0.9), T["broker"], 0.3, db(-26)); cue("the desk phone rings", T["broker"])
sfx(whoosh(0.6, 400, 3000), T["online8"] - 0.05, 0.1, db(-26)); cue("online: the screens rise", T["online8"])
for k, tw in enumerate(CU["wall"]): sfx(beep(1100 + 70 * (k % 5), 0.06), tw + 0.02, -0.5 + 0.08 * k, db(-30))
for k in range(8): sfx(click(), T["traded"] + k * 0.1, 0.4 * np.sin(k * 2), db(-27)); cue("more trades", T["traded"])
# the panel: +2% on the phone, -3% online
sfx(whoosh(0.6, 400, 2400), T["beat"] - 0.15, 0, db(-27)); sfx(rise(0.5, 400, 1000), T["p2"] - 0.05, -0.2, db(-26)); sfx(ding([659.3, 987.8], 0.9), T["p2"] + 0.3, -0.2, db(-28)); cue("+2% a year", T["p2"])
sfx(fall(0.7, 700, 200), T["p3"] - 0.05, 0.2, db(-24)); sfx(thud(80, 38, 0.5), T["p3"] + 0.1, 0.2, db(-21)); cue("-3% a year", T["p3"])
# forty facts, forty charts: the sheets fly back; the tags land
for k in range(10): sfx(rustle(0.22), CU["back"] + k * 0.05, -0.4 + 0.08 * k, db(-30)); cue("the forty sheets fly back", CU["back"])
sfx(blip(784, 0.12, 0.1), T["fortyA"] + 0.02, -0.2, db(-27)); sfx(blip(988, 0.12, 0.1), T["fortyB"] + 0.02, 0.2, db(-27)); cue("40 facts, 40 charts", T["fortyA"])
# sunset: the screens go dark one by one; the last card: a clear bell, a softer one for its second line, a small one for the check
sfx(noise_bed(DUR - T["b12"], 150, 700, 0.1, 0.6, 1.5), T["b12"], 0, db(-37)); cue("sunset", T["b12"])
for k in range(8): sfx(blip(300 - 15 * k, 0.09, -0.3), T["b12"] + 0.7 + k * 0.3, 0.3 * np.sin(k), db(-33)); cue("screens go dark", T["b12"] + 0.7)
sfx(ding([587.3, 880, 1174.7], 1.6), T["maybe1"] + 0.05, 0, db(-23)); sfx(ding([523.3, 784], 1.4), T["maybe2"] - 0.05, 0, db(-25)); sfx(ding([784, 1174.7], 1.2), T["use"], 0, db(-27)); cue("last card", T["maybe1"])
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
