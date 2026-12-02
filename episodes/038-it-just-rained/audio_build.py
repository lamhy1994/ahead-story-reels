# Soundtrack for "It Just Rained" (episode 38, turn format): soft music + gentle sound effects, all synthesized.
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

# ───────── music: F major in the sun, D minor in the rain, back to F when the sun comes out. 84 BPM.
BEAT = 60 / 84
CH = {"Dm": ["D", "F", "A"], "Dm9": ["D", "F", "A", "E"], "Bb": ["Bb", "D", "F"], "Bb7": ["Bb", "D", "F", "A"], "F": ["F", "A", "C"], "C": ["C", "E", "G"], "Gm": ["G", "Bb", "D"], "A": ["A", "C#", "E"], "As": ["A", "D", "E"]}
ROOT = {"Dm": "D2", "Dm9": "D2", "Bb": "Bb1", "Bb7": "Bb1", "F": "F2", "C": "C2", "Gm": "G1", "A": "A1", "As": "A1"}
PROG = [(0, "F"), (T["beat2"], "Dm"), (T["soaked"], "Bb"), (T["turn"], "Gm"), (T["losing"], "As"), (T["why"] + 0.4, "Dm"), (T["three4"], "Bb"), (T["b5"], "F"), (T["b6"], "Gm"),
        (T["seven"], "C"), (T["three7"], "As"), (T["rehook"], "Dm9"), (T["b9"], "Gm"), (T["coin"], "Bb"), (T["b10"], "F"), (T["one10"], "C"), (T["b11"], "F"), (T["one11"], "Bb"),
        (T["b12"], "F"), (T["maybe2"], "Bb7"), (T["end"] + 0.4, "F"), (DUR, "F")]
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
    d = t1 - t0; lvl = 0.75 if T["rehook"] <= t0 < T["b9"] else 0.85 if t0 >= T["b12"] - 0.1 else 1.0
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
arp(0.0, T["beat2"] + 0.4, BEAT / 2, [0, 2, 4, 2, 3, 5, 4, 2], 4, 0.3, kalimba)                    # the park in the sun: light and quick
arp(T["beat2"] + 0.4, T["turn"] - 0.1, BEAT / 2, [0, 2, 1, 3, 2, 4, 3, 1], 3, 0.32)                # the rain comes
arp(T["turn"] + 0.3, T["why"] - 0.1, BEAT, [0, 2, 1, 3], 3, 0.34)                                  # the turn: slower, lower
arp(T["why"] + 0.5, T["rehook"] - 0.15, BEAT / 2, [0, 2, 3, 2, 4, 3, 2, 1], 3, 0.36)              # the reason, ten days, ten trades
drums(T["b6"], T["rehook"] - 0.2, 0.22)
arp(T["b9"] + 0.3, T["b11"] - 0.3, BEAT, [0, 2, 1, 3], 3, 0.33)                                    # the one-trade test: steady (the music held its breath on the rehook)
arp(T["b11"] + 0.2, T["b12"] - 0.2, BEAT / 2, [0, 2, 4, 2, 3, 5, 4, 2], 4, 0.24, kalimba)         # the sun is back
MEL = ["C5", None, "A4", "F4", None, "A4", "G4", None, "F4", None, None, "C4"]                       # the last line: a few slow notes, then quiet
for k, n in enumerate(MEL):
    if n: mus(kalimba(hz(n) * 2, 2.2), T["b12"] + 0.2 + k * BEAT, 0.15, 0.22)
t = np.arange(N) / SR; fo = np.minimum(1, (DUR - t) / 1.6) ** 1.2
for ch in MUS: ch *= fo

# ───────── sound effects
cues = []
def cue(name, t): cues.append((round(t, 2), name))
def chirp(f0):                               # a bird in the park
    n = int(0.11 * SR); tt = np.arange(n) / SR; f = f0 * (1 + 0.35 * np.sin(np.pi * tt / 0.11)); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / 0.11) ** 2 * 0.5
def rain_bed(t0, t1, lvl):                   # steady rain: bright hiss plus the low patter
    d = t1 - t0
    hi = noise_bed(d, 2500, 9000, 0.07, 0.25, 0.6); lo = noise_bed(d, 300, 1400, 0.11, 0.35, 0.6)
    sfx((hi[0] + 0.7 * lo[0], hi[1] + 0.7 * lo[1]), t0, 0, lvl)
def splash():
    n = int(0.35 * SR); x = signal.sosfilt(signal.butter(2, [600, 5000], btype="band", fs=SR, output="sos"), rng.standard_normal(n)); return x * env_exp(n, 0.08, 0.004) * 1.6
sfx(thud(85, 42, 0.42), 0.0, 0, db(-26)); sfx(ding([698.5, 880, 1046.5], 1.3), 0.0, 0, db(-27)); cue("first frame", 0.0)
for k in range(9): sfx(chirp(rng.uniform(2600, 3600)), 0.15 + k * 0.17 + rng.uniform(0, 0.05), rng.uniform(-0.6, 0.6), db(-31))
cue("birds", 0.15)
# beat 2: the grey cloud, thunder far off, then the rain
sfx(thud(48, 30, 1.4), T["beat2"], 0, db(-17)); sfx(noise_bed(2.2, 40, 160, 0.4, 0.6, 0.3), T["beat2"] + 0.05, 0, db(-22)); cue("thunder: the cloud rolls in", T["beat2"])
rain_bed(T["beat2"] + 0.1, T["b4"] + 0.8, db(-25)); rain_bed(T["b4"], T["wet"] + 0.9, db(-31)); cue("rain", T["beat2"] + 0.1)
sfx(splash(), T["soaked"] + 0.05, -0.1, db(-21)); sfx(splash(), T["soaked"] + 0.22, 0.2, db(-24)); cue("soaked", T["soaked"])
for k, tr in enumerate(CU["runs"]): sfx(whoosh(0.4, 600, 2400), tr + 0.2, 0.6 * np.sin(k * 2.1), db(-31))
for k, tu in enumerate(CU["umbs"]): sfx(puff(0.22), tu, 0.5 * np.sin(k * 1.7), db(-24)); sfx(blip(700 + 90 * k, 0.06), tu + 0.03, 0.5 * np.sin(k * 1.7), db(-31))
cue("everyone runs, umbrellas open", CU["runs"][0])
sfx(whoosh(0.5, 500, 2800), T["forecast"] + 0.05, 0, db(-26)); cue("the board", T["forecast"])
sfx(ding([1046.5, 1568], 0.8), T["wrong"] + 0.02, 0.15, db(-24)); cue("not wrong", T["wrong"])
# the turn: the board flips into your last trade; a low hit; the line falls
f0 = CU["flips"][0]; sfx(whoosh(0.45, 400, 3000), f0 - 0.25, 0, db(-24)); sfx(thud(64, 32, 0.6), f0 + 0.05, 0, db(-18)); cue("the turn: the board flips", f0)
for k in range(4): sfx(blip(440 * 2 ** (-k * 2 / 12), 0.1, -0.1), T["losing"] + 0.05 + k * 0.09, 0.2, db(-25))
cue("losing", T["losing"])
sfx(whoosh(1.0, 300, 3200), T["why"] + 0.05, 0, db(-24)); cue("up over the park", T["why"])
for k, td in enumerate(CU["days"]): sfx(tick(2000 + k * 70, 0.016, 0.35), td, -0.45 + k * 0.1, db(-27))
cue("ten days", CU["days"][0])
for k, tw in enumerate(CU["wet"]): sfx(blip(392 * 2 ** (-k * 2 / 12), 0.12, -0.15), tw, -0.2 + k * 0.2, db(-24))
cue("three get rain", CU["wet"][0])
sfx(ding([698.5, 1046.5], 1.0), T["one5"] + 0.05, 0, db(-24)); cue("you got one of the three", T["one5"])
f1 = CU["flips"][1]; sfx(whoosh(0.45, 400, 3000), f1 - 0.25, 0, db(-25)); sfx(thud(90, 45, 0.3), f1 + 0.05, 0, db(-23)); cue("a plan is a forecast too", f1)
for k, tg in enumerate(CU["greens"]): sfx(tick(2400 + k * 80, 0.016, 0.3), tg, -0.4 + k * 0.12, db(-27))
for k, tr in enumerate(CU["reds"]): sfx(thud(110 - k * 12, 48, 0.28), tr, -0.2 + k * 0.2, db(-21)); sfx(blip(330 - k * 25, 0.12, -0.15), tr + 0.02, -0.2 + k * 0.2, db(-26))
cue("seven win, three lose", CU["greens"][0])
# the rehook: the music holds its breath, one red card
sfx(thud(60, 30, 0.7), T["rehook"] + 0.05, 0, db(-19)); sfx(whoosh(0.6, 300, 2400), T["rehook"] + 0.15, 0, db(-26)); cue("rehook", T["rehook"])
sfx(thud(130, 60, 0.3), T["isnt"] + 0.02, 0, db(-19)); sfx(blip(523.3, 0.12), T["isnt"] + 0.05, 0, db(-25)); cue("not proof (stamp)", T["isnt"])
# the coin
cu, cd = CU["coin"]; sfx(tick(5200, 0.03, 0.2), cu, 0.1, db(-22)); sfx(whoosh(cd - cu, 800, 3600), cu, 0.15, db(-27))
for k in range(int((cd - cu) / 0.06)): sfx(tick(4200 + 300 * (k % 3), 0.012, 0.2), cu + 0.05 + k * 0.06, 0.15, db(-34))
sfx(coin(), cd, 0.15, db(-17)); sfx(coin(), cd + 0.08, 0.1, db(-22)); sfx(ding([1318.5, 1975.5], 0.7), cd + 0.12, 0.15, db(-27)); cue("the coin lands: pass", cd)
for td, c in CU["row1"]: sfx(tick(2500, 0.016, 0.35) if c == "G" else blip(330, 0.07, -0.1), td, -0.15, db(-28 if c == "G" else -27))
for td, c in CU["row2"]: sfx(tick(2700, 0.016, 0.35) if c == "G" else blip(311, 0.07, -0.1), td, 0.15, db(-28 if c == "G" else -26))
cue("the one-trade test", CU["row1"][0][0])
sfx(ding([587.3, 880], 1.0), T["apart"] + 0.05, 0, db(-24)); cue("can't tell them apart", T["apart"])
# one wet day: the rain stops, the sun comes back, the birds come back; the board flips twice
sfx(ding([698.5, 880, 1046.5, 1396.9], 1.6), T["wet"] + 0.1, 0, db(-24)); cue("the sun comes back", T["wet"])
for k in range(10): sfx(chirp(rng.uniform(2600, 3600)), T["wet"] + 0.9 + k * 0.33 + rng.uniform(0, 0.08), rng.uniform(-0.6, 0.6), db(-32))
for k, fx in enumerate(CU["flips"][2:]): sfx(whoosh(0.45, 400, 3000), fx - 0.25, 0, db(-25)); sfx(ding([1046.5, 1568] if k == 0 else [880, 1318.5], 0.8), fx + 0.25, 0, db(-25)); cue("the board flips: still right / still fine", fx)
# the last card: a clear bell, a softer one for the second line, a small one for the check
sfx(ding([698.5, 1046.5, 1396.9], 1.6), T["maybe1"], 0, db(-23)); sfx(ding([523.3, 784], 1.4), T["maybe2"], 0, db(-25)); sfx(ding([784, 1174.7], 1.2), T["use"], 0, db(-27)); cue("last card", T["maybe1"])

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
