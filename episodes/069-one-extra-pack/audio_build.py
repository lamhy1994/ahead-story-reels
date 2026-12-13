# Soundtrack for "One Extra Pack" (episode 69, turn format): a supermarket aisle in March 2020, then a crypto dollar on the same shelf; soft music + sound effects, all synthesized.
# Reads audio/cues.json (exported from the scene) so every sound sits on the picture.
import json, numpy as np, soundfile as sf
from scipy import signal
SR = 48000
CU = json.load(open("audio/cues.json")); T = CU["T"]; DUR = CU["DUR"]; N = int(DUR * SR)
OPEN = CU.get("open", {}); ARM = CU.get("arm", "K")          # the opening from the hook lab and the CTA arm (scene.js exports them)
rng = np.random.default_rng(6913)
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


def steps(dur, rate=6.0, f=900):            # quick footsteps (a crowd hurrying in, or running out)
    n = int(dur * SR); out = np.zeros(n); k = 0.0
    while k < dur - 0.05:
        i = int(k * SR); m = int(0.05 * SR); x = signal.sosfilt(signal.butter(2, [f * 0.5, f * 2.2], btype="band", fs=SR, output="sos"), rng.standard_normal(m)) * env_exp(m, 0.012, 0.001)
        out[i:i + m] += x[:max(0, min(m, n - i))] * rng.uniform(0.6, 1.0); k += 1 / rate * rng.uniform(0.7, 1.3)
    return out
def rustle(dur=0.22):                        # a pack of toilet paper: a soft plastic crinkle
    n = int(dur * SR); x = signal.sosfilt(signal.butter(2, [1800, 7000], btype="band", fs=SR, output="sos"), rng.standard_normal(n)); am = (rng.random(n) < 0.08).astype(float); am = signal.sosfilt(signal.butter(1, 400, btype="low", fs=SR, output="sos"), am) * 30
    return x * np.clip(am, 0, 1.4) * env_exp(n, dur / 2.5, 0.004) * 0.9
def clunk():
    a = thud(140, 70, 0.16) * 0.7; k = tek(1200) * 0.4; a[:len(k)] += k; return a
def beep(f=1850, dur=0.09): n = int(dur * SR); t = np.arange(n) / SR; return np.sign(np.sin(2 * np.pi * f * t)) * 0.25 * env_exp(n, dur / 1.5, 0.002)

# ───────── music: C major in the shop (a light market tune), A minor after the turn, a held breath on the rehook, a few slow notes at the end. 96 BPM.
BEAT = 60 / 96
CH = {"C": ["C", "E", "G"], "G": ["G", "B", "D"], "Am": ["A", "C", "E"], "F": ["F", "A", "C"], "Dm": ["D", "F", "A"], "E": ["E", "G#", "B"], "Am9": ["A", "C", "E", "B"], "Fmaj7": ["F", "A", "C", "E"], "Esus": ["E", "A", "B"]}
ROOT = {"C": "C2", "G": "G1", "Am": "A1", "F": "F2", "Dm": "D2", "E": "E2", "Am9": "A1", "Fmaj7": "F2", "Esus": "E2"}
PROG = [(0, "C"), (T["hoarders"], "Am"), (T["you1"], "F"), (T["turn"], "Dm"), (T["n12a"], "E"), (T["how"] + 0.3, "Am"), (T["factories"], "C"), (T["shops"], "G"), (T["b5"], "C"),
        (T["pack5"], "F"), (T["sales"], "G"), (T["n845"], "C"), (T["b6"], "Am"), (T["next6"], "F"), (T["two"], "G"), (T["b7"], "Fmaj7"), (T["terra"], "C"), (T["always"], "G"),
        (T["rehook"], "Esus"), (T["n99"], "E"), (T["b9"], "Am"), (T["ran"], "Dm"), (T["worth"], "E"), (T["b11"], "Am"), (T["b12"], "F"), (T["one12b"], "C"),
        (T["b13"], "Am9"), (T["maybe2"], "Fmaj7"), (T["end"] + 0.4, "Am9"), (DUR, "Am9")]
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
    d = t1 - t0; lvl = 0.8 if t0 >= T["b13"] - 0.1 else 0.5 if T["rehook"] <= t0 < T["b9"] else 1.0
    fr = [hz(f"{n}{3 if n in ('C', 'D', 'E', 'F') else 2}") * (2 if n in ("G", "G#", "A", "B") else 1) for n in CH[c]]
    mus(pad(fr, d), t0 - 0.25, 0, 0.85 * lvl); mus(pad([f * 2 for f in fr[:3]], d, 1.4), t0 - 0.25, 0, 0.26 * lvl); mus(bass(hz(ROOT[c]), d), t0, 0, 0.55 * lvl)
def arp(t0, t1, step, pat, lo, gain, kind=pluck, sw=0.0):
    k = 0; t = t0
    while t < t1 - 0.05:
        ts = tones(chord_at(t + 0.02), lo); f = ts[pat[k % len(pat)] % len(ts)]
        mus(kind(f), t + (sw if k % 2 else 0), 0.35 * np.sin(k * 1.9), gain * (1.0 if k % 2 == 0 else 0.72)); k += 1; t += step
def drums(t0, t1, gain, busy=False):
    t = t0; k = 0
    while t < t1 - 0.1:
        b = k % 8
        if b in ((0, 3, 5) if busy else (0, 5)): mus(doum(), t, 0, gain)
        if b in (2, 6) or (busy and b in (1, 7)): mus(tek(1900 if b != 3 else 2300), t, 0.25 if b % 2 else -0.2, gain * 0.42)
        k += 1; t += BEAT / 2
arp(0.0, T["turn"] - 0.1, BEAT / 2, [0, 2, 4, 5, 4, 2, 3, 1], 4, 0.3, kalimba)                      # the shop: a light tune
drums(0.0, T["turn"] - 0.2, 0.16)
arp(T["turn"] + 0.2, T["how"] - 0.1, BEAT, [0, 2, 1, 3], 3, 0.32)                                     # the turn: slower, lower
arp(T["how"] + 0.4, T["b5"] - 0.1, BEAT / 2, [0, 2, 3, 2, 4, 3, 2, 1], 3, 0.33)                      # the factories, the shelf
arp(T["b5"], T["b7"] - 0.15, BEAT / 2, [0, 2, 4, 2, 3, 5, 4, 2], 4, 0.33, kalimba)                   # the crowd
drums(T["b5"], T["b7"] - 0.2, 0.22, True)
arp(T["b7"] + 0.2, T["rehook"] - 0.15, BEAT, [0, 2, 1, 3, 2, 4], 3, 0.34)                            # the crypto dollar: calm and golden (the music holds its breath on the rehook)
arp(T["b9"] + 0.2, T["b11"] - 0.1, BEAT / 4, [0, 1, 2, 1, 3, 2, 1, 0], 3, 0.3)                       # the run: quick
drums(T["ran"], T["b11"] - 0.1, 0.26, True)
arp(T["b12"] + 0.2, T["b13"] - 0.5, BEAT, [5, 3, 4, 2], 4, 0.22, kalimba)                            # one extra pack, one missing cent
MEL = ["E5", None, "C5", "A4", None, "C5", "B4", None, "A4", None, None, "E4"]                        # the last line: a few slow notes, then quiet
for k, n in enumerate(MEL):
    if n: mus(kalimba(hz(n), 2.2), T["b13"] + 0.3 + k * BEAT, 0.15, 0.22)
t = np.arange(N) / SR; fo = np.minimum(1, (DUR - t) / 1.6) ** 1.2
for ch in MUS: ch *= fo

# ───────── sound effects
cues = []
def cue(name, t): cues.append((round(t, 2), name))
sfx(thud(85, 42, 0.42), 0.0, 0, db(-24)); sfx(ding([523.3, 659.3, 784], 1.3), 0.0, 0, db(-27)); cue("first frame", 0.0)
sfx(murmur(T["b7"]), 0.0, 0, db(-34)); cue("shop murmur", 0.0)
for tb in (0.9, 3.0, 9.8, 15.2): sfx(beep(1850), tb, 0.5, db(-36)); sfx(beep(1850), tb + 0.12, 0.5, db(-38))
cue("tills beeping far off", 0.9)
# every pack taken: a crinkle when it leaves the shelf, a soft tick when it lands
for k, ta in enumerate(CU["takes"]):
    g = -31 if T["b5"] <= ta < T["b6"] else -27
    sfx(rustle(0.2), max(0, ta), 0.5 * np.sin(k * 1.7), db(g)); sfx(tick(1500 + (k % 7) * 90, 0.03, 0.6), max(0, ta + 0.45), 0.5 * np.sin(k * 1.7), db(g - 2))
cue("packs taken", 0.0)
sfx(whoosh(0.5, 700, 3200), T["beat2"] - 0.1, 0.2, db(-28)); cue("beat2: five packs at once", T["beat2"])
sfx(blip(659.3, 0.14, 0.12), T["hoarders"] + 0.05, -0.2, db(-25)); sfx(blip(784, 0.14, 0.12), T["you1"] + 0.05, 0.2, db(-24)); cue("the hoarders? or you?", T["hoarders"])
# the turn: a low hit, the sign flips, the price falls to 12 cents
sfx(thud(64, 32, 0.6), T["dollar2"], 0, db(-18)); sfx(whoosh(0.7, 300, 2800), T["dollar2"] - 0.25, 0, db(-23)); sfx(tick(900, 0.05, 0.7), T["dollar2"] + 0.05, 0, db(-24)); cue("the turn: 1 crypto dollar", T["dollar2"])
for k in range(6): sfx(blip(880 * 2 ** (-k * 2 / 12), 0.07), T["n12a"] - 0.25 + k * 0.05, 0, db(-27))
sfx(thud(70, 35, 0.5), T["n12a"] + 0.05, 0, db(-20)); cue("$0.12", T["n12a"])
sfx(whoosh(0.8, 400, 3000), T["how"] + 0.1, 0, db(-25)); cue("to the stock room", T["how"] + 0.3)
# the conveyor hums the whole time it is in view; packs come off it onto the shelf
sfx(noise_bed(4.2, 90, 400, 3.0, 0.4, 0.5), T["how"] + 0.2, -0.3, db(-33)); cue("conveyor hum", T["how"] + 0.2)
for k, tp in enumerate(CU["puts"]): sfx(clunk(), tp + 0.45, -0.3, db(-27))
cue("six packs back on the shelf", CU["puts"][0])
sfx(blip(587.3, 0.12), T["never"], 0, db(-27)); sfx(blip(493.9, 0.16), T["little"], 0, db(-27))
# the crowd hurries in, every pack goes, +845%
sfx(steps(1.6, 14, 700), T["everyone5"] - 0.9, 0.3, db(-27)); sfx(steps(1.6, 11, 1100), T["everyone5"] - 0.8, -0.3, db(-29)); cue("the crowd comes in", T["everyone5"] - 0.9)
sfx(murmur(T["b7"] - T["b5"]), T["b5"], 0, db(-33))
sfx(whoosh(0.6, 500, 3000), T["sales"] - 0.15, 0, db(-26))
for k in range(9): sfx(blip(392 * 2 ** (k * 2 / 12), 0.07), T["n845"] - 0.15 + k * 0.07, -0.2 + k * 0.05, db(-27))
sfx(thud(95, 48, 0.35), T["n845"] + 0.5, 0, db(-20)); sfx(ding([784, 1046.5, 1318.5], 1.1), T["n845"] + 0.5, 0, db(-24)); cue("+845%", T["n845"])
sfx(blip(330, 0.18, -0.2), T["empty6"], 0, db(-26)); cue("an empty shelf", T["empty6"])
sfx(steps(1.0, 9, 900), T["next6"] - 0.9, 0.4, db(-30)); sfx(blip(659.3, 0.1), T["two"], 0.2, db(-25)); sfx(blip(784, 0.1), T["two"] + 0.12, 0.2, db(-25)); cue("grab two", T["two"])
# the crypto dollar: gold fills the shelf, a shimmer on "always", the price slips a cent
for k, tc in enumerate(CU["coinsIn"]):
    if k % 2 == 0: sfx(coin(), tc, 0.6 * np.sin(k * 0.9), db(-31))
cue("coin stacks fill the shelf", CU["coinsIn"][0])
for k, n in enumerate(["C6", "E6", "G6", "C7", "E7"]): sfx(kalimba(hz(n), 0.9), T["always"] + k * 0.09, -0.4 + k * 0.2, db(-30))
cue("a dollar, always: shimmer", T["always"])
sfx(thud(64, 32, 0.6), T["rehook"] + 0.05, 0, db(-21)); sfx(whoosh(0.5, 300, 2400), T["slipped"], 0, db(-27)); cue("rehook: it slipped", T["rehook"])
sfx(blip(392, 0.2, -0.06), T["n99"], 0, db(-24)); sfx(tick(700, 0.06, 0.4), T["n99"] + 0.02, 0, db(-25)); cue("99 cents", T["n99"])
sfx(blip(330, 0.14, -0.05), T["one8"], 0, db(-27)); cue("just one cent", T["one8"])
# everyone saw an empty shelf: four stacks go, heads turn, the marks pop
for k, tg in enumerate(CU["gap"]): sfx(whoosh(0.35, 900, 3600), tg, -0.2 + k * 0.1, db(-30))
for k in range(7): sfx(blip(880 + k * 40, 0.06), T["empty9"] - 0.15 + k * 0.05, 0.6 * np.sin(k * 2.1), db(-29))
cue("heads turn, marks pop", T["empty9"])
# they ran: every exit a coin off the shelf and running feet; the price ticks down with each
sfx(steps(3.0, 16, 800), T["ran"], 0.3, db(-25)); sfx(steps(3.0, 13, 1200), T["ran"] + 0.1, -0.3, db(-27)); cue("they run", T["ran"])
for k, tr in enumerate(CU["runs"]): sfx(coin(), tr, 0.6 * np.sin(k * 1.3), db(-31)); sfx(blip(660 * 2 ** (-k / 14), 0.05), tr + 0.45, 0, db(-33))
cue("exits, the price ticking down", CU["runs"][0])
sfx(thud(58, 30, 0.7), T["n12b"], 0, db(-19)); sfx(ding([440, 523.3], 1.2), T["n12b"] + 0.05, 0, db(-26)); cue("12 cents", T["n12b"])
sfx(blip(698.5, 0.12), T["one12a"], 0, db(-27)); sfx(blip(784, 0.12), T["one12b"], 0, db(-27)); cue("one extra pack, one missing cent", T["one12a"])
sfx(noise_bed(DUR - T["b13"], 150, 700, 0.1, 0.6, 1.5), T["b13"], 0, db(-37)); cue("dusk", T["b13"])
# the last card: a clear bell, a softer one for the second line, a small one for the check
sfx(ding([523.3, 784, 1046.5], 1.6), T["maybe1"], 0, db(-23)); sfx(ding([440, 659.3], 1.4), T["maybe2"], 0, db(-25)); sfx(ding([659.3, 987.8], 1.2), T["use"], 0, db(-27)); cue("last card", T["maybe1"])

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
