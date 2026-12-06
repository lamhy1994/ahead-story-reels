# Soundtrack for "Everyone Else Is Winning" (episode 50, turn format): music + sound effects, all synthesized.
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

def beep(f=1760, dur=0.11):                   # the race clock's beep
    n = int(dur * SR); t = np.arange(n) / SR; x = np.sign(np.sin(2 * np.pi * f * t)) * 0.35 + np.sin(2 * np.pi * f * t) * 0.65
    x = signal.sosfilt(signal.butter(2, [600, 6000], btype="band", fs=SR, output="sos"), x); e = np.minimum(1, t / 0.004) * np.minimum(1, (dur - t) / 0.02); return x * e * 0.45
def horn(dur=1.1):                            # the finish horn at 4:00:00 (short, bright, not loud)
    n = int(dur * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for f, a in ((392, 1), (493.9, 0.8), (587.3, 0.6)): x += a * signal.sawtooth(2 * np.pi * f * t + rng.uniform(0, 6))
    x = signal.sosfilt(signal.butter(2, [250, 2600], btype="band", fs=SR, output="sos"), x); e = np.minimum(1, t / 0.03) * np.minimum(1, (dur - t) / 0.35); return x * e * 0.22
def cheer(dur=2.4):                           # a crowd cheer swell
    n = int(dur * SR); t = np.arange(n) / SR; out = []
    for ch in range(2):
        x = signal.sosfilt(signal.butter(2, [350, 3800], btype="band", fs=SR, output="sos"), rng.standard_normal(n))
        am = signal.sosfilt(signal.butter(2, 9, btype="low", fs=SR, output="sos"), np.abs(rng.standard_normal(n))); am = am / (am.max() + 1e-9)
        e = np.minimum(1, t / 0.25) * np.exp(-np.maximum(0, t - 0.6) / (dur / 2.4)); out.append(x * (0.45 + 0.55 * am) * e)
    return out[0], out[1]
def steps(t0, t1, rate, g, pan=0.0):          # running feet on the road
    t = t0; k = 0
    while t < t1:
        sfx(tick(900 + 260 * (k % 3), 0.018, 0.85), t + rng.uniform(-0.02, 0.02), pan + 0.3 * np.sin(k * 1.3), db(g + rng.uniform(-3, 1))); k += 1; t += 1 / rate
def flap(t, g=-27):                           # a flag snapping open
    n = int(0.16 * SR); x = signal.sosfilt(signal.butter(2, [500, 3500], btype="band", fs=SR, output="sos"), rng.standard_normal(n)) * env_exp(n, 0.04, 0.003); sfx(x * 0.7, t, -0.2, db(g))
def pop_(t, f=880, pan=0.0, g=-26):
    sfx(blip(f, 0.09, 0.3), t, pan, db(g)); sfx(tick(2800, 0.015, 0.3), t, pan, db(g - 5))
def flip(t, n=6, pan=0.0, g=-30):            # board digits flipping
    for k in range(n): sfx(tick(2400 + 180 * k, 0.012, 0.35), t + k * 0.035, pan, db(g))

def chatter(dur):                             # a garden party: voices far off, a laugh now and then
    n = int(dur * SR); t = np.arange(n) / SR; out = []
    for ch in range(2):
        x = signal.sosfilt(signal.butter(2, [260, 1900], btype="band", fs=SR, output="sos"), rng.standard_normal(n))
        am = signal.sosfilt(signal.butter(2, 7, btype="low", fs=SR, output="sos"), np.abs(rng.standard_normal(n))); am = am / (am.max() + 1e-9)
        out.append(x * (0.3 + 0.7 * am) * np.minimum(1, t / 0.6) * np.minimum(1, (dur - t) / 1.2))
    return out[0], out[1]
def shimmer(dur=0.9, f0=1800, f1=4200):        # threads lighting up: a soft rising sparkle
    n = int(dur * SR); t = np.arange(n) / SR; f = f0 + (f1 - f0) * (t / dur) ** 0.7
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.5 + 0.5 * np.sin(2 * np.pi * np.cumsum(f * 1.5) / SR)
    return x * np.sin(np.pi * t / dur) ** 1.5 * 0.35

# ───────── music: G major, 104 BPM. A light party groove under the hook, a low hit and a darker chord on the turn, a steady pulse through
# the reason and the study, the feed rising on a lift, the music holds its breath on the rehook, a slow few notes under the last line.
BEAT = 60 / 104
CH = {"G": ["G", "B", "D"], "Gmaj7": ["G", "B", "D", "F#"], "Em": ["E", "G", "B"], "C": ["C", "E", "G"], "Cmaj7": ["C", "E", "G", "B"], "D": ["D", "F#", "A"], "Am": ["A", "C", "E"], "Bm": ["B", "D", "F#"], "Dsus": ["D", "G", "A"], "Em7": ["E", "G", "B", "D"]}
ROOT = {"G": "G1", "Gmaj7": "G1", "Em": "E2", "C": "C2", "Cmaj7": "C2", "D": "D2", "Am": "A1", "Bm": "B1", "Dsus": "D2", "Em7": "E2"}
PROG = [(0, "G"), (T["beat2"], "C"), (T["knows"], "D"), (T["turn"], "Em"), (T["trader"], "Am"), (T["why"] + 0.3, "C"), (T["fifty1"], "G"), (T["lists"], "D"), (T["b5"], "Em"),
        (T["counted"], "C"), (T["facebook"], "G"), (T["nine"], "Bm"), (T["fewer"], "Em"), (T["feed"], "C"), (T["winners"], "D"), (T["losers"], "Am"), (T["rehook"], "Em7"),
        (T["isnt"], "C"), (T["b10"], "Am"), (T["all"], "Em"), (T["just"], "C"), (T["b12"], "Am"), (T["feed12"], "Dsus"), (T["b13"], "Cmaj7"), (T["maybe2"], "Gmaj7"), (T["end"] + 0.4, "Cmaj7"), (DUR, "Cmaj7")]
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
    d = t1 - t0; lvl = 0.8 if t0 >= T["b13"] - 0.1 else 0.55 if T["rehook"] <= t0 < T["isnt"] else 1.0
    fr = [hz(f"{n}{3 if n in ('C', 'D', 'E', 'F#') else 2}") * (2 if n in ("G", "A", "B") else 1) for n in CH[c]]
    mus(pad(fr, d), t0 - 0.25, 0, 0.9 * lvl); mus(pad([f * 2 for f in fr[:3]], d, 1.4), t0 - 0.25, 0, 0.28 * lvl); mus(bass(hz(ROOT[c]), d), t0, 0, 0.55 * lvl)
def arp(t0, t1, step, pat, lo, gain, kind=pluck, sw=0.0):
    k = 0; t = t0
    while t < t1 - 0.05:
        ts = tones(chord_at(t + 0.02), lo); f = ts[pat[k % len(pat)] % len(ts)]
        mus(kind(f), t + (sw if k % 2 else 0), 0.35 * np.sin(k * 1.9), gain * (1.0 if k % 2 == 0 else 0.72)); k += 1; t += step
def drums(t0, t1, gain, half=False):
    t = t0; k = 0
    while t < t1 - 0.1:
        b = k % 8
        if b in ((0,) if half else (0, 4)): mus(doum(), t, 0, gain)
        if b in (2, 6): mus(tek(1900), t, -0.2, gain * 0.42)
        if b % 2 == 1: mus(tek(5200), t, 0.3, gain * 0.16)
        k += 1; t += BEAT / 2
arp(0.0, T["turn"] - 0.1, BEAT / 4, [0, 2, 4, 2, 3, 5, 4, 2], 4, 0.24, kalimba, 0.03)              # the party: quick, bright, a little swing
drums(0.0, T["turn"] - 0.15, 0.2)
arp(T["turn"] + 0.2, T["why"] - 0.1, BEAT, [0, 2, 1, 3], 3, 0.34)                                   # the turn: slower, lower
arp(T["why"] + 0.4, T["feed"] - 0.2, BEAT / 2, [0, 2, 3, 2, 4, 3, 2, 1], 3, 0.31)                  # the reason and the study
drums(T["fifty1"], T["b5"] - 0.1, 0.14, True); drums(T["facebook"], T["feed"] - 0.1, 0.12, True)
arp(T["feed"] + 0.1, T["rehook"] - 0.15, BEAT / 4, [0, 2, 4, 2, 3, 5, 4, 2], 4, 0.2, kalimba)       # the feed fills (the music holds its breath on the rehook)
drums(T["feed"], T["rehook"] - 0.2, 0.17)
arp(T["isnt"] + 0.4, T["b12"] - 0.2, BEAT, [0, 2, 1, 3], 3, 0.3)                                    # the two rows: steady
arp(T["b12"] + 0.05, T["b13"] - 0.3, BEAT / 2, [0, 2, 3, 2, 4, 3, 2, 1], 3, 0.26)                  # who stayed home, who lost
MEL = ["B4", None, "G4", "E4", None, "G4", "F#4", None, "D4", None, None, "B3"]                      # the last line: a few slow notes, then quiet
for k, n in enumerate(MEL):
    if n: mus(kalimba(hz(n) * 2, 2.2), T["b13"] + 0.3 + k * BEAT * 1.25, 0.15, 0.22)
t = np.arange(N) / SR; fo = np.minimum(1, (DUR - t) / 1.6) ** 1.2
for ch in MUS: ch *= fo

# ───────── sound effects
cues = []
def cue(name, t): cues.append((round(t, 2), name))
sfx(thud(85, 42, 0.42), 0.0, 0, db(-25)); sfx(ding([587.3, 880, 1174.7], 1.3), 0.0, 0, db(-29)); cue("first frame", 0.0)
sfx(chatter(DUR), 0.0, 0, db(-31)); sfx(noise_bed(DUR, 500, 3000, 0.15, 0.5, 1.0), 0.0, 0, db(-43)); cue("the party murmur", 0.0)
for k in range(int(DUR * 0.83) + 1):                                                                # the kids' ball, every catch
    tc = (k + 1) / 0.83
    if tc < T["b12"]: sfx(tick(900, 0.03, 0.7), tc, 0.5 if k % 2 else -0.3, db(-36))
for k in range(9): sfx(tick(1100 + 120 * (k % 3), 0.018, 0.85), 0.05 + k * 0.15, -0.2, db(-35))      # your footsteps through the gate
cue("you walk in", 0.0)
# beat 2: your three threads, then everybody's
for k, ty in enumerate(CU["yt"]): sfx(blip(784 * 2 ** (k * 4 / 12), 0.16, 0.2), ty, -0.3 + 0.3 * k, db(-25))
sfx(shimmer(1.4, 1600, 4200), CU["ft"][0], 0, db(-26)); cue("the threads light up", T["beat2"])
for k, tt in enumerate([T["knows"], T["knows"] + 0.18, T["knows"] + 0.36]): pop_(tt, 988 + 60 * k, -0.4 + 0.4 * k, -26)
pop_(T["you1"], 659, 0, -25); cue("8 / 7 / 6 friends, you 3", T["knows"])
# the turn: a low hit; the cards come up (a pop each), yours with a sour note
sfx(thud(64, 32, 0.6), T["turn"] - 0.03, 0, db(-18)); cue("the turn", T["turn"])
for k, tc in enumerate(CU["cards"]):
    if k % 2 == 0: pop_(tc, 880 + 40 * (k % 5), -0.6 + 1.2 * (k / len(CU["cards"])), -29)
sfx(blip(311, 0.25, -0.2), T["you2"], 0, db(-25)); cue("cards up, yours red", T["trader"])
sfx(whoosh(0.7, 400, 3000), T["why"] + 0.05, 0, db(-26)); cue("here's why: the popular one", T["why"])
# fifty threads shoot out over the fences
sfx(whoosh(1.2, 300, 4200), T["fifty1"], 0, db(-23))
for k, tf in enumerate(CU["far"]):
    if k % 3 == 0: sfx(tick(2400 + 40 * (k % 9), 0.016, 0.3), tf + 0.3, -0.8 + 1.6 * (k / len(CU["far"])), db(-32))
cue("fifty threads", T["fifty1"])
for k, tl in enumerate(CU["lists"]):
    if k % 2 == 0: sfx(tick(3000 + 25 * k, 0.012, 0.3), tl, -0.6 + 1.2 * (k / 50), db(-33))
sfx(ding([880, 1318.5], 0.8), T["lists"] + 0.1, 0, db(-27)); cue("fifty friend lists", T["turns"])
# counted again and again
for k, tc in enumerate([T["counted"], T["again1"], T["again2"]]): sfx(blip(659.3 * 2 ** (k * 2 / 12), 0.14, 0.2), tc + 0.05, -0.3 + 0.3 * k, db(-24))
cue("counted x1 x2 x3", T["counted"])
# the study: nine dots, then the line
sfx(whoosh(0.5, 600, 2400), T["facebook"] - 0.15, 0, db(-28))
for k, tp in enumerate(CU["pips"]): sfx(tick(2000 + 110 * k, 0.014, 0.3), tp, -0.5 + 0.12 * k, db(-30))
sfx(ding([880, 1318.5, 1760], 1.0), T["ten6"] + 0.1, 0, db(-25)); cue("nine in ten", T["nine"])
# the feed rises; the cards fly up and land as posts; the losers' cards drop
sfx(whoosh(1.0, 250, 2600), T["feed"] - 0.1, 0, db(-23)); sfx(thud(70, 38, 0.5), T["feed"] + 0.5, 0, db(-24)); cue("the screen rises", T["feed"])
for k, (tf, tl) in enumerate(CU["fly"]): sfx(whoosh(0.5, 900, 3200), tf, -0.4 + 0.1 * k, db(-33))
for k, tp in enumerate(CU["posts"]): sfx(blip(1046.5 if k % 2 else 1174.7, 0.09, 0.25), tp, 0.3 * np.sin(k), db(-29 if tp < T["rehook"] else -31))
cue("posts land", CU["posts"][0])
for k, tl in enumerate(CU["lose"]): sfx(blip(392, 0.2, -0.4), tl, -0.5 + 0.2 * k, db(-31))
sfx(whoosh(0.6, 1800, 300), T["quiet"] + 0.2, 0, db(-28)); cue("losers go quiet", T["losers"])
# the rehook: the music holds its breath, a low hit, a rising breath; your red card
sfx(thud(64, 32, 0.6), T["rehook"] + 0.05, 0, db(-21)); sfx(whoosh(1.0, 300, 2400), T["rehook"] + 0.15, 0, db(-27)); cue("rehook", T["rehook"])
sfx(blip(311, 0.3, -0.25), T["behind8"] - 0.3, 0, db(-24)); cue("your red card", T["behind8"])
sfx(thud(90, 45, 0.4), T["isnt"] + 0.25, 0, db(-22)); sfx(ding([587.3, 880], 0.9), T["isnt"] + 0.3, 0, db(-27)); cue("it isn't", T["isnt"])
# two rows of ten: a tick per square, a soft puff for each red square of his that goes dark
for k, ts in enumerate(CU["squares"]): sfx(tick(1500 + 140 * k, 0.016, 0.3), ts, -0.4 + 0.08 * k, db(-28))
cue("ten squares", CU["squares"][0])
sfx(ding([784, 1174.7], 0.8), T["all"] + 0.1, 0, db(-27)); cue("all ten of yours", T["all"])
for k, th in enumerate(CU["hide"]): sfx(puff(0.22), th, 0.2, db(-27))
sfx(ding([880, 1318.5], 0.9), T["wins11"] + 0.05, 0, db(-26)); cue("his: five in five", T["just"])
# who stayed home, who lost; the last card
sfx(whoosh(1.0, 500, 2000), T["b12"] + 0.1, 0, db(-27)); sfx(bell(1174.7), T["stayed"], -0.4, db(-30)); sfx(bell(1318.5), T["stayed"] + 0.2, 0.4, db(-31)); cue("stayed home", T["stayed"])
sfx(whoosh(0.8, 1600, 400), T["feed12"] + 0.1, 0, db(-28)); sfx(thud(80, 40, 0.5), T["lost"] + 0.05, 0, db(-23)); cue("the pile nobody posted", T["lost"])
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
