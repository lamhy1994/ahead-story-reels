# Soundtrack for The Last Race (episode 113; built on episode 79's racecourse sounds). Was: soundtrack for "The Long Shot" (episode 79, turn format): soft music + racecourse sounds, all synthesized.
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

# ───────── music: D minor, 92 BPM. Quick and bright through the race (a galloping figure), a low turn, a groove while the sums run,
# the music holds its breath on the rehook, a few slow notes under the last line.
BEAT = 60 / 92
CH = {"Dm": ["D", "F", "A"], "Dm9": ["D", "F", "A", "E"], "Bb": ["Bb", "D", "F"], "Bb7": ["Bb", "D", "F", "A"], "F": ["F", "A", "C"], "C": ["C", "E", "G"], "Gm": ["G", "Bb", "D"], "A": ["A", "C#", "E"], "As": ["A", "D", "E"]}
ROOT = {"Dm": "D2", "Dm9": "D2", "Bb": "Bb1", "Bb7": "Bb1", "F": "F2", "C": "C2", "Gm": "G1", "A": "A1", "As": "A1"}
PROG = [(0, "Dm9"), (T["bet1"], "Bb7"), (T["turn"], "Gm"), (T["why"], "As"), (T["b4"], "Dm"), (T["raceB"], "Bb"), (T["b5"], "F"), (T["n65"], "C"), (T["b6"], "Bb"), (T["half6"], "A"),
        (T["rehook"], "As"), (T["b8"], "F"), (T["finale"], "C"), (T["b9"], "Dm"), (T["year9"], "Bb"), (T["b10"], "Gm"), (T["right10"], "A"), (T["b11"], "As"), (T["mid"], "F"),
        (T["n365"], "C"), (T["b12"], "Bb"), (T["b13"], "A"), (T["b14"], "Dm9"), (T["maybe2"], "Bb7"), (T["end"] + 0.4, "Dm9"), (DUR, "Dm9")]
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
    d = t1 - t0; lvl = 0.8 if t0 >= T["b14"] - 0.1 else 0.7 if T["rehook"] <= t0 < T["b8"] else 1.0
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
        if gallop:                                                       # a cantering figure: da-da-DUM
            b = k % 3
            if b == 2: mus(doum(), t, 0, gain)
            else: mus(tek(2100 if b else 1800), t, -0.2 if b else 0.2, gain * 0.4)
            k += 1; t += BEAT / 3; continue
        b = k % 8
        if b in (0, 5): mus(doum(), t, 0, gain)
        if b in (2, 3, 6): mus(tek(1900 if b != 3 else 2300), t, 0.25 if b == 3 else -0.2, gain * (0.34 if b == 3 else 0.42))
        k += 1; t += BEAT / 2
arp(0.0, T["turn"] - 0.1, BEAT / 2, [0, 2, 4, 2, 3, 5, 4, 2], 4, 0.3, kalimba)                    # the course: light and quick
drums(0.0, T["turn"] - 0.2, 0.18, gallop=True)
arp(T["turn"] + 0.3, T["why"] - 0.1, BEAT, [0, 2, 1, 3], 3, 0.34)                                 # the turn: slower, lower
arp(T["why"] + 0.5, T["rehook"] - 0.15, BEAT / 2, [0, 2, 3, 2, 4, 3, 2, 1], 3, 0.36)              # the experiment, race after race
drums(T["b4"] + 0.2, T["rehook"] - 0.3, 0.2)
arp(T["b8"] + 0.2, T["b11"] - 0.4, BEAT / 2, [0, 2, 4, 2, 3, 5, 4, 2], 4, 0.3, kalimba)            # the finale, tonight, the wild trade
drums(T["b8"] + 0.2, T["b11"] - 0.5, 0.17)
arp(T["b11"] + 0.4, T["b14"] - 0.5, BEAT, [0, 2, 1, 3], 3, 0.3)                                    # no last race: slower, wider
MEL = ["A4", None, "F4", "D4", None, "F4", "E4", None, "D4", None, None, "A3"]                       # the last lines: a few slow notes, then quiet
for k, n in enumerate(MEL):
    if n: mus(kalimba(hz(n) * 2, 2.2), T["b14"] + 0.3 + k * BEAT, 0.15, 0.22)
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
def hoof(f0=120):                            # one hoof on dirt: a low knock with a little grit
    n = int(0.11 * SR); x = thud(f0, f0 * 0.5, 0.11) * 0.9 + signal.sosfilt(signal.butter(2, [300, 1800], btype="band", fs=SR, output="sos"), rng.standard_normal(n)) * env_exp(n, 0.012, 0.001) * 0.5
    return x
def hooves(t0, t1, n_horses=7, fade_from=None):
    for h in range(n_horses):
        per = 0.62 + 0.02 * h; t = t0 + rng.uniform(0, per)
        while t < t1:
            g = 1.0 if fade_from is None else max(0.0, 1 - (t - fade_from) / max(0.1, t1 - fade_from))
            for off in (0.0, 0.09, 0.21): sfx(hoof(rng.uniform(95, 140)), t + off, rng.uniform(-0.6, 0.6), db(-29) * g * rng.uniform(0.6, 1.0))
            t += per
def rustle(dur=0.35):                        # paper: tickets waved
    n = int(dur * SR); x = signal.sosfilt(signal.butter(2, [1800, 7000], btype="band", fs=SR, output="sos"), rng.standard_normal(n))
    am = np.abs(signal.sosfilt(signal.butter(1, 40, btype="low", fs=SR, output="sos"), rng.standard_normal(n))); am /= am.max() + 1e-9
    return x * am * np.sin(np.pi * np.arange(n) / n) * 0.8
def click(): n = int(0.05 * SR); x = rng.standard_normal(n) * env_exp(n, 0.004, 0.0003); return signal.sosfilt(signal.butter(2, [1500, 9000], btype="band", fs=SR, output="sos"), x) * 1.4
def rise(dur=0.8, f0=300, f1=1200):          # a rising tone
    n = int(dur * SR); tt = np.arange(n) / SR; f = f0 * (f1 / f0) ** (tt / dur); ph = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(ph) + 0.25 * np.sin(2 * ph)) * np.minimum(1, tt / 0.03) * np.minimum(1, (dur - tt) / 0.12) * 0.5
def fall(dur=0.7, f0=880, f1=220): return rise(dur, f0, f1)
def whistle(dur=0.55):                       # a rocket going up: a thin rising whistle with air
    n = int(dur * SR); tt = np.arange(n) / SR; f = 900 * (2600 / 900) ** (tt / dur); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.25
    x += signal.sosfilt(signal.butter(2, [2000, 7000], btype="band", fs=SR, output="sos"), rng.standard_normal(n)) * 0.25
    return x * np.minimum(1, tt / 0.05) * np.minimum(1, (dur - tt) / 0.08)
def boom(): n = int(0.9 * SR); return thud(70, 30, 0.9) * 1.2 + signal.sosfilt(signal.butter(2, 400, btype="low", fs=SR, output="sos"), rng.standard_normal(n)) * env_exp(n, 0.18, 0.002) * 0.8
def crackle(dur=1.2):                        # the sparks fizzing
    n = int(dur * SR); x = np.zeros(n)
    for _ in range(int(dur * 60)):
        i = int(rng.uniform(0, n - 400)); x[i:i + 300] += rng.standard_normal(300) * env_exp(300, 0.0015, 0.0002) * rng.uniform(0.3, 1.0)
    return signal.sosfilt(signal.butter(2, [1500, 9000], btype="band", fs=SR, output="sos"), x) * np.linspace(1, 0.2, n)
sfx(thud(85, 42, 0.42), 0.0, 0, db(-24)); sfx(ding([587.3, 880, 1174.7], 1.3), 0.0, 0, db(-27)); cue("first frame", 0.0)
sfx(murmur(DUR), 0.0, 0, db(-34)); sfx(noise_bed(DUR, 150, 900, 0.07, 0.5, 1.5), 0.0, 0, db(-41)); cue("the racecourse: the stand murmurs", 0.0)
hooves(0.0, T["why"] + 0.3, 7, fade_from=T["turn"]); cue("hooves: the field canters to the start", 0.0)
# beat 2: LAST RACE flashes, the outsider's odds tumble, the stand's tickets go up and fly into the screen
sfx(click(), T["beat2"] - 0.02, 0, db(-21)); sfx(thud(72, 36, 0.5), T["beat2"], 0, db(-20)); sfx(cheer(1.8, 350, 2400), T["beat2"], 0, db(-27)); cue("beat 2: LAST RACE, the odds tumble", T["beat2"])
for k in range(3): sfx(blip(880 - 110 * k, 0.12, -0.1), T["beat2"] + 0.05 + k * 0.35, 0.3, db(-26))       # 40-1, 33-1, 28-1, 25-1
for k in range(8): sfx(rustle(0.3), T["beat2"] + 0.05 + k * 0.15, -0.7 + 0.2 * k, db(-30)); cue("tickets fly into the screen", T["beat2"] + 0.05)
sfx(rustle(0.45), T["bet1"] + 0.05, 0.3, db(-26)); sfx(blip(784, 0.12, 0.2), T["bet1"] + 0.1, 0.3, db(-26)); cue("you raise your ticket", T["bet1"])
# the turn: a low hit; the odds board becomes a chart, tonight 31 Dec; your trade
sfx(thud(64, 32, 0.6), T["turn"] + 0.05, 0, db(-18)); sfx(whoosh(0.7, 300, 2800), T["turn"] - 0.1, 0, db(-23)); cue("the turn", T["turn"])
for k in range(6): sfx(tick(1800 + 160 * k, 0.016, 0.45), T["turn"] + 0.1 + k * 0.08, -0.4 + 0.15 * k, db(-31))
sfx(rise(0.5, 400, 1100), T["trade2"] + 0.02, 0.2, db(-27)); sfx(ding([622.3, 932.3], 0.9), T["trade2"] + 0.2, 0.2, db(-27))
sfx(whoosh(0.6, 400, 3200), T["why"] + 0.1, 0, db(-25)); sfx(ding([392, 587.3], 1.0), T["why"] + 0.3, 0, db(-26)); cue("here's why", T["why"])
# the experiment: race after race lights up; real money; race eight, the last: 65 dots; two more to come: half
sfx(whoosh(0.8, 400, 2400), T["b4"] + 0.05, 0, db(-27)); cue("an experiment", T["b4"])
for k, tr in enumerate(CU["races"]): sfx(blip(523.3 * 2 ** (k * 2 / 12), 0.1), tr + 0.02, -0.5 + 0.13 * k, db(-27 if k < 7 else -24))
cue("race after race", CU["races"][0])
sfx(coin(), T["money4"] + 0.02, -0.2, db(-23)); sfx(coin(), T["money4"] + 0.12, 0.2, db(-24)); cue("real money", T["money4"])
sfx(bell(880), T["last5"] + 0.02, 0, db(-27)); cue("told it was the last", T["last5"])
for k in range(13): sfx(tick(2200 + 60 * k, 0.014, 0.4), T["n65"] + k * 0.062, -0.5 + 0.08 * k, db(-30))
sfx(ding([784, 1174.7], 1.0), T["n65"] + 0.85, 0, db(-25)); cue("65 in 100", T["n65"])
sfx(whoosh(0.5, 500, 2600), T["b6"] + 0.02, 0.3, db(-28)); for_ = [sfx(tick(1900 + 50 * k, 0.014, 0.4), T["half6"] - 0.1 + k * 0.06, 0.3, db(-31)) for k in range(10)]
sfx(blip(392, 0.3, 0.0), T["half6"] + 0.45, 0.3, db(-26)); cue("half", T["half6"])
# the rehook: the music holds its breath; the stand raises its tickets, losers and winners alike
sfx(thud(64, 32, 0.6), T["rehook"] + 0.05, 0, db(-20)); sfx(whoosh(0.6, 300, 2400), T["rehook"] + 0.15, 0, db(-26)); cue("rehook", T["rehook"])
for k in range(5): sfx(rustle(0.4), T["rehook"] + 0.2 + k * 0.2, -0.5 + 0.25 * k, db(-30))
sfx(blip(330, 0.25, -0.1), T["losers"] + 0.02, -0.3, db(-26)); sfx(blip(659.3, 0.25, 0.1), T["winners"] + 0.02, 0.3, db(-25)); sfx(ding([587.3, 880], 1.0), T["too7"], 0, db(-27)); cue("winners did it too", T["winners"])
# the finale: fireworks in daylight, the stand cheers; then midnight over the far straight; then the night show
for k, tf in enumerate(CU["fw"]):
    pan = -0.5 + (k % 5) * 0.25; g = -27 if tf < T["b12"] else -25
    sfx(whistle(0.55), tf - 0.55, pan, db(g - 4)); sfx(boom(), tf, pan, db(g)); sfx(crackle(1.3), tf + 0.12, pan, db(g - 3))
cue("fireworks", CU["fw"][0])
sfx(cheer(2.4, 350, 2200), T["finale"] - 0.1, 0, db(-27)); cue("finale: the stand cheers", T["finale"])
# tonight: the calendar; the wild trade: March, skip; 31 Dec, looks right
sfx(whoosh(0.6, 400, 2600), T["b9"] + 0.05, 0, db(-27)); sfx(bell(1046.5), T["last9"] + 0.02, 0, db(-26)); cue("31 December", T["last9"])
sfx(blip(220, 0.35, -0.1), T["march"] + 0.02, -0.3, db(-25)); sfx(click(), T["march"] + 0.05, -0.3, db(-24)); cue("March: skip", T["march"])
sfx(rise(0.5, 500, 1300), T["right10"] - 0.05, 0.3, db(-26)); sfx(ding([659.3, 987.8], 1.0), T["right10"] + 0.2, 0.3, db(-26)); cue("31 Dec: looks right", T["right10"])
# no last race: the camera runs down the straight; the clock rolls past midnight; 365 days
sfx(whoosh(1.2, 200, 2200), T["b11"] + 0.1, -0.3, db(-24)); cue("down the straight", T["b11"])
sfx(cheer(2.6, 300, 2000), T["mid"] + 0.1, -0.4, db(-30)); cue("midnight", T["mid"])
sfx(ding([523.3, 784, 1046.5], 1.4), T["n365"] + 0.05, 0, db(-25)); cue("365 days", T["n365"])
# the hit: two rows; half pass, you'd pass
sfx(whoosh(0.5, 500, 2600), T["b12"] + 0.05, 0, db(-28)); sfx(blip(587.3, 0.15, 0.0), T["half12"] + 0.02, -0.2, db(-27)); sfx(blip(784, 0.18, 0.1), T["pass13"] + 0.02, 0.2, db(-26)); cue("two races, two days", T["b12"])
# night: the course glows; the last card: a clear bell, a softer one for its second line, a small one for the check
sfx(noise_bed(DUR - T["b14"], 150, 700, 0.1, 0.6, 1.5), T["b14"], 0, db(-37)); cue("night", T["b14"])
sfx(ding([587.3, 880, 1174.7], 1.6), T["maybe1"] - 0.05, 0, db(-23)); sfx(ding([523.3, 784], 1.4), T["maybe2"] - 0.1, 0, db(-25)); sfx(ding([784, 1174.7], 1.2), T["use"], 0, db(-27)); cue("last card", T["maybe1"])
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
