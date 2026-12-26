# Soundtrack for "Not the Ball" (episode 99, turn format): soft music + gentle sound effects, all synthesized.
# Reads audio/cues.json (exported from the scene) so every sound sits on the picture.
import json, numpy as np, soundfile as sf
from scipy import signal
SR = 48000
CU = json.load(open("audio/cues.json")); T = CU["T"]; DUR = CU["DUR"]; N = int(DUR * SR)
OPEN = CU.get("open", {}); ARM = CU.get("arm", "K")          # the opening from the hook lab and the CTA arm (scene.js exports them)
rng = np.random.default_rng(1298)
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

# ───────── music: D minor, 92 BPM. Bright and busy at the ground (crosses landing, the pin dropping), a low hit on the turn, a light pulse for
# the game's rules, the music holds its breath on the rehook while the years tick, a climbing line for the lab market, a falling line for
# 'everyone's guess', a few slow notes under the last line.
BEAT = 60 / 92
CH = {"Dm": ["D", "F", "A"], "Dm9": ["D", "F", "A", "E"], "Bb": ["Bb", "D", "F"], "Bb7": ["Bb", "D", "F", "A"], "F": ["F", "A", "C"], "C": ["C", "E", "G"], "Gm": ["G", "Bb", "D"], "A": ["A", "C#", "E"], "As": ["A", "D", "E"]}
ROOT = {"Dm": "D2", "Dm9": "D2", "Bb": "Bb1", "Bb7": "Bb1", "F": "F2", "C": "C2", "Gm": "G1", "A": "A1", "As": "A1"}
PROG = [(0, "Dm9"), (T["plant"], "Bb7"), (T["beat2"], "F"), (T["is1"], "A"), (T["turn"], "Gm"), (T["trading2"], "As"), (T["why"] + 0.3, "Dm"), (T["winning4"], "Bb"),
        (T["b5"], "Gm"), (T["pin5"], "A"), (T["rehook"], "As"), (T["ten6"], "Dm"), (T["b7"], "Bb"), (T["guess7"], "C"), (T["b8"], "F"), (T["b9"], "C"), (T["still10"], "Bb"),
        (T["b11"], "Gm"), (T["everyone11"], "A"), (T["b12"], "F"), (T["worth12"], "C"), (T["maybe1"], "Dm9"), (T["maybe2"], "Bb7"), (T["end"] + 0.4, "Dm9"), (DUR, "Dm9")]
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
    d = t1 - t0; lvl = 0.8 if t0 >= T["maybe1"] - 0.1 else 1.1 if T["b8"] <= t0 < T["b11"] else 0.82 if T["rehook"] <= t0 < T["b7"] else 1.0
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
arp(0.0, T["turn"] - 0.1, BEAT / 2, [0, 2, 4, 2, 3, 5, 4, 2], 4, 0.3, kalimba, 0.04)               # the ground: bright and busy
drums(0.0, T["turn"] - 0.2, 0.16)
arp(T["trading2"] + 0.2, T["why"] - 0.1, BEAT, [0, 2, 1, 3], 3, 0.32)                               # the turn: slower, lower
arp(T["why"] + 0.5, T["rehook"] - 0.15, BEAT / 2, [0, 2, 3, 2, 4, 3, 2, 1], 3, 0.33)               # the rules of the game, the judges (holds its breath on the rehook)
drums(T["b4"], T["rehook"] - 0.3, 0.17)
arp(T["ten6"] + 0.5, T["b8"] - 0.2, BEAT, [0, 2, 1, 3], 3, 0.26)                                    # ten years; you needed their pin
arp(T["b8"] + 0.2, T["b11"] - 0.15, BEAT / 2, [0, 1, 2, 3, 4, 5, 4, 3], 3, 0.34)                   # the coin, the lab market, the price climbs
drums(T["b8"], T["b11"] - 0.3, 0.23)
arp(T["b11"] + 0.2, T["b12"] - 0.3, BEAT / 2, [5, 4, 3, 2, 1, 0, 1, 2], 3, 0.32)                    # everyone's guess: a falling line
arp(T["b12"] + 0.3, T["maybe1"] - 0.4, BEAT, [0, 2, 1, 3], 3, 0.28)                                 # the hit: steady
MEL = ["A4", None, "F4", "D4", None, "F4", "E4", None, "D4", None, None, "A3"]                       # the last line: a few slow notes, then quiet
for k, n in enumerate(MEL):
    tn = T["maybe1"] + 0.2 + k * BEAT
    if n and not (T["looking13"] - 0.1 < tn < T["end"] + 0.15): mus(kalimba(hz(n) * 2, 2.2), tn, 0.15, 0.22)   # quiet under the last words ('the ball, not the pin')
t = np.arange(N) / SR; fo = np.minimum(1, (DUR - t) / 1.6) ** 1.2
for ch in MUS: ch *= fo

# ───────── sound effects
cues = []
def cue(name, t): cues.append((round(t, 2), name))
def clack(f=1400):                                                                                  # wood on wood
    n = int(0.06 * SR); t_ = np.arange(n) / SR; return (np.sin(2 * np.pi * f * t_) * 0.5 + rng.standard_normal(n) * 0.35) * env_exp(n, 0.012, 0.001)
def knock():                                                                                        # the gavel on its block
    return thud(160, 90, 0.18) * 0.8 + np.concatenate([clack(900), np.zeros(int(0.12 * SR))])[:int(0.18 * SR)] * 0.9
def flick(dur=0.12):                                                                                # a card raised (a paper flick)
    n = int(dur * SR); x = signal.sosfilt(signal.butter(2, [1800, 6500], btype="band", fs=SR, output="sos"), rng.standard_normal(n)); return x * env_exp(n, dur / 5, 0.003) * 1.4
def cheer(dur=1.4):                                                                                 # a small crowd cheer
    return noise_bed(dur, 500, 2600, 1.2, 0.6, 0.3)
def pop():                                                                                          # a lid popping off
    return blip(520, 0.09, 1.2, 0.4) * 0.8 + puff(0.12)[:int(0.09 * SR)] * 0.5
def step():                                                                                         # a footstep on grass
    return tick(420 + rng.uniform(-60, 60), 0.05, 0.85)
def shutter():                                                                                      # a camera shutter (the photo)
    return np.concatenate([clack(2400) * 0.8, np.zeros(int(0.03 * SR)), clack(1700) * 0.6])
def tap():                                                                                          # a cross landing on the grass
    return tick(900 + rng.uniform(-150, 150), 0.035, 0.8)
sfx(thud(85, 42, 0.42), 0.0, 0, db(-24)); sfx(ding([587.3, 880, 1174.7], 1.3), 0.0, 0, db(-26)); cue("first frame", 0.0)
sfx(murmur(T["turn"] + 0.6), 0.0, 0, db(-27)); sfx(murmur(T["b8"] - T["why"]), T["why"], 0, db(-33)); sfx(murmur(DUR - T["b8"]), T["b8"], 0, db(-35)); cue("stadium crowd", 0.0)
sfx(cheer(2.6), 0.0, 0, db(-34))
for k, ct in enumerate(CU["crosses0"]):
    if ct < T["turn"]: sfx(tap(), ct, 0.3 * np.sin(k * 2.1), db(-30))
cue("crosses landing", 0.0)
k = 0; ts = 0.05
while ts < T["plant"] - 0.1: sfx(step(), ts, 0.25, db(-31)); ts += 0.24; k += 1
cue("you walk in", 0.05)
sfx(thud(150, 80, 0.25), T["plant"] + 0.2, 0.15, db(-19)); sfx(flick(0.14), T["plant"] + 0.05, 0.15, db(-24)); cue("your cross on the ball", T["plant"] + 0.2)
sfx(whoosh(0.4, 2600, 500), T["beat2"] - 0.38, -0.2, db(-24)); sfx(thud(70, 34, 0.6), T["beat2"], -0.2, db(-14)); sfx(knock(), T["beat2"], -0.2, db(-22)); cue("beat 2: the pin drops", T["beat2"])
sfx(ding([1046.5, 1568, 2093], 1.0), T["beat2"] + 0.1, -0.2, db(-24)); cue("WINS", T["beat2"] + 0.1)
sfx(whoosh(0.5, 600, 3000), T["wordOut"], 0, db(-28)); cue("the word lifts", T["wordOut"])
sfx(thud(64, 32, 0.6), T["turn"] + 0.1, 0, db(-18)); sfx(whoosh(1.0, 200, 2600), T["turn"] + 0.05, 0, db(-24)); cue("the turn", T["turn"])
sfx(whoosh(0.6, 500, 2600), T["trading2"] - 0.1, 0, db(-27)); cue("in trading", T["trading2"])
sfx(coin(), T["trading2"] + 0.35, 0.2, db(-24)); sfx(coin(), T["trading2"] + 0.42, 0.25, db(-27)); cue("the ball becomes a coin", T["trading2"] + 0.35)
sfx(blip(660, 0.14, 0.4), T["price2"], -0.2, db(-26)); cue("price", T["price2"])
sfx(blip(196, 0.32, -0.25, 0.6), T["wrong2"], 0.2, db(-21)); sfx(thud(90, 50, 0.3), T["wrong2"], 0.2, db(-24)); cue("WRONG!", T["wrong2"])
sfx(whoosh(0.7, 2600, 400), T["why"] + 0.05, 0, db(-25)); cue("down into the goalmouth", T["why"])
sfx(shutter(), T["spot4"], 0, db(-22)); cue("spot the ball: the photo", T["spot4"])
sfx(ding([880, 1318.5], 0.6), T["winning4"], -0.2, db(-26)); cue("the winning spot", T["winning4"])
sfx(blip(440, 0.18, -0.2), T["ball4"], 0.25, db(-27)); cue("where the ball was", T["ball4"])
k = 0; ts = T["b4"] + 0.9
while ts < T["b5"] + 0.5: sfx(step(), ts, -0.3 - 0.1 * (k % 3), db(-31)); ts += 0.27; k += 1
cue("the judges walk in", T["b4"] + 0.9)
sfx(puff(0.2), T["repin"] - 0.45, -0.2, db(-30)); sfx(thud(120, 60, 0.3), T["repin"] + 0.05, -0.2, db(-18)); cue("the pin, stuck in again", T["repin"])
sfx(thud(64, 32, 0.6), T["rehook"] + 0.05, 0, db(-20)); sfx(whoosh(0.7, 300, 2400), T["rehook"] + 0.15, 0, db(-26)); sfx(noise_bed(T["b7"] - T["rehook"], 1200, 4200, 0.3, 0.3, 0.3), T["rehook"], 0, db(-38)); cue("rehook", T["rehook"])
for k, yt in enumerate(CU["years"]): sfx(tick(2600, 0.03, 0.4), yt, 0, db(-25))
cue("the years tick", CU["years"][0])
for k, ct in enumerate(CU["crosses1"]): sfx(tap(), ct, 0.4 * np.sin(k * 1.7), db(-31))
cue("ten years of crosses", T["rehook"] + 0.1)
sfx(blip(392, 0.25, -0.3), T["jackpot6"], 0, db(-24)); cue("winners 0", T["jackpot6"])
sfx(blip(220, 0.3, -0.3), T["ball7"], 0.2, db(-24)); cue("the ball x", T["ball7"])
sfx(ding([1318.5, 1975.5], 0.9), T["pin7"], -0.2, db(-23)); cue("their pin", T["pin7"])
sfx(whoosh(1.0, 200, 2800), T["b8"], 0, db(-24)); cue("a coin, the same game", T["b8"])
sfx(coin(), T["coin8"] + 0.1, 0.2, db(-24)); sfx(coin(), T["coin8"] + 0.17, 0.3, db(-27)); sfx(blip(660, 0.14, 0.4), T["price8"], -0.2, db(-26)); cue("worth and price", T["coin8"])
sfx(bell(880), T["lab9"], 0, db(-27)); cue("the lab chart", T["lab9"])
sfx(ding([587.3, 880], 0.8), T["every9"], 0, db(-28)); cue("what it was worth", T["every9"])
sfx(whoosh(1.1, 300, 2400), T["still10"], 0, db(-27)); sfx(ding([880, 1318.5, 1760], 0.9), T["three10"], 0, db(-24)); cue("2-3 times what it was worth", T["three10"])
sfx(thud(70, 36, 0.5), T["that10"] + 0.35, 0, db(-21)); cue("the crash", T["that10"] + 0.35)
sfx(bell(660), T["b11"], 0, db(-27)); cue("keynes", T["b11"])
for k, qt in enumerate(CU["qs"]): sfx(blip(720 + 40 * k, 0.09, 0.5), qt, 0.3 * np.sin(k * 2.3), db(-29))
cue("everyone's guess", CU["qs"][0])
sfx(ding([1046.5, 1568], 0.9), T["winner12"], -0.2, db(-24)); cue("the winner", T["winner12"])
sfx(blip(330, 0.25, -0.25), T["worth12"], 0.2, db(-25)); sfx(ding([880, 1318.5], 0.7), T["price12"], -0.2, db(-26)); cue("worth doesn't pick the price", T["worth12"])
k = 0; ts = T["leave"]
while ts < T["leave"] + 4.0: sfx(step(), ts, -0.3 - 0.1 * (k % 4), db(-33)); ts += 0.23; k += 1
sfx(ding([587.3, 880, 1174.7], 1.6), T["maybe1"], 0, db(-23)); sfx(ding([523.3, 784], 1.4), T["maybe2"], 0, db(-25)); sfx(ding([784, 1174.7], 1.2), T["use"] + 0.45, 0, db(-29)); cue("last card", T["maybe1"])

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
