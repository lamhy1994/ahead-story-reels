# Soundtrack for "Batted Once" (episode 103, turn format): soft music + sound effects, all synthesized.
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


def shutter():                               # a camera shutter: two quick clicks
    a = tick(5200, 0.012, 0.9); b = tick(3800, 0.016, 0.9); n = len(a) + int(0.05 * SR); x = np.zeros(n); x[:len(a)] += a; x[int(0.045 * SR):int(0.045 * SR) + len(b)] += b * 0.8; return x
def clack():                                 # ball on wooden stumps
    n = int(0.22 * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for f, a, d in ((1180, 1, 0.035), (1730, 0.7, 0.025), (2650, 0.5, 0.018), (620, 0.6, 0.05)): x += a * np.sin(2 * np.pi * f * t) * np.exp(-t / d)
    x += 0.5 * rng.standard_normal(n) * np.exp(-t / 0.008); return x * 0.6
def roar(dur, swell=0.5):                    # a crowd roar: broadband noise shaped like voices
    n = int(dur * SR); t = np.arange(n) / SR; out = []
    for ch in range(2):
        x = rng.standard_normal(n); x = signal.sosfilt(signal.butter(2, [220, 2600], btype="band", fs=SR, output="sos"), x)
        am = signal.sosfilt(signal.butter(2, 9, btype="low", fs=SR, output="sos"), np.abs(rng.standard_normal(n))); am = am / (am.max() + 1e-9)
        e = np.minimum(1, t / swell) * np.minimum(1, (dur - t) / (dur * 0.55)); out.append(x * (0.55 + 0.45 * am) * e)
    return out[0], out[1]
def applause(dur, rate=46):                  # many small claps
    n = int(dur * SR); l = np.zeros(n); r = np.zeros(n); k = int(dur * rate)
    for i in range(k):
        t0 = rng.uniform(0, dur - 0.05); c = tick(rng.uniform(900, 2400), 0.03, 0.95) * rng.uniform(0.4, 1.0); a = int(t0 * SR); m = min(len(c), n - a); p = rng.uniform(-1, 1)
        l[a:a + m] += c[:m] * np.sqrt((1 - p) / 2); r[a:a + m] += c[:m] * np.sqrt((1 + p) / 2)
    t = np.arange(n) / SR; e = np.minimum(1, t / 0.4) * np.minimum(1, (dur - t) / 1.2); return l * e, r * e
def shimmer(dur=1.2):                        # a falling sparkle (the crown)
    n = int(dur * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for k in range(9): f = 2600 * 2 ** (-k / 6); s = int(k * dur / 11 * SR); m = n - s; tt = np.arange(m) / SR; x[s:] += np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.18) * 0.4
    return x * np.minimum(1, (dur - t) / 0.4)

# ───────── music: D minor, 84 BPM. Held breath in the slow motion, light on the scoreboard, almost nothing at the end.
BEAT = 60 / 84
CH = {"Dm": ["D", "F", "A"], "Dm9": ["D", "F", "A", "E"], "Bb": ["Bb", "D", "F"], "Bb7": ["Bb", "D", "F", "A"], "F": ["F", "A", "C"], "C": ["C", "E", "G"], "Gm": ["G", "Bb", "D"], "A": ["A", "C#", "E"], "As": ["A", "D", "E"]}
ROOT = {"Dm": "D2", "Dm9": "D2", "Bb": "Bb1", "Bb7": "Bb1", "F": "F2", "C": "C2", "Gm": "G1", "A": "A1", "As": "A1"}
PROG = [(0, "Dm9"), (T["beat2"], "Dm9"), (T["air"], "As"), (T["hit"], "Dm"), (T["turn"], "Gm"), (T["copy"], "As"), (T["why"] + 0.3, "F"), (T["eighty"], "C"), (T["b6"], "Bb"), (T["wilder"], "A"),
        (T["rehook"], "As"), (T["shortest"], "Dm"), (T["perfect"], "Bb"), (T["b9"], "Gm"), (T["ff"], "A"), (T["b10"], "F"), (T["but10"], "C"), (T["b11"], "Dm9"), (T["maybe2"], "Bb7"), (T["end"] + 0.4, "Dm9"), (DUR, "Dm9")]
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
    lvl = 0.8 if t0 >= T["b11"] - 0.1 else 1.1 if t0 < T["hit"] else 1.0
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
arp(0.0, T["hit"] - 0.15, BEAT / 2, [0, 2, 4, 2, 3, 5, 4, 2], 4, 0.26, kalimba)                    # the slow motion: light, quick, waiting
t_hb = 0.35
while t_hb < T["hit"] - 0.2: mus(thud(70, 40, 0.3), t_hb, 0, 0.32); mus(thud(66, 38, 0.24), t_hb + 0.28, 0, 0.2); t_hb += 1.05     # a heartbeat under it
arp(T["two"], T["why"] - 0.1, BEAT, [0, 2, 1, 3], 3, 0.32)                                        # the turn: slower, lower
arp(T["why"] + 0.4, T["rehook"] - 0.2, BEAT / 2, [0, 2, 3, 2, 4, 3, 2, 1], 3, 0.36)                # the reason
drums(T["why"] + 0.4, T["rehook"] - 0.25, 0.2)
arp(T["shortest"] + 0.1, T["b10"] - 0.2, BEAT / 2, [0, 2, 4, 2, 3, 5, 4, 2], 3, 0.36)               # the list (the music held its breath on the rehook)
drums(T["shortest"] + 0.1, T["b10"] - 0.25, 0.22)
arp(T["b10"] + 0.2, T["b11"] - 0.5, BEAT, [5, 3, 4, 2], 4, 0.2, kalimba)                           # the crown, your phone
MEL = ["A4", None, "F4", "D4", None, "F4", "E4", None, "D4", None, None, "A3"]                       # the last line: a few slow notes, then quiet
for k, n in enumerate(MEL):
    if n: mus(kalimba(hz(n) * 2, 2.2), T["b11"] + 0.3 + k * BEAT, 0.15, 0.22)
t = np.arange(N) / SR; fo = np.minimum(1, (DUR - t) / 1.6) ** 1.2
for ch in MUS: ch *= fo

# ───────── sound effects
cues = []
def cue(name, t): cues.append((round(t, 2), name))
sfx(thud(85, 42, 0.42), 0.0, 0, db(-24)); sfx(ding([587.3, 880, 1174.7], 1.3), 0.0, 0, db(-27)); cue("first frame", 0.0)
sfx(murmur(T["turn"] + 1.0), 0.0, 0, db(-31)); cue("crowd murmur", 0.0)
sfx(roar(T["hit"] - T["beat2"] + 0.2, 0.6), T["beat2"], 0, db(-35)); cue("the ground rises", T["beat2"])
sfx(whoosh(0.7, 300, 2400), T["beat2"] - 0.1, 0, db(-27)); sfx(ding([1318.5, 1975.5], 0.8), T["beat2"], -0.1, db(-29))
for tf in CU["flashes"]: sfx(shutter(), tf, rng.uniform(-0.7, 0.7), db(-33))
cue("camera flashes", CU["flashes"][0])
sfx(blip(880, 0.12), T["four"] - 0.02, 0.1, db(-28)); cue("needs 4", T["four"])
sfx(thud(120, 70, 0.22), T["bounce"], 0, db(-24)); sfx(puff(0.25), T["bounce"], 0, db(-30)); cue("the ball bounces", T["bounce"])
sfx(whoosh(0.5, 600, 3000), T["air"] + 0.05, 0, db(-27)); cue("down to the stumps", T["air"] + 0.1)
sfx(clack(), T["hit"], 0, db(-14)); sfx(thud(64, 32, 0.7), T["hit"] + 0.01, 0, db(-18)); cue("the stumps break", T["hit"])
sfx(roar(4.2, 0.25), T["hit"] + 0.08, 0, db(-25)); sfx(applause(T["why"] + 1.2 - T["hit"]), T["hit"] + 0.35, 0, db(-27)); cue("roar and applause", T["hit"] + 0.1)
for k in range(2): sfx(tick(2100 + k * 400, 0.02, 0.6), T["hit"] + 0.55 + k * 0.17, -0.2 + k * 0.4, db(-28))
sfx(blip(330, 0.16, -0.2), T["zero"], 0, db(-26)); cue("out for zero", T["zero"])
# the turn: the board rises, a low hit, the rows slide in, the COPY pills pop
sfx(thud(58, 30, 0.8), T["turn"] + 0.05, 0, db(-17)); sfx(whoosh(0.9, 200, 2200), T["turn"] - 0.1, 0, db(-22)); cue("the turn: the board rises", T["turn"])
for k, ts in enumerate([T["two"], T["men"]]): sfx(whoosh(0.35, 800, 3200), ts - 0.06, -0.3, db(-27)); sfx(blip(587.3 * 2 ** (k * 3 / 12), 0.1), ts + 0.15, 0, db(-26))
sfx(blip(220, 0.2, -0.3), T["beat"], 0, db(-26)); cue("his rank turns red", T["beat"])
for k in range(2): sfx(blip(1046.5 + k * 200, 0.08), T["copy"] - 0.03 + k * 0.08, 0.2, db(-26))
sfx(tick(3000, 0.02, 0.4), T["copy"] + 0.35, 0.3, db(-26)); cue("COPY", T["copy"])
sfx(whoosh(0.7, 400, 3000), T["why"] + 0.05, 0, db(-25)); cue("here's why", T["why"])
for k in range(80): sfx(tick(1800 + (k % 10) * 60, 0.012, 0.5), T["eighty"] + k * 0.0056, 0.5 * np.sin(k * 0.4), db(-34))
sfx(ding([784, 1174.7], 0.8), T["eighty"] + 0.5, 0, db(-28)); cue("80 innings", T["eighty"])
sfx(blip(1318.5, 0.1), T["once"], 0, db(-25)); cue("once", T["once"])
for k in range(2): sfx(blip(1318.5, 0.09), T["twice"] + k * 0.08, 0, db(-26))
cue("twice", T["twice"])
sfx(whoosh(0.6, 500, 2800), T["b6"], 0, db(-25)); cue("the funnel", T["b6"])
for k in range(12): sfx(tick(2600, 0.012, 0.3), T["b6"] + 0.05 + k * 0.04, rng.uniform(-0.6, 0.6), db(-33))
for k in range(5): sfx(blip(392 * 2 ** ((k % 3) * 4 / 12), 0.07), T["wilder"] + k * 0.11, rng.uniform(-0.6, 0.6), db(-29))
cue("wilder", T["wilder"])
# the rehook: the music stops, the list sorts itself, the '?' rows pulse
sfx(thud(64, 32, 0.6), T["rehook"] + 0.05, 0, db(-20)); sfx(whoosh(0.6, 300, 2400), T["rehook"] - 0.05, 0, db(-25)); cue("rehook", T["rehook"])
for k in range(9): sfx(tick(1500 + k * 120, 0.016, 0.4), T["sort"] + k * 0.1, -0.5 + k * 0.12, db(-29))
for k in range(3): sfx(blip(440, 0.18, 0.0, 0.1), T["guess"] + k * 0.32, 0, db(-31))
sfx(ding([587.3, 880], 0.9), T["shortest"], 0, db(-24))
for k in range(3): sfx(blip(784 * 2 ** (k * 2 / 12), 0.09), T["shortest"] + k * 0.16, -0.2 + k * 0.2, db(-26))
cue("the shortest records", T["shortest"])
for k, tf in enumerate(CU["flips"]): sfx(whoosh(0.22, 1500, 5000), tf, 0, db(-33)); sfx(coin(), tf + 0.22, -0.3 + 0.15 * k, db(-22))
cue("five coins, heads", CU["flips"][0])
sfx(ding([1174.7, 1760, 2349], 1.1), T["one8"], 0, db(-23)); cue("1 in 32", T["one8"])
sfx(whoosh(0.5, 500, 2600), T["b9"], 0, db(-26))
sfx(ding([523.3, 784], 0.8), T["thousand"] + 0.05, 0.2, db(-26)); cue("a thousand trades", T["thousand"])
sfx(thud(80, 40, 0.4), T["ff"] + 0.02, 0, db(-19)); sfx(whoosh(0.3, 3000, 800), T["ff"] - 0.08, 0, db(-27)); cue("the 55% line", T["ff"])
sfx(ding([784, 1174.7], 0.9), T["almost"] + 0.05, 0, db(-28))
# the crown, NOT YET, your phone
sfx(whoosh(1.0, 300, 2400), T["b10"] + 0.05, 0, db(-25))
sfx(shimmer(1.2), T["crowns"] - 0.05, 0, db(-24)); cue("the crown comes down", T["crowns"])
sfx(thud(90, 45, 0.35), T["inn10"], 0, db(-18)); sfx(blip(196, 0.25, -0.2), T["inn10"] + 0.02, 0, db(-24)); cue("not yet", T["inn10"])
sfx(whoosh(0.5, 500, 2800), T["but10"], 0, db(-26))
sfx(tick(3200, 0.02, 0.4), T["copy10"], 0.2, db(-24)); sfx(blip(1318.5, 0.1), T["copy10"] + 0.35, 0.2, db(-25)); cue("copied", T["copy10"] + 0.35)
sfx(applause(DUR - T["b11"] - 0.4, 22), T["b11"] + 0.4, 0, db(-34)); cue("soft applause at sunset", T["b11"] + 0.4)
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
