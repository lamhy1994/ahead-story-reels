# Soundtrack for "Neither Cup" (episode 97, turn format): soft music + gentle sound effects, all synthesized.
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

# ───────── music: D minor, 86 BPM. Light and sly on the bridge (a street-game shuffle), a low hit on the turn, a quick pulse in the chat,
# the music holds its breath on the rehook, a falling line when the price crashes, a few slow notes under the last line.
BEAT = 60 / 86
CH = {"Dm": ["D", "F", "A"], "Dm9": ["D", "F", "A", "E"], "Bb": ["Bb", "D", "F"], "Bb7": ["Bb", "D", "F", "A"], "F": ["F", "A", "C"], "C": ["C", "E", "G"], "Gm": ["G", "Bb", "D"], "A": ["A", "C#", "E"], "As": ["A", "D", "E"]}
ROOT = {"Dm": "D2", "Dm9": "D2", "Bb": "Bb1", "Bb7": "Bb1", "F": "F2", "C": "C2", "Gm": "G1", "A": "A1", "As": "A1"}
PROG = [(0, "Dm9"), (T["right1"], "Bb7"), (T["beat2"] + 0.2, "F"), (T["ball1"], "A"), (T["turn"], "Gm"), (T["trading2"], "As"), (T["why"] + 0.4, "Dm"), (T["balls4"], "Bb"),
        (T["b5"], "Gm"), (T["team"], "A"), (T["b6"], "Dm"), (T["zero"], "As"), (T["b7"], "F"), (T["pumping"], "C"), (T["b8"], "Bb"), (T["buy8"], "C"), (T["rehook"], "As"),
        (T["b10"], "Dm"), (T["call10"], "Bb"), (T["sell"], "A"), (T["b11"], "Gm"), (T["top11"], "A"), (T["b12"], "F"), (T["b13"], "C"), (T["maybe1"], "Dm9"), (T["maybe2"], "Bb7"), (T["end"] + 0.4, "Dm9"), (DUR, "Dm9")]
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
    d = t1 - t0; lvl = 0.8 if t0 >= T["maybe1"] - 0.1 else 1.1 if T["b7"] <= t0 < T["rehook"] else 0.82 if T["rehook"] <= t0 < T["b10"] else 1.0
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
arp(0.0, T["turn"] - 0.1, BEAT / 2, [0, 2, 4, 2, 3, 5, 4, 2], 4, 0.3, kalimba, 0.04)               # the bridge: light and sly
drums(0.0, T["turn"] - 0.2, 0.15)
arp(T["trading2"] + 0.2, T["why"] - 0.1, BEAT, [0, 2, 1, 3], 3, 0.32)                               # the turn: slower, lower
arp(T["why"] + 0.5, T["b7"] - 0.2, BEAT / 2, [0, 2, 3, 2, 4, 3, 2, 1], 3, 0.34)                    # the cups, his team, zero
drums(T["b5"], T["b7"] - 0.3, 0.18)
arp(T["b7"] + 0.2, T["rehook"] - 0.15, BEAT / 4, [0, 2, 4, 5, 4, 2, 3, 5], 3, 0.3)                 # the chat: a quick pulse (holds its breath on the rehook)
drums(T["chat7"], T["rehook"] - 0.2, 0.26)
arp(T["b10"] + 0.3, T["b11"] - 0.1, BEAT / 2, [0, 1, 2, 3, 4, 5, 4, 3], 3, 0.36)                   # he called it, they sell
drums(T["called"], T["b12"] - 0.3, 0.22)
arp(T["b11"], T["b12"] - 0.3, BEAT / 2, [5, 4, 3, 2, 1, 0, 1, 2], 3, 0.34)                          # 412 pumps: a falling line
arp(T["b12"] + 0.3, T["maybe1"] - 0.4, BEAT, [0, 2, 1, 3], 3, 0.28)                                 # back on the bridge: steady
MEL = ["A4", None, "F4", "D4", None, "F4", "E4", None, "D4", None, None, "A3"]                       # the last line: a few slow notes, then quiet
for k, n in enumerate(MEL):
    if n: mus(kalimba(hz(n) * 2, 2.2), T["maybe1"] + 0.2 + k * BEAT, 0.15, 0.22)
t = np.arange(N) / SR; fo = np.minimum(1, (DUR - t) / 1.6) ** 1.2
for ch in MUS: ch *= fo

# ───────── sound effects
cues = []
def cue(name, t): cues.append((round(t, 2), name))
def slide(dur=0.34):                                                                                # a plastic cup sliding on cardboard
    n = int(dur * SR); x = rng.standard_normal(n); b, a = signal.butter(2, [900 / (SR / 2), 3200 / (SR / 2)], btype="band"); y = signal.lfilter(b, a, x)
    e = np.sin(np.pi * np.linspace(0, 1, n)) ** 1.5; return y * e * 0.5
def clack(f=1400):                                                                                  # a cup put down
    n = int(0.06 * SR); t_ = np.arange(n) / SR; return (np.sin(2 * np.pi * f * t_) * 0.5 + rng.standard_normal(n) * 0.35) * env_exp(n, 0.012, 0.001)
def cheer(dur=1.4):                                                                                 # a small street cheer
    return noise_bed(dur, 500, 2600, 1.2, 0.6, 0.3)
def buzz():                                                                                         # a phone notification
    n = int(0.16 * SR); t_ = np.arange(n) / SR; return np.sin(2 * np.pi * 1318.5 * t_) * env_exp(n, 0.05, 0.002) * 0.6 + np.sin(2 * np.pi * 1975.5 * t_) * env_exp(n, 0.04, 0.002) * 0.4
sfx(thud(85, 42, 0.42), 0.0, 0, db(-24)); sfx(ding([587.3, 880, 1174.7], 1.3), 0.0, 0, db(-26)); cue("first frame", 0.0)
sfx(murmur(T["b7"] + 0.3), 0.0, 0, db(-34)); sfx(murmur(DUR - T["b12"] - 0.2), T["b12"] + 0.2, 0, db(-37)); cue("bridge murmur", 0.0)
sfx(noise_bed(DUR, 120, 700, 0.07, 0.4, 2.0), 0.0, 0, db(-40))                                       # the river, low
for t0, t1 in CU["swaps"]: sfx(slide(t1 - t0 + 0.05), t0, rng.uniform(-0.2, 0.2), db(-27)); sfx(clack(1500), t1, 0, db(-31))
cue("cups shuffle", CU["swaps"][0][0])
for k, tt in enumerate([T["left1"], T["right1"]]): sfx(blip(880 if k == 0 else 1046.5, 0.09), tt + 0.05, -0.3 + 0.6 * k, db(-27))
cue("LEFT? RIGHT?", T["left1"])
# beat 2: the right cup lifts, the ball is there, the man in green cheers
sfx(whoosh(0.35, 800, 3000), T["beat2"], 0.2, db(-29)); sfx(ding([1318.5, 1975.5], 0.8), T["beat2"] + 0.2, -0.3, db(-24)); sfx(coin(), T["beat2"] + 0.25, -0.3, db(-26))
sfx(cheer(1.4), T["beat2"] + 0.2, -0.2, db(-28)); cue("beat 2: the ball, WIN!", T["beat2"])
for l0, l1 in CU["lifts"]: sfx(clack(1200), l1, 0, db(-31))
sfx(whoosh(0.5, 600, 3000), T["wordOut"], 0, db(-28)); cue("the word lifts", T["wordOut"])
# the turn: a low hit, bars burst out of the river
sfx(thud(64, 32, 0.6), T["turn"] + 0.1, 0, db(-18)); sfx(whoosh(1.0, 200, 2600), T["turn"] + 0.05, 0, db(-24)); cue("the turn", T["turn"])
for tc, up in CU["candles"][:18]:
    if tc < T["why"]: sfx(blip(880 if up else 440, 0.06, 0.15 if up else -0.1), tc, rng.uniform(-0.5, 0.5), db(-30))
# here's why: down to the box; empty, empty; the ball in his hand
sfx(whoosh(0.7, 2600, 400), T["why"] + 0.05, 0, db(-25))
for k in range(2): sfx(tick(700, 0.04, 0.7), T["neither"] + 0.2 + 0.45 * k, -0.3 + 0.6 * k, db(-27)); sfx(blip(330, 0.16, -0.2), T["neither"] + 0.22 + 0.45 * k, -0.3 + 0.6 * k, db(-27))
cue("empty, empty", T["neither"])
sfx(ding([1567.98, 2093, 2637], 1.2), T["reveal"] + 0.1, 0.2, db(-22)); cue("the ball in his hand", T["reveal"])
# his team: red rings, the lookout
sfx(whoosh(0.8, 300, 2400), T["b5"] + 0.05, 0, db(-26))
for k in range(6): sfx(blip(392 * (1 + 0.06 * k), 0.08), T["his5"] + k * 0.06, -0.6 + 0.24 * k, db(-28))
sfx(thud(90, 45, 0.3), T["team"], 0, db(-23)); cue("his team", T["his5"])
# your chance: 0
sfx(ding([880, 1318.5], 0.8), T["regulator"], 0, db(-27)); sfx(thud(70, 36, 0.5), T["zero"], 0, db(-19)); sfx(blip(220, 0.3, -0.3), T["zero"] + 0.03, 0, db(-25)); cue("zero", T["zero"])
# the chat: the camera rises, bars shoot up out of the river, phones buzz, wins pop, you buy
sfx(whoosh(1.2, 200, 2800), T["b7"], 0, db(-23)); cue("the chat", T["b7"])
for tc, up in CU["candles"][18:22]: sfx(blip(659.3 * (1.0 + 0.12 * (tc - CU["candles"][18][0])), 0.1, 0.4), tc, 0.1, db(-25))
for k in range(5): sfx(buzz(), T["posting"] + k * 0.17, -0.6 + 0.3 * k, db(-27))
cue("wins pop", T["posting"])
sfx(ding([1046.5, 1568], 0.7), T["buy8"] + 0.02, 0.3, db(-24)); sfx(coin(), T["buy8"] + 0.05, 0.3, db(-26)); cue("you buy", T["buy8"])
# the rehook: a low hit, the music holds its breath, a spotlight
sfx(thud(64, 32, 0.6), T["rehook"] + 0.05, 0, db(-20)); sfx(whoosh(0.7, 300, 2400), T["rehook"] + 0.15, 0, db(-26)); sfx(noise_bed(T["b10"] - T["rehook"], 1200, 4200, 0.3, 0.3, 0.3), T["rehook"], 0, db(-38)); cue("rehook", T["rehook"])
# he called it; they buy before the call; the spike; they sell into you
sfx(whoosh(1.0, 400, 2600), T["b10"] + 0.1, 0, db(-25)); sfx(ding([880, 1318.5], 0.7), T["called"], 0, db(-27)); cue("he called it", T["called"])
for k in range(3): sfx(blip(587.3, 0.07), T["before10"] + k * 0.08, -0.4, db(-27))
sfx(bell(880), T["call10"], 0, db(-25)); cue("the call", T["call10"])
for k in range(4): sfx(blip(659.3 * 2 ** ([0, 4, 7, 12][k] / 12), 0.09), T["call10"] + 0.05 + k * 0.18, 0.2, db(-26))
for k in range(3): sfx(blip(392 * 2 ** (-k / 12), 0.14, -0.3), T["sell"] + k * 0.1, 0.3, db(-25))
sfx(thud(80, 40, 0.35), T["into"], 0.3, db(-22)); cue("they sell into you", T["sell"])
# 412 pumps: the top within minutes; the crash
sfx(ding([587.3, 880, 1174.7], 1.2), T["n412"], 0, db(-25)); cue("412 pumps", T["n412"])
for k, (tc, up) in enumerate(CU["candles"][22:]): sfx(blip(392 * 2 ** (-k / 12), 0.12, -0.25), tc, -0.2 + 0.05 * k, db(-27))
sfx(whoosh(1.6, 2600, 200), T["minutes"], 0, db(-24)); sfx(thud(58, 30, 0.8), T["seconds"], 0, db(-20)); cue("the crash", T["minutes"])
# the hit: the cups lift again, empty; the chart sinks; too late
sfx(whoosh(1.4, 300, 2400), T["b12"] + 0.05, 0, db(-26))
sfx(blip(330, 0.18, -0.2), T["gone12"], -0.2, db(-26)); sfx(blip(330, 0.18, -0.2), T["gone12"] + 0.15, 0.2, db(-27)); cue("empty again", T["gone12"])
sfx(noise_bed(1.8, 80, 600, 0.4, 0.4, 0.6), T["tops13"] - 0.1, 0, db(-27)); sfx(blip(220, 0.4, -0.4), T["tops13"] + 0.1, 0.3, db(-25)); cue("the chart sinks, too late", T["tops13"])
# the end: the team walks off laughing, you alone; the last card
sfx(cheer(1.8), T["leave"] + 0.4, -0.6, db(-34))
k = 0; ts = T["leave"]
while ts < T["leave"] + 4.5: sfx(tick(650 + 80 * (k % 3), 0.035, 0.75), ts, -0.3 - 0.1 * (k % 4), db(-33)); ts += 0.21; k += 1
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
