# Soundtrack for "Still No Six" (episode 109, turn format): soft music + sound effects, all synthesized.
# Reads audio/cues.json (exported from the scene) so every sound sits on the picture.
import json, numpy as np, soundfile as sf
from scipy import signal
SR = 48000
CU = json.load(open("audio/cues.json")); T = CU["T"]; DUR = CU["DUR"]; N = int(DUR * SR)
OPEN = CU.get("open", {}); ARM = CU.get("arm", "K")          # the opening from the hook lab and the CTA arm (scene.js exports them)
rng = np.random.default_rng(10628)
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
def clack():                                 # (kept from episode 103: a hard knock)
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


def pok(f=520, dur=0.09):                    # a tennis ball on the court or the racket: a short hollow knock
    n = int(dur * SR); t = np.arange(n) / SR; x = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.018) + 0.5 * np.sin(2 * np.pi * f * 2.3 * t) * np.exp(-t / 0.01)
    x += 0.35 * signal.sosfilt(signal.butter(2, [800, 4000], btype="band", fs=SR, output="sos"), rng.standard_normal(n)) * np.exp(-t / 0.006); return x * 0.7
def tape(dur=0.9):                           # the net tape shivering after the clip: a soft low rattle that fades
    n = int(dur * SR); t = np.arange(n) / SR; x = signal.sosfilt(signal.butter(2, [140, 900], btype="band", fs=SR, output="sos"), rng.standard_normal(n))
    return x * (0.5 + 0.5 * np.sin(2 * np.pi * 38 / 6.28 * t * 6.28)) * np.exp(-t / 0.3) * 0.8
def groan(dur=1.4):                          # the crowd's "ohh": voices sliding down
    n = int(dur * SR); t = np.arange(n) / SR; out = []
    for ch in range(2):
        x = rng.standard_normal(n); f0 = 900 * (1 - 0.45 * t / dur)
        y = np.zeros(n); step = int(0.02 * SR)
        for i in range(0, n, step):
            j = min(n, i + step); fc = float(f0[i]); sos = signal.butter(2, [fc * 0.55, fc * 1.6], btype="band", fs=SR, output="sos"); y[i:j] = signal.sosfilt(sos, x[i:j])
        e = np.minimum(1, t / 0.12) * np.minimum(1, (dur - t) / (dur * 0.6)); out.append(y * e)
    return out[0], out[1]


def chipclick(f=None):                        # one casino chip on another: a short hard click
    f = f or rng.uniform(2400, 3600); n = int(0.06 * SR); t = np.arange(n) / SR
    x = np.sin(2 * np.pi * f * t) * np.exp(-t / 0.008) + 0.6 * np.sin(2 * np.pi * f * 1.62 * t) * np.exp(-t / 0.006) + 0.5 * rng.standard_normal(n) * np.exp(-t / 0.003)
    return x * 0.5
def clatter(k=6, spread=0.12):                # a few chips sliding and settling
    n = int((spread + 0.1) * SR); x = np.zeros(n)
    for i in range(k): c = chipclick(); a = int(rng.uniform(0, spread) * SR); m = min(len(c), n - a); x[a:a + m] += c[:m] * rng.uniform(0.4, 1.0)
    return x
def rolling(dur, f0=26.0, f1=7.0):            # the roulette ball running round the bowl: a clicking rumble that slows
    n = int(dur * SR); t = np.arange(n) / SR; rate = f0 + (f1 - f0) * (t / dur) ** 1.4; ph = np.cumsum(rate) / SR
    clicks = (np.sin(2 * np.pi * ph) > 0.985).astype(float); clicks = signal.sosfilt(signal.butter(2, [1800, 6000], btype="band", fs=SR, output="sos"), clicks) * 6
    rum = signal.sosfilt(signal.butter(2, [120, 700], btype="band", fs=SR, output="sos"), rng.standard_normal(n)) * 0.5
    return (clicks + rum) * np.minimum(1, t / 0.3) * np.minimum(1, (dur - t) / 0.2)
def pocket():                                 # the ball bouncing between the frets into its pocket
    n = int(0.6 * SR); x = np.zeros(n)
    for i, (dt, g) in enumerate(((0.0, 1.0), (0.13, 0.7), (0.24, 0.5), (0.32, 0.36), (0.38, 0.25), (0.42, 0.16))): c = clack() * g; a = int(dt * SR); m = min(len(c), n - a); x[a:a + m] += c[:m]
    return x
def ooh(dur=1.3):                             # the crowd's rising "ooh"
    n = int(dur * SR); t = np.arange(n) / SR; out = []
    for ch in range(2):
        x = rng.standard_normal(n); f0 = 500 * (1 + 0.5 * t / dur); y = np.zeros(n); step = int(0.02 * SR)
        for i in range(0, n, step):
            j = min(n, i + step); fc = float(f0[i]); y[i:j] = signal.sosfilt(signal.butter(2, [fc * 0.6, fc * 1.5], btype="band", fs=SR, output="sos"), x[i:j])
        out.append(y * np.minimum(1, t / 0.25) * np.minimum(1, (dur - t) / (dur * 0.5)))
    return out[0], out[1]
def slowmo(dur):                              # time held: a low airy drone with a slow pulse, while the dice hang
    n = int(dur * SR); t = np.arange(n) / SR; out = []
    for ch in range(2):
        x = signal.sosfilt(signal.butter(2, [90, 420], btype="band", fs=SR, output="sos"), rng.standard_normal(n))
        e = (0.55 + 0.45 * np.sin(2 * np.pi * 0.35 * t + ch)) * np.minimum(1, t / 0.8) * np.minimum(1, (dur - t) / 0.5); out.append(x * e)
    return out[0], out[1]
def felt(g=1.0):                              # a die landing on felt: a soft thump with a little click
    a, c = thud(180, 90, 0.12) * 0.8, clack() * 0.35; x = np.zeros(max(len(a), len(c))); x[:len(a)] += a; x[:len(c)] += c; return x * g
def rattle(k=4, spread=0.25):                 # dice tumbling against each other
    n = int((spread + 0.25) * SR); x = np.zeros(n)
    for i in range(k): c = clack() * rng.uniform(0.35, 0.8); a = int(rng.uniform(0, spread) * SR); m = min(len(c), n - a); x[a:a + m] += c[:m]
    return x

# ───────── music: D minor, 84 BPM. Light and playful on game night, low at the turn, steady through the reason, it holds its breath on the
# rehook (ten losses), steady through the hundred trades, bright for the throws, a few slow notes under the last line, a lift on the six.
BEAT = 60 / 84
CH = {"Dm": ["D", "F", "A"], "Dm9": ["D", "F", "A", "E"], "Bb": ["Bb", "D", "F"], "Bb7": ["Bb", "D", "F", "A"], "F": ["F", "A", "C"], "C": ["C", "E", "G"], "Gm": ["G", "Bb", "D"], "A": ["A", "C#", "E"], "As": ["A", "D", "E"]}
ROOT = {"Dm": "D2", "Dm9": "D2", "Bb": "Bb1", "Bb7": "Bb1", "F": "F2", "C": "C2", "Gm": "G1", "A": "A1", "As": "A1"}
PROG = [(0, "Dm9"), (T["beat2"], "F"), (T["turn"], "Gm"), (T["why"] + 0.3, "As"), (T["b4"], "F"), (T["b5"], "C"), (T["half5"], "F"), (T["b6"], "Bb"), (T["rehook"], "Dm"),
        (T["b8"], "Gm"), (T["pct8"], "A"), (T["b9"], "F"), (T["b10"], "Bb"), (T["b11"], "Dm"), (T["maybe2"], "Bb7"), (T["six11"], "F"), (T["end"] + 0.6, "Dm9"), (DUR, "Dm9")]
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
    lvl = 0.8 if t0 >= T["b11"] - 0.1 else 0.55 if T["rehook"] - 0.1 <= t0 < T["b8"] - 0.05 else 1.1 if t0 < T["turn"] else 1.0
    fr = [hz(f"{n}{3 if n in ('D', 'E', 'F', 'C', 'C#') else 2}") * (2 if n in ("G", "A", "Bb") else 1) for n in CH[c]]
    mus(pad(fr, d), t0 - 0.25, 0, 0.9 * lvl); mus(pad([f * 2 for f in fr[:3]], d, 1.4), t0 - 0.25, 0, 0.28 * lvl); mus(bass(hz(ROOT[c]), d), t0, 0, 0.55 * lvl)
def arp(t0, t1, step, pat, lo, gain, kind=pluck, sw=0.0):
    k = 0; t = t0
    while t < t1:
        c = chord_at(t); tt = tones(c, lo); f = tt[pat[k % len(pat)] % len(tt)]
        mus(kind(f), t + (sw if k % 2 else 0), np.sin(k * 0.9) * 0.35, gain); k += 1; t += step
def drums(t0, t1, gain):
    t = t0; k = 0
    while t < t1:
        mus(doum(), t, 0, gain * (1.0 if k % 4 == 0 else 0.55)); mus(tek(), t + BEAT / 2, 0.2, gain * 0.35); t += BEAT; k += 1
arp(0.0, T["turn"] - 0.1, BEAT / 2, [0, 2, 4, 2, 3, 5, 4, 2], 4, 0.26, kalimba)                    # game night: light and quick
arp(T["turn"] + 0.2, T["why"] - 0.1, BEAT, [0, 2, 1, 3], 3, 0.3)                                   # the turn: slower, lower
arp(T["why"] + 0.4, T["rehook"] - 0.25, BEAT / 2, [0, 2, 3, 2, 4, 3, 2, 1], 3, 0.34)                # the reason
drums(T["b5"] + 0.4, T["rehook"] - 0.3, 0.2)
arp(T["b8"] + 0.3, T["b9"] - 0.1, BEAT / 2, [0, 2, 4, 5, 4, 2], 3, 0.3)                            # it isn't: a hundred trades
arp(T["b9"] + 0.2, T["b11"] - 0.3, BEAT / 2, [0, 2, 4, 2, 3, 5, 4, 2], 4, 0.3)                     # ten throws, ten trades
drums(T["b9"] + 0.3, T["b11"] - 0.35, 0.2)
MEL = ["A4", None, "F4", "D4", None, "F4", "E4", None, "D4", None, None, "A3"]                       # the last line: a few slow notes
for k, n in enumerate(MEL):
    if n: mus(kalimba(hz(n) * 2, 2.2), T["b11"] + 0.3 + k * BEAT, 0.15, 0.22)
for k, n in enumerate(["F5", "A5", "C6"]): mus(kalimba(hz(n), 1.8), T["six11"] + 0.05 + k * 0.12, 0.1, 0.24)   # the six: a little lift
t = np.arange(N) / SR; fo = np.minimum(1, (DUR - t) / 1.6) ** 1.2
for ch in MUS: ch *= fo

# ───────── sound effects
cues = []
def cue(name, t): cues.append((round(t, 2), name))
sfx(thud(85, 42, 0.42), 0.0, 0, db(-24)); sfx(ding([587.3, 880, 1174.7], 1.3), 0.0, 0, db(-27)); cue("first frame", 0.0)
sfx(murmur(DUR), 0.0, 0, db(-30)); cue("the square on game night", 0.0)
for k in range(10): sfx(kalimba(rng.choice([2637.0, 3136.0, 3520.0]), 0.35), rng.uniform(0.4, DUR - 2), rng.uniform(-0.9, 0.9), db(-43))      # birds
sfx(rattle(3, 0.12), 0.0, 0.2, db(-26)); sfx(whoosh(0.9, 500, 3000), 0.0, 0.1, db(-30)); cue("your die in the air", 0.0)
sfx(felt(1.0), T["land0"], 0.2, db(-19)); sfx(felt(0.6), T["land0"] + 0.11, 0.2, db(-24)); cue("your die lands: three", T["land0"])
sfx(groan(1.0), T["land0"] + 0.15, -0.2, db(-33)); cue("a small groan", T["land0"] + 0.15)
sfx(rattle(3, 0.1), T["gThrow"], -0.2, db(-27)); sfx(felt(1.0), T["gLand"], -0.2, db(-19)); sfx(felt(0.6), T["gLand"] + 0.1, -0.2, db(-24)); cue("green throws a six", T["gLand"])
sfx(ding([784, 1174.7, 1568], 0.9), T["gLand"] + 0.05, -0.2, db(-25)); sfx(applause(1.3), T["gLand"] + 0.1, -0.3, db(-31)); sfx(roar(1.4, 0.2), T["gLand"] + 0.1, -0.2, db(-31)); cue("green cheers", T["gLand"] + 0.1)
for th in CU["hops"]: sfx(pok(700 + rng.uniform(-60, 60), 0.08), th + 0.33, rng.uniform(-0.4, 0.4), db(-28))
sfx(whoosh(0.7, 400, 3000), T["wordOut"] - 0.05, 0, db(-29)); cue("the word lifts away", T["wordOut"])
# the turn: the screen rises with a low hit
sfx(thud(58, 30, 0.8), T["rise"] + 0.05, 0, db(-17)); sfx(whoosh(0.9, 200, 2200), T["rise"] - 0.1, 0, db(-22)); cue("the turn: the screen rises", T["rise"])
sfx(whoosh(1.0, 300, 2600), T["stuck2"] + 0.05, 0, db(-27)); sfx(blip(330, 0.18, -0.2), T["corner2"] + 0.05, 0, db(-28)); cue("down to your corner", T["stuck2"])
sfx(whoosh(0.6, 500, 3000), T["why"] + 0.1, 0, db(-27)); cue("here's why: your die", T["why"])
sfx(ding([880, 1318.5], 0.8), T["six4"] + 0.05, 0, db(-27)); cue("1 in 6", T["six4"])
for i in range(6): sfx(tick(1500 + i * 180, 0.016, 0.3), T["once4"] + 0.1 + i * 0.1, -0.3 + i * 0.12, db(-31))
for i in range(6): sfx(blip(523.3 if i not in (1, 4) else 311.1, 0.09), T["avg4"] - 0.3 + i * 0.13, -0.3 + i * 0.12, db(-31))
sfx(whoosh(1.4, 250, 2600), T["b5"] + 0.2, 0, db(-24)); cue("up over the square", T["b5"])
for tc in CU["chops"]: sfx(felt(0.5), tc + 0.22, rng.uniform(-0.8, 0.8), db(-31))
sfx(ding([587.3, 880], 0.9), T["half5"] - 0.02, 0, db(-24)); sfx(applause(1.6), T["half5"] + 0.05, 0.3, db(-31)); sfx(groan(1.2), T["half5"] + 0.05, -0.3, db(-33)); cue("half the tables: still waiting", T["half5"])
sfx(whoosh(1.1, 300, 2600), T["b6"] + 0.1, 0, db(-25)); cue("to the screen", T["b6"])
for tb, w in CU["bars"]:
    if w: sfx(ding([1046.5, 1568], 0.6), tb + 0.02, 0.2, db(-29))
    else: sfx(tick(900, 0.025, 0.5), tb + 0.02, -0.2, db(-32))
sfx(shimmer(1.0), T["big6"] + 0.05, 0.2, db(-30)); cue("big wins", T["big6"])
# rehook: a low hit and a rising whoosh while the music holds its breath; the stamp
sfx(thud(60, 30, 0.8), T["rehook"] + 0.02, 0, db(-18)); sfx(whoosh(1.0, 250, 3200), T["rehook"] - 0.2, 0, db(-23)); cue("rehook: ten losses in a row", T["rehook"])
sfx(thud(70, 34, 0.6), T["proof7"] + 0.02, 0, db(-17)); sfx(clack(), T["proof7"] + 0.03, 0, db(-22)); cue("BROKEN? stamp", T["proof7"])
sfx(blip(220, 0.3, -0.3), T["isnt8"] + 0.02, 0, db(-24)); sfx(whoosh(0.35, 800, 3000), T["isnt8"] - 0.02, 0, db(-29)); cue("it isn't: struck out", T["isnt8"])
for i in range(25): sfx(tick(1200 + (i % 5) * 120, 0.012, 0.4), T["grid0"] + i * (T["hundred8"] + 0.9 - T["grid0"]) / 25, rng.uniform(-0.5, 0.5), db(-34))
sfx(shimmer(0.8), T["hundred8"] + 1.0, 0, db(-30)); sfx(thud(64, 32, 0.5), T["pct8"] + 0.02, 0, db(-21)); sfx(ding([784, 1174.7], 0.9), T["pct8"] + 0.05, 0, db(-25)); cue("98%", T["pct8"])
sfx(whoosh(1.1, 300, 2600), T["b9"] + 0.1, 0, db(-25)); cue("back at the table", T["b9"])
for i, tt in enumerate(CU["throws"]): sfx(felt(0.75), tt, 0.2, db(-24)); sfx(blip(392 + i * 18, 0.07), tt + 0.02, 0.2, db(-34))
cue("ten throws, no six", CU["throws"][0])
for i in range(10): sfx(tick(700, 0.03, 0.5), T["ten10"] - 0.05 + i * (T["trades10"] + 0.35 - T["ten10"]) / 10, -0.2, db(-31))
sfx(blip(196, 0.3, -0.3), T["walk10"] + 0.02, 0, db(-25)); cue("you walk away", T["walk10"])
sfx(ding([1046.5, 1568, 2093], 1.0), T["walk10"] + 0.58, 0.3, db(-26)); cue("the 11th was its six", T["walk10"] + 0.55)
sfx(ding([587.3, 880, 1174.7], 1.6), T["maybe1"], 0, db(-23)); sfx(ding([523.3, 784], 1.4), T["maybe2"], 0, db(-25)); sfx(ding([784, 1174.7], 1.2), T["use"], 0, db(-27)); cue("last card", T["maybe1"])
sfx(rattle(3, 0.12), T["fin0"], 0.1, db(-27)); sfx(slowmo(T["finLand"] - T["fin0"]), T["fin0"], 0, db(-36)); cue("your last throw", T["fin0"])
sfx(felt(1.0), T["finLand"], 0.1, db(-18)); sfx(felt(0.6), T["finLand"] + 0.1, 0.1, db(-24)); cue("six", T["finLand"])
sfx(roar(2.0, 0.2), T["finLand"] + 0.12, 0, db(-29)); sfx(applause(2.4), T["finLand"] + 0.2, 0, db(-30)); sfx(pok(760, 0.08), T["yOut"] + 0.33, 0.2, db(-26)); cue("your first piece comes out", T["yOut"])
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
