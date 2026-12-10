# Soundtrack for "Down the Middle" (episode 59, turn format): soft music + gentle sound effects, all synthesized.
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


def swish(dur=0.45, lo=1200, hi=5200):       # the ball into the net
    n = int(dur * SR); x = signal.sosfilt(signal.butter(2, [lo, hi], btype="band", fs=SR, output="sos"), rng.standard_normal(n)); return x * env_exp(n, dur / 3, 0.01) * 1.6
def chirp(f0, f1, dur=0.12):                 # a bird
    n = int(dur * SR); t = np.arange(n) / SR; f = f0 + (f1 - f0) * (t / dur) ** 0.7; return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / dur) ** 2 * 0.5
def oh(dur=0.9, f=320):                      # a small group going "oh" (a vowel-ish formant on noise)
    n = int(dur * SR); tt = np.arange(n) / SR; out = []
    for ch in range(2):
        x = rng.standard_normal(n); y = signal.sosfilt(signal.butter(2, [f, f * 2.2], btype="band", fs=SR, output="sos"), x) + 0.4 * signal.sosfilt(signal.butter(2, [f * 2.6, f * 4], btype="band", fs=SR, output="sos"), x)
        e = np.minimum(1, tt / 0.08) * np.exp(-np.maximum(0, tt - 0.15) / (dur * 0.35)); out.append(y * e * 2.0)
    return out[0], out[1]

# ───────── music: the busker's song in F major at 100 BPM (a phrase of eight quavers), a bed under the voice
BEAT = 0.6; Q = BEAT / 2
CH = {"F": ["F", "A", "C"], "C": ["C", "E", "G"], "Dm": ["D", "F", "A"], "Bb": ["Bb", "D", "F"], "Gm": ["G", "Bb", "D"], "Am": ["A", "C", "E"], "Dm9": ["D", "F", "A", "E"], "Bbmaj": ["Bb", "D", "F", "A"], "Csus": ["C", "F", "G"]}
ROOT = {"F": "F2", "C": "C2", "Dm": "D2", "Bb": "Bb1", "Gm": "G1", "Am": "A1", "Dm9": "D2", "Bbmaj": "Bb1", "Csus": "C2"}
PROG = [(0, "F"), (T["noise1"], "C"), (T["now1"], "F"), (T["singing1"], "Bb"), (T["turn"], "Dm"), (T["trades2"], "Bb"), (T["why"] + 0.3, "Gm"), (T["b4"], "Dm"), (T["n25"], "Bb"), (T["b5"], "F"), (T["guessed5"], "C"),
        (T["b6"], "F"), (T["day6"], "C"), (T["b7"], "Dm"), (T["b8"], "Bb"), (T["rehook"], "Csus"), (T["b10"], "Dm"), (T["customers10"], "Bb"), (T["twice10"], "F"), (T["b11"], "C"), (T["b12"], "F"), (T["coin12"], "Dm"),
        (T["b13"], "Bbmaj"), (T["maybe2"], "F"), (T["end"] + 0.4, "Dm9"), (DUR, "Dm9")]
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
    d = t1 - t0; lvl = 0.0 if T["rehook"] <= t0 < T["b10"] else 0.75 if t0 >= T["b13"] - 0.1 else 0.45 if t0 < T["now1"] else 1.0
    if lvl == 0: continue
    fr = [hz(f"{n}{3 if n in ('D', 'E', 'F', 'C', 'C#') else 2}") * (2 if n in ("G", "A", "Bb") else 1) for n in CH[c]]
    mus(pad(fr, d), t0 - 0.25, 0, 0.8 * lvl); mus(pad([f * 2 for f in fr[:3]], d, 1.4), t0 - 0.25, 0, 0.24 * lvl); mus(bass(hz(ROOT[c]), d), t0, 0, 0.5 * lvl)
def gtr(f, dur=1.1):                         # a nylon-string pluck: brighter and shorter than the harp
    return pluck(f, dur, 1.15) * 1.1
def radio(f, dur=0.32):                      # the song "a week ago": a scratchy, muffled version of the same note
    n = int(dur * SR); t = np.arange(n) / SR; x = signal.sawtooth(2 * np.pi * f * (1 + 0.03 * np.sin(2 * np.pi * 7 * t)) * t) * 0.5 + rng.standard_normal(n) * 0.55
    x = signal.sosfilt(signal.butter(2, [500, 1800], btype="band", fs=SR, output="sos"), x); x = np.round(x * 6) / 6
    return x * env_exp(n, dur / 2.5, 0.003) * 0.9
PHRASE = ["C5", "A4", "C5", "D5", "C5", "A4", "F4", "G4"]      # the hook: eight quavers, then a beat of rest
def song(t0, t1, kind, gain, pan=0.15, oct=0):
    t = t0; k = 0
    while t < t1 - 0.05:
        i = k % 10
        if i < 8:
            f = hz(PHRASE[i]) * (2 ** oct)
            if kind == "radio": sfx(radio(f * rng.uniform(0.97, 1.03)), t, pan, gain)
            else: mus(kind(f), t, pan, gain * (1.0 if i % 2 == 0 else 0.8))
        k += 1; t += Q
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
        if b in (2, 6): mus(tek(2100), t, -0.2, gain * 0.4)
        k += 1; t += Q
song(0.0, T["now1"] - 0.02, "radio", db(-24))                                   # a week ago: the same phrase, scratchy
song(T["now1"], T["turn"] - 0.1, gtr, 0.5)                                       # now: clear, and you sing along
drums(T["now1"], T["turn"] - 0.2, 0.22)
arp(T["trades2"] + 0.2, T["why"] - 0.1, BEAT, [0, 2, 1, 3], 3, 0.32)             # the turn: lower and slower
arp(T["why"] + 0.4, T["b6"] - 0.25, Q, [0, 2, 3, 2, 4, 3, 2, 1], 3, 0.3)         # the test
song(T["scroll6"] + 0.1, T["rehook"] - 0.15, kalimba, 0.34, -0.1, 1)              # now scroll: the same phrase again, as the coin's jingle
drums(T["scroll6"] + 0.1, T["rehook"] - 0.2, 0.2)
arp(T["isnt"] + 0.5, T["b12"] - 0.2, BEAT, [0, 2, 1, 3], 3, 0.3)                 # the proof: steady
song(T["b12"] + 0.05, T["coin12"] - 0.1, gtr, 0.48)                              # catchy: the busker's phrase
arp(T["coin12"], T["b13"] - 0.3, Q, [0, 2, 4, 2], 4, 0.22, kalimba)             # conviction
for k, n in enumerate(["C5", None, "A4", None, "C5", "D5", None, None, "C5", None, None, "F4"]):   # the last line: the first notes of the phrase, slow
    if n: mus(kalimba(hz(n) * 2, 2.2), T["b13"] + 0.3 + k * BEAT * 0.85, 0.15, 0.22)
t = np.arange(N) / SR; fo = np.minimum(1, (DUR - t) / 1.6) ** 1.2
for ch in MUS: ch *= fo

# ───────── sound effects
cues = []
def cue(name, t): cues.append((round(t, 2), name))
sfx(thud(85, 42, 0.42), 0.0, 0, db(-24)); sfx(ding([587.3, 880, 1174.7], 1.3), 0.0, 0, db(-28)); cue("first frame", 0.0)
# the square: a crowd murmur, footsteps, a few birds
sfx(murmur(DUR), 0.0, 0, db(-36)); sfx(noise_bed(DUR, 200, 1000, 0.11, 0.5, 1.2), 0.0, 0, db(-40)); cue("square air", 0.0)
tb = 0.7
while tb < DUR - 1:
    f0 = rng.uniform(2600, 4200); sfx(chirp(f0, f0 * rng.uniform(1.15, 1.45), rng.uniform(0.07, 0.13)), tb, rng.uniform(-0.8, 0.8), db(rng.uniform(-40, -35))); tb += rng.uniform(2.0, 4.0)
for k in range(8): sfx(tick(420 + 40 * (k % 2), 0.05, 0.8), 0.05 + k * 0.32, -0.3, db(-31))                    # your footsteps as you walk past
# the week: a flip for every day; "Now": the song clears
for k, td in enumerate(CU["days"]): sfx(tick(2600 + 120 * k, 0.03, 0.4), td, 0.1, db(-27)); sfx(blip(660 + 40 * k, 0.06), td + 0.01, 0.1, db(-33))
cue("the days flip", CU["days"][0])
sfx(kalimba(hz("A5"), 1.2), T["beat2"], 0.2, db(-25)); sfx(kalimba(hz("C6"), 1.0), T["beat2"] + 0.1, -0.2, db(-28)); cue("first notes turn gold", T["beat2"])
sfx(whoosh(0.8, 500, 3600), T["now1"] - 0.25, 0, db(-27)); sfx(ding([698.5, 1046.5, 1396.9], 1.1), T["now1"] + 0.02, 0, db(-24)); cue("now: the song", T["now1"])
# the turn: a low hit, the screen becomes a chart, the notes turn into coins
sfx(thud(64, 32, 0.6), T["turn"] + 0.05, 0, db(-19)); sfx(whoosh(1.0, 300, 2600), T["trades2"] - 0.2, 0, db(-25)); cue("the turn: a chart", T["turn"])
for i in range(6): sfx(coin(), T["trades2"] + 0.1 + i * 0.21, rng.uniform(-0.4, 0.4), db(-27))
sfx(whoosh(1.1, 2600, 400), T["why"] + 0.05, 0, db(-26)); cue("here's why", T["why"])
# the test: the word flashes; a tick for every count, a ding on 25
for ts in (T["saw4"], T["words4"], T["know4"] - 0.1, T["up4"]): sfx(blip(880, 0.08), ts, 0.1, db(-27)); sfx(tick(3000, 0.02, 0.3), ts + 0.03, -0.1, db(-30))
sfx(ding([698.5, 1046.5], 0.9), T["n25"] + 0.02, 0, db(-24)); cue("seen 25 times", T["n25"])
for i in range(16): sfx(tick(2800, 0.015, 0.3), T["n25"] + 0.1 + i * 0.11, 0.3 * (1 if i % 2 else -1), db(-33))     # it flashes fast
sfx(blip(392, 1.6, 1.0, 0.2), T["more5b"], 0, db(-28)); cue("the dot slides to good", T["more5b"])
for k, tk in enumerate((T["more5"], T["seen5"], T["word5"], T["more5b"], T["guessed5"])): sfx(blip(523.3 * 2 ** (k / 6), 0.1), tk, 0.2, db(-30))
sfx(ding([698.5, 880, 1046.5], 1.2), T["good5"] + 0.05, 0, db(-24)); cue("good", T["good5"])
# now scroll: a swipe, the feed, the phones popping up every day
sfx(whoosh(0.6, 900, 4200), T["scroll6"] - 0.05, 0, db(-24)); cue("scroll", T["scroll6"])
for i in range(10): sfx(tick(2200, 0.02, 0.4), T["scroll6"] + 0.2 + i * 0.16, 0.3, db(-33))
for tp in CU["phones"]: sfx(blip(1174.7, 0.09), tp, rng.uniform(-0.5, 0.5), db(-27)); sfx(blip(1568, 0.07), tp + 0.07, 0, db(-31))
cue("phones", CU["phones"][0])
for k, td in enumerate(CU["days2"]): sfx(tick(2600 + 120 * k, 0.03, 0.4), td, -0.1, db(-29))
sfx(kalimba(hz("F5"), 1.4), T["feels7"], 0, db(-25)); sfx(kalimba(hz("A5"), 1.3), T["feels7"] + 0.12, 0, db(-27)); cue("feels like one you know", T["feels7"])
sfx(tick(1800, 0.03, 0.5), T["buy8"], 0, db(-24)); sfx(coin(), T["buy8"] + 0.05, 0, db(-22)); sfx(ding([880, 1318.5], 0.8), T["buy8"] + 0.1, 0, db(-25)); cue("you buy", T["buy8"])
# the rehook: the music stops, a low hit; the card flips; a soft note for each question; "It isn't": a thud
sfx(thud(64, 32, 0.6), T["rehook"] + 0.05, 0, db(-20)); sfx(whoosh(0.6, 1200, 400), T["rehook"] + 0.1, 0, db(-27)); cue("rehook", T["rehook"])
for tk in (T["knowing9"] + 0.2, T["name9"] + 0.1, T["feels9"] + 0.1): sfx(blip(330, 0.22, 0.2, 0.3), tk, 0, db(-27))
sfx(thud(58, 30, 0.7), T["isnt"] + 0.02, 0, db(-19)); sfx(blip(220, 0.5, -0.4, 0.3), T["isnt"] + 0.08, 0, db(-25)); cue("it isn't", T["isnt"])
# the proof: a whoosh to the square, a shop bell as the customers walk out, the bars grow, "twice", "no better"
sfx(whoosh(1.0, 2800, 500), T["study10"] - 0.1, 0, db(-27)); cue("one study", T["study10"])
sfx(bell(1318.5), CU["cust"][0] + 0.1, -0.3, db(-28)); sfx(bell(1568), CU["cust"][0] + 0.32, -0.3, db(-31)); cue("the broker's door", CU["cust"][0])
for k in range(12): sfx(tick(500 + 40 * (k % 2), 0.05, 0.8), CU["cust"][0] + 0.2 + k * 0.3, -0.35, db(-34))
sfx(blip(440, 0.45, 0.5, 0.2), T["customers10"], 0, db(-27)); sfx(blip(587.3, 0.5, 0.6, 0.2), T["twice10"], 0, db(-25)); sfx(ding([698.5, 1046.5], 0.9), T["twice10"] + 0.3, 0, db(-25)); cue("twice", T["twice10"])
sfx(blip(392, 0.35, 0.0, 0.2), T["no11"], 0, db(-26)); sfx(blip(392, 0.35, 0.0, 0.2), T["no11"] + 0.25, 0, db(-29)); cue("no better", T["no11"])
# the ending: catchy (the phrase), conviction (a coin and a swell), the golden hour
sfx(bell(1046.5), T["catchy12"], 0.3, db(-27)); cue("catchy", T["catchy12"])
sfx(coin(), T["conviction12"], 0, db(-24)); sfx(whoosh(1.2, 300, 1800), T["conviction12"] - 0.3, 0, db(-29)); cue("conviction", T["conviction12"])
sfx(noise_bed(DUR - T["b13"], 150, 700, 0.1, 0.6, 1.5), T["b13"], 0, db(-38)); cue("evening", T["b13"])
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
