# Soundtrack for "Five Thousandths" (episode 117, turn format): a quick, bright bed under the sprint and the roar at the line, camera shutters and the photo beep, a low hit at the turn, a tick for every trade, a breath at the rehook, a few slow notes under the last line. All synthesized.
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


def cheer(dur=1.6, lo=450, hi=3400):         # a crowd cheering: band noise with a quick swell and wobble
    n = int(dur * SR); t = np.arange(n) / SR; out = []
    for ch in range(2):
        x = signal.sosfilt(signal.butter(2, [lo, hi], btype="band", fs=SR, output="sos"), rng.standard_normal(n))
        am = signal.sosfilt(signal.butter(2, 9, btype="low", fs=SR, output="sos"), np.abs(rng.standard_normal(n))); am = am / (am.max() + 1e-9)
        e = np.minimum(1, t / 0.1) * np.exp(-np.maximum(0, t - 0.35) / (dur / 2.2)); out.append(x * (0.4 + 0.6 * am) * e)
    return out[0], out[1]
def clink():                                 # two glasses touching
    f = rng.uniform(2600, 3600); n = int(0.3 * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.09) + 0.5 * np.sin(2 * np.pi * f * 2.3 * t) * np.exp(-t / 0.05)
    a = int(0.0008 * SR); x[:a] *= np.linspace(0, 1, a); return x * 0.45
def voices(f, dur, formants=((700, 1.0), (1150, 0.5), (2600, 0.2)), n_v=6):   # a group singing one vowel ("oh") on a note: detuned saws through formant filters
    n = int(dur * SR); t = np.arange(n) / SR; l = np.zeros(n); r = np.zeros(n)
    for k in range(n_v):
        det = 1 + rng.uniform(-0.012, 0.012); vib = 1 + 0.006 * np.sin(2 * np.pi * rng.uniform(4.5, 6) * t + rng.uniform(0, 6))
        s = signal.sawtooth(2 * np.pi * np.cumsum(f * det * vib) / SR); y = np.zeros(n)
        for fc, g in formants: y += g * signal.sosfilt(signal.butter(2, [fc * 0.8, fc * 1.25], btype="band", fs=SR, output="sos"), s)
        pan = rng.uniform(-0.8, 0.8); l += y * np.sqrt((1 - pan) / 2); r += y * np.sqrt((1 + pan) / 2)
    e = np.minimum(1, t / 0.06) * np.minimum(1, np.maximum(0, (dur - t) / 0.12)); return l * e / n_v, r * e / n_v
def chant(t0, t1, gain):                     # a terrace song: oh, oh-oh-oh, oh-oh (a simple made-up tune)
    tune = [("G4", 0.5), ("G4", 0.25), ("A4", 0.25), ("B4", 0.5), ("G4", 0.5), ("D5", 0.75), ("B4", 0.25), ("A4", 0.5), ("G4", 0.5)]
    t = t0; k = 0
    while t < t1 - 0.2:
        nm, b = tune[k % len(tune)]; d = b * BEAT * 1.6
        sfx(voices(hz(nm) / 2, min(d * 0.95, t1 - t)), t, 0, gain); sfx(voices(hz(nm), min(d * 0.95, t1 - t), n_v=4), t, 0, gain * 0.5); t += d; k += 1


# ───────── music: A major, 112 BPM. Quick under the sprint, lower at the turn, steady through the numbers, a breath at the rehook, slow notes at the end.
BEAT = 60 / 112
CH = {"A": ["A", "C#", "E"], "Amaj7": ["A", "C#", "E", "G#"], "D": ["D", "F#", "A"], "Dmaj7": ["D", "F#", "A", "C#"], "E": ["E", "G#", "B"], "F#m": ["F#", "A", "C#"], "Bm": ["B", "D", "F#"], "Bm7": ["B", "D", "F#", "A"], "C#m": ["C#", "E", "G#"], "Esus": ["E", "A", "B"]}
ROOT = {"A": "A1", "Amaj7": "A1", "D": "D2", "Dmaj7": "D2", "E": "E2", "F#m": "F#1", "Bm": "B1", "Bm7": "B1", "C#m": "C#2", "Esus": "E2"}
PROG = [(0, "A"), (T["beat2"] + 0.3, "D"), (T["never"], "E"), (T["turn"], "F#m"), (T["same"], "Bm7"), (T["why"] + 0.3, "E"), (T["b4"], "A"), (T["five"], "D"),
        (T["b5"], "F#m"), (T["b6"], "Bm"), (T["ever"], "E"), (T["b7"], "A"), (T["f53"], "D"), (T["f52"], "E"),
        (T["rehook"], "F#m"), (T["half"], "C#m"), (T["b9"], "D"), (T["b10"], "Bm7"), (T["eight"], "E"), (T["ten"], "F#m"),
        (T["b11"], "D"), (T["one11b"], "E"), (T["b12"], "Dmaj7"), (T["luckier"], "Esus"), (T["end"] + 0.4, "Amaj7"), (DUR, "Amaj7")]
def chord_at(t):
    c = PROG[0][1]
    for tt, cc in PROG:
        if t >= tt - 1e-6: c = cc
    return c
def tones(c, lo_oct):
    out = []
    for o in (lo_oct, lo_oct + 1):
        for nn in CH[c][:3]: out.append(hz(f"{nn}{o}"))
    out.sort(); return out
for (t0, c), (t1, _) in zip(PROG[:-1], PROG[1:]):
    d = t1 - t0; lvl = 0.8 if t0 >= T["b12"] - 0.1 else 0.55 if T["rehook"] - 0.05 <= t0 < T["b9"] else 1.0
    fr = [hz(f"{nn}{3 if nn in ('C#', 'D', 'E', 'F#') else 2}") * (2 if nn in ("G#", "A", "B") else 1) for nn in CH[c]]
    mus(pad(fr, d), t0 - 0.25, 0, 0.9 * lvl); mus(pad([f * 2 for f in fr[:3]], d, 1.4), t0 - 0.25, 0, 0.24 * lvl); mus(bass(hz(ROOT[c]), d), t0, 0, 0.55 * lvl)
def arp(t0, t1, step, pat, lo, gain, kind=pluck, sw=0.0):
    k = 0; t = t0
    while t < t1 - 0.05:
        ts = tones(chord_at(t + 0.02), lo); f = ts[pat[k % len(pat)] % len(ts)]
        mus(kind(f), t + (sw if k % 2 else 0), 0.35 * np.sin(k * 1.9), gain * (1.0 if k % 2 == 0 else 0.72)); k += 1; t += step
def clap(): n = int(0.12 * SR); x = signal.sosfilt(signal.butter(2, [900, 3800], btype="band", fs=SR, output="sos"), rng.standard_normal(n)); return x * env_exp(n, 0.03, 0.001) * 1.4
def drums(t0, t1, gain, half=False):
    t = t0; k = 0
    while t < t1 - 0.1:
        b = k % 8
        if b in (0, 4) or (not half and b in (3,)): mus(doum(), t, 0, gain)
        if b in (2, 6): mus(clap(), t, 0.15, gain * 0.5)
        if b % 2 == 1: mus(tek(3000), t, -0.2, gain * 0.25)
        k += 1; t += BEAT / 2
arp(0.0, T["turn"] - 0.1, BEAT / 4, [0, 2, 4, 2, 3, 5, 4, 2], 4, 0.24, kalimba, 0.02)             # the sprint: quick and bright
drums(0.0, T["turn"] - 0.2, 0.22)
arp(T["same"] + 0.3, T["why"] - 0.1, BEAT, [0, 2, 1, 3], 3, 0.34)                                 # the turn: slower, lower
arp(T["why"] + 0.4, T["b7"] - 0.2, BEAT / 2, [0, 2, 3, 2, 4, 3, 2, 1], 3, 0.32)                   # the reason: the photo, the winner, the faster time
drums(T["why"] + 0.4, T["b6"] - 0.2, 0.15, True)
arp(T["b7"] + 0.2, T["rehook"] - 0.15, BEAT / 2, [0, 1, 2, 3, 4, 5, 4, 3], 3, 0.34)                # the month: forty trades a lane (the music holds its breath on the rehook)
arp(T["b9"] + 0.2, T["b11"] - 0.3, BEAT / 2, [0, 2, 4, 2, 3, 5, 4, 2], 3, 0.3)                    # the switch, the eight thousand
arp(T["b11"] + 0.2, T["b12"] - 0.4, BEAT, [5, 3, 4, 2], 4, 0.2, kalimba)                           # one race, one month
MEL = ["C#5", None, "A4", "E4", None, "A4", "G#4", None, "F#4", None, None, "C#4"]                  # the last line: a few slow notes, then quiet
for k, nn in enumerate(MEL):
    if nn: mus(kalimba(hz(nn) * 2, 2.2), T["b12"] + 0.3 + k * BEAT, 0.15, 0.22)
t = np.arange(N) / SR; fo = np.minimum(1, (DUR - t) / 1.6) ** 1.2
for ch in MUS: ch *= fo

# ───────── sound effects
cues = []
def cue(name, t): cues.append((round(t, 2), name))
def shutter():                               # a camera shutter: two quick clicks
    a = tick(4200, 0.012, 0.7); b = tick(2600, 0.016, 0.7); n = int(0.06 * SR); x = np.zeros(n); x[:len(a)] += a; x[int(0.035 * SR):int(0.035 * SR) + len(b)] += b; return x
def feet(t0, t1, gain):                      # spikes on the track: quick soft taps
    t = t0; k = 0
    while t < t1: sfx(tick(900 + 300 * (k % 3), 0.02, 0.8), t, 0.4 * np.sin(k * 2.1), gain); t += 0.072 + 0.01 * (k % 2); k += 1
sfx(thud(85, 42, 0.42), 0.0, 0, db(-24)); sfx(cheer(3.4), 0.0, 0, db(-20)); cue("first frame: the roar of the final", 0.0)
sfx(murmur(T["b7"] + 0.5), 0.0, 0, db(-30)); sfx(murmur(T["b12"] - T["b7"]), T["b7"], 0, db(-33)); sfx(murmur(DUR - T["b12"]), T["b12"], 0, db(-34)); cue("the stadium", 0.0)
feet(0.0, T["beat2"] + 0.2, db(-30)); cue("the sprint", 0.0)
# beat 2: the dip at the line: the roar goes up, every camera fires, the photo-finish beep, PHOTO on the screen
sfx(cheer(3.0, 380, 3200), T["beat2"], 0.1, db(-17)); sfx(thud(120, 55, 0.32), T["beat2"], 0, db(-22)); cue("beat2: the dip, the flashes", T["beat2"])
for tf in CU["flashes"]:
    if tf >= -0.1: sfx(shutter(), max(0.0, tf), rng.uniform(-0.7, 0.7), db(-27))
sfx(blip(1760, 0.16), T["beat2"] + 0.05, 0, db(-24)); sfx(blip(1760, 0.16), T["beat2"] + 0.3, 0, db(-27))
sfx(whoosh(0.45, 600, 3200), T["never"] + 0.2, 0.2, db(-27)); cue("the photo-finish camera", T["never"] + 0.35)
# the turn: a low hit, the screen wipes to two strategies, your phone lights
sfx(thud(64, 32, 0.6), T["trading"] + 0.02, 0, db(-18)); sfx(whoosh(0.7, 300, 2800), T["trading"] - 0.15, 0, db(-23)); sfx(blip(1318.5, 0.1), T["turn"] + 0.35, 0.2, db(-28)); cue("the turn", T["trading"])
for ts, ph in CU["scr"]: sfx(whoosh(0.32, 1800, 6000), ts, -0.3, db(-31)); sfx(blip(1046.5 if ph not in ('photo', 'photo2') else 784, 0.08), ts + 0.28, -0.3, db(-31))
sfx(whoosh(0.6, 400, 3200), T["why"] + 0.1, 0, db(-25)); cue("up behind the line", T["why"] + 0.4)
# the replay: a soft rewind, the photo light, the gap lands; the result on the board and +0.005
sfx(whoosh(0.9, 2400, 500), T["b4"] + 0.1, 0, db(-25)); sfx(blip(1760, 0.12), T["b4"] + 0.22, 0, db(-27)); cue("the replay at the line", T["b4"] + 0.3)
for k in range(3): sfx(shutter(), T["b4"] + 0.25 + k * 0.18, rng.uniform(-0.6, 0.6), db(-29))
sfx(tick(3000, 0.02, 0.3), T["won"] + 0.05, 0, db(-27)); sfx(ding([880, 1318.5], 0.9), T["five"] + 0.05, 0, db(-24)); cue("+0.005 s", T["five"])
# the winner: hands on his head; the quote pops
sfx(cheer(1.2, 500, 2600), T["b5"] + 0.3, 0.3, db(-31)); sfx(blip(659.3, 0.12), T["winner5"] + 0.1, 0, db(-27)); cue("the winner's words", T["winner5"] + 0.1)
# before the Games: the runner-up's time, the winner's best, 0.04 faster
sfx(blip(523.3, 0.1), T["runnerup"], -0.2, db(-27)); sfx(blip(659.3, 0.1), T["winner6"], 0.2, db(-27)); sfx(ding([587.3, 880], 0.9), T["ever"], 0, db(-25)); cue("0.04 s faster", T["ever"])
# the month: a tick for every trade, higher for a win, lower for a loss; a blip on each tag
for s_, lane in enumerate(CU["tiles"]):
    for tf, w in lane: sfx(tick(2800 if w else 1500, 0.014, 0.35), tf + 0.004 * s_, -0.4 if s_ == 0 else 0.4, db(-31))
sfx(blip(784, 0.1), T["f53"], -0.3, db(-27)); sfx(blip(740, 0.1), T["f52"], 0.3, db(-27)); cue("two strategies, forty trades each", T["month7"])
# the rehook: the music breathes, a low hit, B's lane lights up
sfx(thud(58, 30, 0.8), T["rehook"] + 0.05, 0, db(-18)); sfx(whoosh(1.4, 150, 2200), T["rehook"] + 0.1, 0, db(-22)); sfx(noise_bed(T["b9"] - T["rehook"], 120, 600, 0.2, 0.5, 0.8), T["rehook"] + 0.1, 0, db(-34)); cue("rehook: the weaker one wins the month", T["rehook"])
sfx(ding([392, 587.3], 1.2), T["weaker"] + 0.1, 0.2, db(-26))
for k in range(12): sfx(tick(2200, 0.012, 0.35), T["better8"] + k * 0.08, rng.uniform(-0.5, 0.5), db(-34))
sfx(ding([587.3, 880], 1.0), T["half"], 0, db(-24)); cue("51 in 100", T["half"])
# the switch: your phone, a confirm blip
sfx(blip(1174.7, 0.1), T["b9"] + 0.4, 0.2, db(-28)); sfx(blip(1568, 0.12, 0.2), T["switch9"] + 0.05, 0.2, db(-27)); cue("you switch", T["switch9"])
# eight thousand: a rising rush while the infield fills, the counter ticking, a bell on nine in ten
sfx(whoosh(1.2, 300, 2600), T["b10"] + 0.2, 0, db(-25)); sfx(noise_bed(T["carpet1"] - T["carpet0"], 900, 5000, 0.9, 0.3, 0.6), T["carpet0"], 0, db(-33)); cue("the carpet of trades", T["carpet0"])
k = 0; tt = T["carpet0"]
while tt < T["carpet1"]: sfx(tick(3200, 0.01, 0.5), tt, 0.3 * np.sin(k), db(-35)); tt += 0.06; k += 1
sfx(ding([659.3, 987.8], 1.0), T["nine"], 0, db(-25)); cue("nine in ten", T["nine"])
# one race, one month: the photo light again, a bright bell for the race, a softer, lower one for the month
sfx(whoosh(0.8, 2400, 500), T["b11"] + 0.1, 0, db(-27)); sfx(ding([1046.5, 1568], 1.0), T["race11"], -0.2, db(-25)); sfx(ding([587.3, 880], 1.0), T["month11"], 0.2, db(-25)); cue("one race, one month", T["race11"])
# the golden end: the crowd far off
sfx(noise_bed(DUR - T["b12"], 150, 700, 0.1, 0.6, 1.5), T["b12"], 0, db(-36)); cue("evening, the crowd far off", T["b12"])
# the last card: a clear bell, a softer one for the second line, a small one for the check
sfx(ding([587.3, 740, 880], 1.6), T["maybe1"], 0, db(-23)); sfx(ding([554.4, 740], 1.4), T["maybe1"] + 0.9, 0, db(-25)); sfx(ding([740, 1108.7], 1.2), T["use"], 0, db(-27)); cue("last card", T["maybe1"])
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
