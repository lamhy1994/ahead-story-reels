# Soundtrack for "The Hundred-Year Flood" (episode 81, turn format): soft music + water and street sounds, all synthesized.
# Reads audio/cues.json (exported from the scene) so every sound sits on the picture.
import json, numpy as np, soundfile as sf
from scipy import signal
SR = 48000
CU = json.load(open("audio/cues.json")); T = CU["T"]; DUR = CU["DUR"]; N = int(DUR * SR)
OPEN = CU.get("open", {}); ARM = CU.get("arm", "N")
rng = np.random.default_rng(8120)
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
def pluck(f, dur=1.9, bright=1.0):
    n = int(dur * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for k in range(1, 11):
        if f * k > 9000: break
        x += (bright ** (k - 1)) / k ** 1.15 * np.sin(2 * np.pi * f * k * (1 + 0.0004 * k * k) * t) * np.exp(-t * (1.7 + 0.85 * k))
    a = int(0.003 * SR); x[:a] *= np.linspace(0, 1, a); return x * 0.6
def kalimba(f, dur=1.3):
    n = int(dur * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.32) + 0.3 * np.sin(2 * np.pi * f * 3.01 * t) * np.exp(-t / 0.07) + 0.12 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t / 0.03)
    a = int(0.002 * SR); x[:a] *= np.linspace(0, 1, a); return x * 0.5
def pad(freqs, dur, att=0.9, rel=1.4):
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
def murmur(dur):
    n = int(dur * SR); t = np.arange(n) / SR; out = []
    for ch in range(2):
        x = rng.standard_normal(n); x = signal.sosfilt(signal.butter(2, [280, 1500], btype="band", fs=SR, output="sos"), x)
        am = signal.sosfilt(signal.butter(2, 5, btype="low", fs=SR, output="sos"), np.abs(rng.standard_normal(n))); am = am / (am.max() + 1e-9)
        out.append(x * (0.35 + 0.65 * am) * np.minimum(1, t / 0.8) * np.minimum(1, (dur - t) / 0.8))
    return out[0], out[1]
def rise(dur=0.8, f0=300, f1=1200):
    n = int(dur * SR); tt = np.arange(n) / SR; f = f0 * (f1 / f0) ** (tt / dur); ph = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(ph) + 0.25 * np.sin(2 * ph)) * np.minimum(1, tt / 0.03) * np.minimum(1, (dur - tt) / 0.12) * 0.5
def fall(dur=0.7, f0=880, f1=220): return rise(dur, f0, f1)
def click(): n = int(0.05 * SR); x = rng.standard_normal(n) * env_exp(n, 0.004, 0.0003); return signal.sosfilt(signal.butter(2, [1500, 9000], btype="band", fs=SR, output="sos"), x) * 1.4
# water
def rush(dur, lo=200, hi=2400, fade=0.8):             # running water: band noise with a slow churn
    n = int(dur * SR); t = np.arange(n) / SR; out = []
    for ch in range(2):
        x = signal.sosfilt(signal.butter(2, [lo, hi], btype="band", fs=SR, output="sos"), rng.standard_normal(n))
        am = signal.sosfilt(signal.butter(1, 9, btype="low", fs=SR, output="sos"), np.abs(rng.standard_normal(n))); am /= am.max() + 1e-9
        out.append(x * (0.55 + 0.45 * am) * np.minimum(1, t / fade) * np.minimum(1, (dur - t) / fade))
    return out[0], out[1]
def plip(f=None):                                     # a drop in water: a quick upward-bending sine with a soft tail
    f = f or rng.uniform(500, 900); n = int(0.16 * SR); t = np.arange(n) / SR; ff = f * (1 + 1.6 * (1 - np.exp(-t / 0.02))); return np.sin(2 * np.pi * np.cumsum(ff) / SR) * env_exp(n, 0.035, 0.001) * 0.7
def splash(dur=0.5):                                  # something heavy into water
    n = int(dur * SR); x = signal.sosfilt(signal.butter(2, [350, 4500], btype="band", fs=SR, output="sos"), rng.standard_normal(n)); return x * env_exp(n, dur / 4, 0.004) * 1.2 + thud(110, 60, dur) * 0.4
def gurgle(dur=1.6):                                  # water draining: bubbling low band
    n = int(dur * SR); t = np.arange(n) / SR; x = signal.sosfilt(signal.butter(2, [120, 900], btype="band", fs=SR, output="sos"), rng.standard_normal(n))
    am = (np.sin(2 * np.pi * 7 * t + 2 * np.sin(2 * np.pi * 1.3 * t)) * 0.5 + 0.5) ** 2; return x * am * np.sin(np.pi * t / dur) ** 0.8 * 1.3
def bagthud(): return thud(120, 55, 0.28) * 0.9 + signal.sosfilt(signal.butter(2, [200, 1200], btype="band", fs=SR, output="sos"), rng.standard_normal(int(0.28 * SR))) * env_exp(int(0.28 * SR), 0.03, 0.002) * 0.6

# ───────── music: D minor, 88 BPM. Light and quick in the street, a low turn, a steady groove while the years and the trades tick,
# the music holds its breath on the rehook, a few slow notes under the last line.
BEAT = 60 / 88
CH = {"Dm": ["D", "F", "A"], "Dm9": ["D", "F", "A", "E"], "Bb": ["Bb", "D", "F"], "Bb7": ["Bb", "D", "F", "A"], "F": ["F", "A", "C"], "C": ["C", "E", "G"], "Gm": ["G", "Bb", "D"], "A": ["A", "C#", "E"], "As": ["A", "D", "E"]}
ROOT = {"Dm": "D2", "Dm9": "D2", "Bb": "Bb1", "Bb7": "Bb1", "F": "F2", "C": "C2", "Gm": "G1", "A": "A1", "As": "A1"}
PROG = [(0, "Dm9"), (T["beat2"], "Bb7"), (T["street"], "F"), (T["turn"], "Gm"), (T["why"], "As"), (T["b4"], "Dm"), (T["hy"], "Bb"), (T["b5"], "Gm"), (T["hund5"], "A"),
        (T["every5"], "Dm"), (T["b6"], "Bb"), (T["mort"], "F"), (T["four6"], "C"), (T["b7"], "Dm"), (T["move"], "Gm"), (T["wipes"], "A"), (T["rehook"], "As"),
        (T["b9"], "Dm"), (T["once"], "Bb"), (T["b10"], "F"), (T["four10"], "C"), (T["ahund"], "Gm"), (T["six"], "A"), (T["b11"], "Dm"), (T["you11"], "Bb"),
        (T["b12"], "Dm9"), (T["maybe2"], "Bb7"), (T["end"] + 0.4, "Dm9"), (DUR, "Dm9")]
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
    d = t1 - t0; lvl = 0.8 if t0 >= T["b12"] - 0.1 else 0.7 if T["rehook"] <= t0 < T["b9"] else 1.0
    fr = [hz(f"{n}{3 if n in ('D', 'E', 'F', 'C', 'C#') else 2}") * (2 if n in ("G", "A", "Bb") else 1) for n in CH[c]]
    mus(pad(fr, d), t0 - 0.25, 0, 0.9 * lvl); mus(pad([f * 2 for f in fr[:3]], d, 1.4), t0 - 0.25, 0, 0.28 * lvl); mus(bass(hz(ROOT[c]), d), t0, 0, 0.55 * lvl)
def arp(t0, t1, step, pat, lo, gain, kind=pluck):
    k = 0; t = t0
    while t < t1 - 0.05:
        ts = tones(chord_at(t + 0.02), lo); f = ts[pat[k % len(pat)] % len(ts)]
        mus(kind(f), t, 0.35 * np.sin(k * 1.9), gain * (1.0 if k % 2 == 0 else 0.72)); k += 1; t += step
def drums(t0, t1, gain):
    t = t0; k = 0
    while t < t1 - 0.1:
        b = k % 8
        if b in (0, 5): mus(doum(), t, 0, gain)
        if b in (2, 3, 6): mus(tek(1900 if b != 3 else 2300), t, 0.25 if b == 3 else -0.2, gain * (0.34 if b == 3 else 0.42))
        k += 1; t += BEAT / 2
arp(0.0, T["turn"] - 0.1, BEAT / 2, [0, 2, 4, 2, 3, 5, 4, 2], 4, 0.28, kalimba)                    # the street: light and quick
arp(T["turn"] + 0.3, T["why"] - 0.1, BEAT, [0, 2, 1, 3], 3, 0.34)                                 # the turn: slower, lower
arp(T["why"] + 0.4, T["rehook"] - 0.15, BEAT / 2, [0, 2, 3, 2, 4, 3, 2, 1], 3, 0.34)              # the years tick over the town
drums(T["b5"] + 0.2, T["rehook"] - 0.3, 0.19)
arp(T["b9"] + 0.3, T["b12"] - 0.4, BEAT / 2, [0, 2, 1, 3, 2, 4, 3, 1], 3, 0.34)                   # the trades tick, the split screen
drums(T["b10"] - 0.2, T["b12"] - 0.5, 0.17)
MEL = ["A4", None, "F4", "D4", None, "F4", "E4", None, "D4", None, None, "A3"]                       # the last lines: a few slow notes, then quiet
for k, n in enumerate(MEL):
    if n: mus(kalimba(hz(n) * 2, 2.2), T["b12"] + 0.3 + k * BEAT, 0.15, 0.22)
t = np.arange(N) / SR; fo = np.minimum(1, (DUR - t) / 1.6) ** 1.2
for ch in MUS: ch *= fo

# ───────── sound effects
cues = []
def cue(name, t): cues.append((round(t, 2), name))
sfx(thud(85, 42, 0.42), 0.0, 0, db(-24)); sfx(ding([587.3, 880, 1174.7], 1.3), 0.0, 0, db(-28)); cue("first frame", 0.0)
# the flood: the river rushing over the wall (loud until the water drains), the street murmur, drops and small splashes
riv_end = T["b5"] + 0.6
sfx(rush(riv_end, 180, 2600, 0.3), 0.0, 0, db(-27)); cue("the river pours over the wall", 0.0)
sfx(rush(DUR, 120, 900, 1.5), 0.0, 0, db(-38)); sfx(murmur(T["b5"]), 0.0, -0.2, db(-35)); cue("water and voices in the street", 0.0)
for k in range(14): sfx(plip(), 0.25 + k * 0.27 + rng.uniform(-0.05, 0.05), rng.uniform(-0.7, 0.7), db(-31))
for tb in CU["bags"]: sfx(bagthud(), tb + 0.02, 0.1, db(-21)); sfx(splash(0.35), tb + 0.05, 0.1, db(-31)); cue("you lay a sandbag", tb)
# beat 2: the water reaches last year's mark (a low note and a small alarm-like bell)
sfx(thud(70, 36, 0.5), T["beat2"], 0, db(-20)); sfx(ding([622.3, 932.3], 0.9), T["beat2"] + 0.02, 0, db(-25)); sfx(blip(880, 0.18, -0.2), T["beat2"] + 0.25, 0, db(-27)); cue("the water reaches last year's mark", T["beat2"])
sfx(splash(0.6), T["again"] + 0.05, -0.3, db(-27)); cue("again", T["again"])
# the turn: a low hit; the river-level screen flips to a trading chart; the candles tick in
sfx(thud(64, 32, 0.6), T["turn"] + 0.05, 0, db(-18)); sfx(whoosh(0.7, 300, 2800), T["turn"] - 0.1, 0, db(-23)); cue("the turn", T["turn"])
sfx(click(), T["flip"] - 0.02, 0, db(-21)); sfx(blip(1046.5, 0.1, 0.1), T["flip"] + 0.03, 0, db(-27)); cue("the screen flips", T["flip"])
for k in range(22): sfx(tick(2200 + 40 * k, 0.014, 0.45), T["flip"] + 0.1 + k * 0.035, -0.5 + 0.045 * k, db(-33))
sfx(whoosh(0.6, 400, 3200), T["why"] + 0.1, 0, db(-25)); sfx(ding([392, 587.3], 1.0), T["why"] + 0.3, 0, db(-26)); cue("here's why", T["why"])
# last year: the mark pulses; "a hundred-year flood"; the water drains away; "that's not a date" (struck out)
sfx(blip(659.3, 0.16, -0.1), T["last"] + 0.02, 0, db(-27)); sfx(ding([523.3, 784], 0.9), T["hy"] + 0.02, 0, db(-26)); cue("a hundred-year flood", T["hy"])
sfx(gurgle(2.6), T["b4"] + 0.45, 0, db(-25)); cue("the water drains", T["b4"] + 0.45)
sfx(thud(90, 40, 0.4), T["date"] + 0.03, 0, db(-21)); sfx(click(), T["date"] + 0.01, 0, db(-25)); cue("not a date", T["date"])
sfx(whoosh(1.6, 250, 2400), T["date"] + 0.1, 0, db(-25)); cue("rising over the town", T["date"] + 0.1)
# one in a hundred, every year: a year tick each year, a drop for every lot that floods; "one in four"
for k, ty in enumerate(CU["years"]): sfx(tick(2600 + (k % 4) * 150, 0.018, 0.4), ty, 0.2 * np.sin(k), db(-32))
for k, tr_ in enumerate(CU["riv"]): sfx(plip(640 + 30 * (k % 7)), tr_, rng.uniform(-0.6, 0.6), db(-26)); sfx(kalimba(hz("A5") if k % 2 else hz("D6"), 0.6), tr_ + 0.01, rng.uniform(-0.4, 0.4), db(-34))
cue("years tick, lots flood", CU["years"][0])
sfx(ding([587.3, 880, 1174.7], 1.3), T["four6"] + 0.02, 0, db(-23)); cue("one in four", T["four6"])
# your trade: down to the chart; the move that wipes you out: a falling tone, a thud, the chart floods; then it drains
sfx(whoosh(1.2, 300, 2600), T["b7"] + 0.15, 0, db(-25)); cue("down to the chart", T["b7"] + 0.15)
sfx(fall(0.75, 820, 150), T["move"] + 0.05, 0.2, db(-23)); sfx(thud(60, 30, 0.7), T["wipes"] + 0.1, 0, db(-17)); sfx(rush(1.3, 250, 2200, 0.2), T["wipes"] + 0.12, 0, db(-24)); cue("wiped out: the chart floods", T["wipes"])
# the rehook: the music holds its breath; the chart drains; twenty trades come back (a tick each, a rising blip at each dip)
sfx(gurgle(0.8), T["rehook"] + 0.05, 0, db(-28)); sfx(thud(64, 32, 0.6), T["rehook"] + 0.05, 0, db(-21)); cue("rehook", T["rehook"])
for k, tb in enumerate(CU["back"]): sfx(tick(2400 + 60 * (k % 5), 0.016, 0.4), tb, -0.4 + 0.04 * k, db(-31))
for td in CU["dips"]: sfx(fall(0.25, 700, 420), td, 0.2, db(-29)); sfx(rise(0.35, 420, 900), td + 0.3, 0.2, db(-28)); sfx(blip(1174.7, 0.12, 0.1), td + 0.5, 0.2, db(-27))
cue("trades that came back", CU["back"][0])
sfx(blip(784, 0.3, 0.3), T["proof"] - 0.05, 0, db(-27)); cue("feels like proof", T["proof"])
# it isn't: up over the town again; one in a hundred a trade; thirty trades, then a hundred: a tick each trade, a low knock for every account wiped out
sfx(thud(70, 34, 0.55), T["isnt"] + 0.02, 0, db(-20)); sfx(whoosh(1.4, 250, 2400), T["isnt"] + 0.25, 0, db(-26)); cue("it isn't", T["isnt"])
for k, tt in enumerate(CU["trades"]): sfx(tick(2900 + (k % 3) * 120, 0.012, 0.4), tt, 0.25 * np.sin(k * 0.7), db(-35))
for k, tw in enumerate(CU["trd"]): sfx(thud(150 + 10 * (k % 5), 70, 0.16), tw, rng.uniform(-0.6, 0.6), db(-29)); sfx(blip(330 + 15 * (k % 4), 0.08, -0.3), tw + 0.01, rng.uniform(-0.5, 0.5), db(-35))
cue("trades tick, accounts wiped out", CU["trades"][0])
sfx(ding([587.3, 880], 0.7), T["four10"] + 0.02, 0, db(-26)); cue("one in four, again", T["four10"])
sfx(thud(80, 38, 0.5), T["six"] + 0.03, 0, db(-21)); sfx(ding([466.2, 698.5], 1.0), T["six"] + 0.05, 0, db(-25)); cue("over six in ten", T["six"])
# the screen splits: the river's thirty years tick slowly (soft drops), your thirty trades in a blink (clicks)
sfx(whoosh(1.2, 300, 2400), T["b11"] + 0.15, 0, db(-26)); cue("down to the split screen", T["b11"] + 0.15)
for ty in CU["calY"]: sfx(plip(560), ty, -0.4, db(-30))
for tc in CU["calT"]: sfx(tick(3400, 0.012, 0.3), tc, 0.4, db(-29))
sfx(ding([698.5, 1046.5], 1.0), T["trades11"] + 0.25, 0.3, db(-25)); cue("the same thirty", T["trades11"])
# the board: every change ticks (OPEN text = board)
for k, tb in enumerate(CU["board"]): sfx(tick(3000 + (k % 3) * 250, 0.02, 0.35), tb + 0.01, 0.0, db(-31))
cue("board changes", CU["board"][0])
# sunset: the river lapping at the wall; the last card: a clear bell, a softer one for its second line, a small one for the check
sfx(rush(DUR - T["b12"] + 0.2, 150, 1200, 1.2), T["b12"] - 0.2, 0, db(-33)); sfx(noise_bed(DUR - T["b12"], 150, 700, 0.1, 0.6, 1.5), T["b12"], 0, db(-38)); cue("sunset by the river", T["b12"])
for k in range(6): sfx(plip(480 + 40 * k), T["b12"] + 0.6 + k * 0.9, -0.3 + 0.12 * k, db(-33))
sfx(ding([587.3, 880, 1174.7], 1.6), T["maybe1"] + 0.05, 0, db(-23)); sfx(ding([523.3, 784], 1.4), T["maybe2"] - 0.1, 0, db(-25)); sfx(ding([784, 1174.7], 1.2), T["use"], 0, db(-27)); cue("last card", T["maybe1"])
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
