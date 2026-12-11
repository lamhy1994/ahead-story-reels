# Soundtrack for "Compared With Gold" (episode 65, turn format): soft music + gentle sound effects, all synthesized.
# Reads audio/cues.json (exported from the scene) so every sound sits on the picture.
import json, numpy as np, soundfile as sf
from scipy import signal
SR = 48000
CU = json.load(open("audio/cues.json")); T = CU["T"]; DUR = CU["DUR"]; N = int(DUR * SR)
OPEN = CU.get("open", {}); ARM = CU.get("arm", "K")          # the opening from the hook lab and the CTA arm (scene.js exports them)
rng = np.random.default_rng(6505)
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
def puff(dur=0.28):
    n = int(dur * SR); x = signal.sosfilt(signal.butter(2, 1400, btype="low", fs=SR, output="sos"), rng.standard_normal(n)); return x * env_exp(n, dur / 3, 0.01) * 2.2
def flip():                                  # a sign card flipping over: a soft puff and a light click
    p = puff(0.14) * 0.5; c = tick(2400 + rng.uniform(-300, 300), 0.016, 0.6); out = np.zeros(max(len(p), len(c) + int(0.05 * SR))); out[:len(p)] += p; i = int(0.05 * SR); out[i:i + len(c)] += c; return out
def thunder(dur=2.6, gain=1.0):              # a distant roll of thunder: low noise, a crack at the front, a slow tail
    n = int(dur * SR); t = np.arange(n) / SR; out = []
    for ch in range(2):
        x = signal.sosfilt(signal.butter(2, [30, 260], btype="band", fs=SR, output="sos"), rng.standard_normal(n))
        am = signal.sosfilt(signal.butter(2, 7, btype="low", fs=SR, output="sos"), np.abs(rng.standard_normal(n))); am = am / (am.max() + 1e-9)
        e = np.exp(-t / (dur / 3.2)) * (0.55 + 0.45 * am) * np.minimum(1, t / 0.04); out.append(x * e * 3.0 * gain)
    return out[0], out[1]
def crack():                                 # the lightning: a short bright crackle
    n = int(0.22 * SR); x = signal.sosfilt(signal.butter(2, [900, 7000], btype="band", fs=SR, output="sos"), rng.standard_normal(n)); return x * env_exp(n, 0.04, 0.001) * 1.6
def chirp(f0=3200):                          # a small bird
    n = int(0.11 * SR); t = np.arange(n) / SR; f = f0 + 900 * np.sin(np.pi * t / 0.11); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / 0.11) ** 1.5; return x * 0.35
def birds(dur):                              # a park: a few small birds, far apart
    out = np.zeros(int(dur * SR)); t = 0.4
    while t < dur - 0.4:
        for k in range(int(rng.integers(1, 4))):
            c = chirp(rng.uniform(2600, 4200)); i = int((t + k * 0.13) * SR); out[i:i + len(c)] += c[:max(0, len(out) - i)] * rng.uniform(0.4, 1.0)
        t += rng.uniform(0.9, 2.2)
    return out
def lap(dur):                                # water lapping at the shore
    n = int(dur * SR); t = np.arange(n) / SR; out = []
    for ch in range(2):
        x = signal.sosfilt(signal.butter(2, [120, 900], btype="band", fs=SR, output="sos"), rng.standard_normal(n))
        e = (0.5 + 0.5 * np.sin(2 * np.pi * 0.31 * t + ch * 1.3)) ** 2 * np.minimum(1, t / 1.0) * np.minimum(1, (dur - t) / 1.0); out.append(x * e)
    return out[0], out[1]
def rain(dur):                               # light rain: soft high noise with patter
    n = int(dur * SR); t = np.arange(n) / SR; out = []
    for ch in range(2):
        x = signal.sosfilt(signal.butter(2, [2500, 9000], btype="band", fs=SR, output="sos"), rng.standard_normal(n)) * 0.6
        for _ in range(int(dur * 40)): i = int(rng.uniform(0, n - 400)); x[i:i + 300] += signal.sosfilt(signal.butter(2, [1500, 6000], btype="band", fs=SR, output="sos"), rng.standard_normal(300)) * env_exp(300, 0.002) * 2
        out.append(x * np.minimum(1, t / 0.6) * np.minimum(1, (dur - t) / 0.8))
    return out[0], out[1]
def sweep(dur, f0, f1, gain=1.0):            # a rising line being drawn
    n = int(dur * SR); t = np.arange(n) / SR; f = f0 * (f1 / f0) ** (t / dur); x = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.25 * np.sin(4 * np.pi * np.cumsum(f) / SR)
    return x * np.sin(np.pi * t / dur) ** 0.8 * 0.4 * gain
def stamp():                                 # a rubber stamp coming down
    return thud(140, 70, 0.22) + np.concatenate([puff(0.12) * 0.6, np.zeros(int(0.1 * SR))])[:int(0.22 * SR)]
def wobble():                                # a question mark: two notes sliding down
    return np.concatenate([blip(660, 0.11, -0.2, 0.2), blip(520, 0.16, -0.25, 0.2)])


def crowd(dur, lvl_fn=None):                 # a stadium crowd: a wide band of voices, slowly moving, with a few rises
    n = int(dur * SR); t = np.arange(n) / SR; out = []
    for ch in range(2):
        x = signal.sosfilt(signal.butter(2, [260, 2600], btype="band", fs=SR, output="sos"), rng.standard_normal(n))
        m = signal.sosfilt(signal.butter(2, 2.5, btype="low", fs=SR, output="sos"), rng.standard_normal(n)); m = 0.75 + 0.25 * m / (np.abs(m).max() + 1e-9)
        e = m * np.minimum(1, t / 0.4) * np.minimum(1, (dur - t) / 0.8)
        if lvl_fn is not None: e = e * lvl_fn(t)
        out.append(x * e)
    return out[0], out[1]
def cannon():                                # a confetti cannon: a soft pop and a paper rush
    p = thud(160, 60, 0.3) * 0.9; n = int(0.9 * SR); x = signal.sosfilt(signal.butter(2, [1500, 7000], btype="band", fs=SR, output="sos"), rng.standard_normal(n)) * env_exp(n, 0.25, 0.01) * 0.9
    out = np.zeros(n); out[:len(p)] += p; return out + x
def shutter():                               # a camera shutter: two clicks
    a = tick(3800, 0.012, 0.8); b = tick(2600, 0.016, 0.8); out = np.zeros(int(0.07 * SR)); out[:len(a)] += a; i = int(0.045 * SR); out[i:i + len(b)] += b[:len(out) - i]; return out
def strike():                                # a pen striking through a word
    n = int(0.28 * SR); x = signal.sosfilt(signal.butter(2, [2500, 9000], btype="band", fs=SR, output="sos"), rng.standard_normal(n)); return x * np.sin(np.pi * np.arange(n) / n) ** 2 * 0.9
def scan(dur):                               # software reading faces: a soft high hum with ticks
    n = int(dur * SR); t = np.arange(n) / SR; x = 0.25 * np.sin(2 * np.pi * 1760 * t) * (0.5 + 0.5 * np.sin(2 * np.pi * 6 * t)) * np.minimum(1, t / 0.2) * np.minimum(1, (dur - t) / 0.3)
    for k in range(int(dur * 14)): i = int(k / 14 * SR); c = tick(3000 + (k % 5) * 180, 0.01, 0.4); x[i:i + len(c)] += c[:max(0, n - i)] * 0.6
    return x

# ───────── music: F major, 92 BPM. A bright ceremony that is a little bittersweet for silver, lower at the turn, curious through the comparing and the
# faces, rising with the line, a breath on the rehook (MISTAKE?), the ten weeks, the podium in golden light, a few slow notes at sunset.
BEAT = 60 / 92
CH = {"F": ["F", "A", "C"], "C": ["C", "E", "G"], "Dm": ["D", "F", "A"], "Bb": ["Bb", "D", "F"], "Gm": ["G", "Bb", "D"], "Am": ["A", "C", "E"], "Dm9": ["D", "F", "A", "E"], "Bb7": ["Bb", "D", "F", "A"], "Csus": ["C", "F", "G"]}
ROOT = {"F": "F2", "C": "C2", "Dm": "D2", "Bb": "Bb1", "Gm": "G1", "Am": "A1", "Dm9": "D2", "Bb7": "Bb1", "Csus": "C2"}
PROG = [(0, "F"), (T["sadder"], "Dm"), (T["bronze1"], "Bb"), (T["turn"], "Gm"), (T["trade2"], "Csus"), (T["why"] + 0.3, "Dm"), (T["gold4"], "F"), (T["bronze4"], "Bb"),
        (T["fourth"], "C"), (T["b5"], "Dm"), (T["faces"], "Bb"), (T["smiled"], "F"), (T["b6"], "Dm"), (T["compare6"], "Bb"), (T["top"], "C"), (T["rehook"], "Gm"),
        (T["mistake"], "Csus"), (T["isnt"], "Dm"), (T["closes"], "Bb"), (T["four"], "F"), (T["b10"], "Dm"), (T["proud"], "F"), (T["trade10"], "Bb"), (T["losing"], "Gm"),
        (T["b11"], "Dm9"), (T["maybe2"], "Bb7"), (T["end"] + 0.4, "Dm9"), (DUR, "Dm9")]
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
    d = t1 - t0; lvl = 0.8 if t0 >= T["b11"] - 0.1 else 1.1 if T["b6"] <= t0 < T["rehook"] else 0.6 if T["mistake"] <= t0 < T["isnt"] else 1.0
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
arp(0.0, T["turn"] - 0.1, BEAT / 2, [0, 2, 4, 5, 4, 2, 3, 1], 4, 0.3, kalimba)                    # the ceremony: bright and quick
drums(0.0, T["turn"] - 0.2, 0.22)
arp(T["same"] + 0.1, T["why"] - 0.1, BEAT, [0, 2, 1, 3], 3, 0.34)                                  # the turn: slower, lower
arp(T["why"] + 0.5, T["b6"] - 0.2, BEAT / 2, [0, 2, 3, 2, 4, 3, 2, 1], 3, 0.3)                      # who compares with whom; the faces
drums(T["gold4"], T["b6"] - 0.3, 0.17)
arp(T["b6"] + 0.1, T["rehook"] - 0.15, BEAT / 2, [0, 1, 2, 3, 4, 3, 2, 1], 3, 0.38)                # your trade climbs to the top (the music holds its breath on the rehook)
drums(T["compare6"] - 0.2, T["rehook"] - 0.2, 0.24)
arp(T["isnt"] + 0.2, T["b10"] - 0.1, BEAT / 2, [0, 2, 4, 2, 3, 5, 4, 2], 3, 0.34)                  # ten weeks after a sale
drums(T["closes"] - 0.3, T["b10"] - 0.2, 0.2)
arp(T["b10"] + 0.2, T["b11"] - 0.3, BEAT / 2, [5, 3, 4, 2, 3, 1, 2, 0], 4, 0.24, kalimba)          # back on the podium
MEL = ["A4", None, "F4", "D4", None, "F4", "E4", None, "D4", None, None, "A3"]                      # the last line: a few slow notes, then quiet
for k, n in enumerate(MEL):
    if n: mus(kalimba(hz(n) * 2, 2.2), T["b11"] + 0.3 + k * BEAT, 0.15, 0.22)
t = np.arange(N) / SR; fo = np.minimum(1, (DUR - t) / 1.6) ** 1.2
for ch in MUS: ch *= fo

# ───────── sound effects
cues = []
def cue(name, t): cues.append((round(t, 2), name))
popf = lambda f=1800: blip(f, 0.06, 0.25, 0.1)
sfx(thud(85, 42, 0.42), 0.0, 0, db(-24)); sfx(ding([1046.5, 1568], 0.9), 0.05, -0.2, db(-29)); cue("first frame: a soft hit and a bell", 0.0)
# the stadium: a crowd all the way, loud at the ceremony, quieter while the screen talks, a swell back on the podium
def crowd_lvl(tt):
    return (0.55 + 0.45 * np.clip((T["turn"] + 0.5 - tt) / 0.8, 0, 1) + 0.5 * np.exp(-((tt - T["beat2"] - 0.6) / 0.9) ** 2)) * np.where(tt > T["b10"], 1.0 + 0.4 * np.exp(-((tt - T["proud"] - 0.4) / 0.8) ** 2), np.where(tt > T["turn"] + 0.5, 0.55, 1.0))
sfx(crowd(DUR, crowd_lvl), 0.0, 0, db(-31)); cue("the stadium crowd", 0.0)
for k, tf in enumerate(CU["flashes"]): sfx(shutter(), tf - 0.02, 0.4 * np.sin(k * 2.1), db(-27))
cue("camera flashes", CU["flashes"][0])
for s_ in (-1, 1): sfx(cannon(), CU["cannons"], 0.55 * s_, db(-21))
sfx(whoosh(1.2, 400, 3000), CU["cannons"] + 0.05, 0, db(-27)); cue("confetti cannons (beat 2)", CU["cannons"])
sfx(popf(1500), T["sadder"] + 0.05, -0.3, db(-30)); sfx(wobble(), T["sadder"] + 0.1, -0.3, db(-30)); cue("silver: head down", T["sadder"])
sfx(blip(1318.5, 0.1, 0.15, 0.2), T["bronze1"], 0.3, db(-27)); sfx(blip(1760, 0.12, 0.15, 0.2), T["bronze1"] + 0.09, 0.3, db(-27)); cue("bronze: a jump", T["bronze1"])
# the turn: a low hit, the screen lights up with your trade, the line drawn up to SOLD
sfx(thud(64, 32, 0.6), T["turn"] + 0.05, 0, db(-18)); sfx(whoosh(1.1, 300, 2600), T["turn"] + 0.2, 0, db(-24)); cue("the turn: to the big screen", T["turn"])
sfx(sweep(T["trade2"] + 0.15 - T["close2"], 280, 760), T["close2"], 0.1, db(-27)); cue("the line climbs to SOLD", T["close2"])
sfx(coin(), T["trade2"] - 0.02, 0.2, db(-22)); sfx(popf(1900), T["trade2"], 0.2, db(-25)); cue("SOLD", T["trade2"])
sfx(bell(1046.5), T["why"] + 0.05, 0, db(-27)); sfx(whoosh(0.9, 2400, 500), T["why"] + 0.15, 0, db(-27)); cue("here's why: back to the podium", T["why"])
# silver compares with gold (an arrow up, a bright bell); bronze compares with fourth place (an arrow down, a soft low note)
sfx(sweep(0.6, 500, 1200, 0.8), T["gold4"] - 0.35, -0.2, db(-28)); sfx(ding([1568, 2093], 0.9), T["gold4"] + 0.05, -0.2, db(-24)); cue("an arrow up to gold", T["gold4"])
sfx(sweep(0.6, 900, 380, 0.8), T["fourth"] - 0.35, 0.3, db(-28)); sfx(ding([392, 587.3], 0.9), T["fourth"] + 0.05, 0.3, db(-26)); cue("an arrow down to fourth place", T["fourth"])
# the screen reads 413 faces
sfx(whoosh(1.0, 500, 2600), T["read"] - 0.1, 0, db(-27)); cue("to the screen: 413 faces", T["read"])
sfx(scan(T["podium5"] + 0.6 - T["read"]), T["read"], 0, db(-31)); cue("faces appear, a scan line reads them", T["read"])
sfx(popf(1700), T["bronze5"] - 0.1, 0, db(-26)); sfx(ding([1318.5, 1975.5], 1.0), T["smiled"], 0.2, db(-23)); cue("bronze smiled more often", T["smiled"])
# your trade again: on to the top
sfx(whoosh(0.8, 600, 2400), T["b6"] - 0.1, 0, db(-28)); sfx(coin(), T["profit"], 0.2, db(-25)); cue("a profit", T["profit"])
sfx(sweep(T["top"] + 0.15 - T["compare6"] + 0.25, 420, 1300), T["compare6"] - 0.25, 0.1, db(-26)); cue("the line climbs on after the sale", T["compare6"] - 0.25)
sfx(ding([1760, 2349.3], 0.9), T["top"], 0.3, db(-23)); sfx(popf(2000), T["top"], 0.3, db(-25)); cue("TOP", T["top"])
# the rehook: a low hit, the music breathes, the gap after the sale, MISTAKE? comes down; "It isn't": struck out
sfx(thud(64, 32, 0.6), T["rehook"] + 0.05, 0, db(-21)); sfx(whoosh(0.8, 300, 2400), T["rehook"] + 0.1, 0, db(-26)); cue("rehook", T["rehook"])
sfx(wobble(), T["climbs"] + 0.05, 0.4, db(-28)); cue("the gap after the sale", T["climbs"])
sfx(stamp(), T["mistake"] - 0.03, 0.1, db(-20)); cue("MISTAKE? stamp", T["mistake"])
sfx(strike(), T["isnt"] + 0.03, 0.1, db(-24)); sfx(ding([880, 1318.5], 0.8), T["isnt"] + 0.1, 0, db(-26)); cue("struck out: it isn't", T["isnt"])
# ten weeks after a sale (the panel)
sfx(whoosh(0.9, 500, 2600), T["day9"] - 0.2, 0, db(-26)); sfx(popf(1700), T["day9"], 0, db(-26)); cue("the panel: ten weeks after a sale", T["day9"])
sfx(sweep(T["closes"] - T["day9"] - 0.1, 300, 700, 0.8), T["day9"] + 0.15, 0, db(-30))
for k, th in enumerate(CU["hits"]): sfx(blip(880 * 2 ** (k * 2 / 12), 0.08, 0.0, 0.2), th, -0.35 + 0.1 * k, db(-27))
cue("eight weeks close above the sale", CU["hits"][0])
sfx(ding([1318.5, 1975.5, 2637], 1.1), T["four"], 0.2, db(-22)); cue("4 in 5", T["four"])
# back on the podium in golden light: proud of second place; then the trade
sfx(whoosh(1.0, 2400, 400), T["b10"] + 0.1, 0, db(-27)); cue("back on the podium", T["b10"] + 0.2)
sfx(ding([1046.5, 1568], 0.9), T["proud"], -0.2, db(-25)); cue("proud of second place", T["proud"])
sfx(whoosh(0.9, 500, 2200), T["second2"] + 0.1, 0, db(-28)); sfx(thud(90, 50, 0.4), T["losing"], 0, db(-26)); sfx(wobble(), T["losing"] + 0.05, 0.2, db(-29)); cue("second place in a trade: feels like losing", T["losing"])
sfx(noise_bed(DUR - T["b11"], 150, 700, 0.1, 0.6, 1.5), T["b11"], 0, db(-36)); cue("sunset", T["b11"])
# the last card: a clear bell, a softer one for the second line, a small bell for the check
sfx(ding([587.3, 880, 1174.7], 1.6), T["maybe1"], 0, db(-23)); sfx(ding([523.3, 784], 1.4), T["maybe2"], 0, db(-25)); cue("last card", T["maybe1"])
sfx(ding([784, 1174.7], 1.2), T["use"], 0, db(-27)); cue("the check line", T["use"])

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

