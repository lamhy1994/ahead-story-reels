# Soundtrack for a skill-wave Reel: a light, driving beat under the voice and a small sound for every thing that happens on screen.
# All of it is synthesized here. Reads audio/cues.json (the page's own cue list, written by ../../template/cues.mjs), audio/timing.json
# and audio/vo_proc.wav; writes audio/mix_raw.wav. Then: ../../template/master.sh  (-14 LUFS).
# Rule from ai-reel-formula §4: no sound effect over the sentence that says the keyword.
import json, numpy as np, soundfile as sf
from scipy import signal
SR = 48000
CUES = json.load(open("audio/cues.json")); TI = json.load(open("audio/timing.json"))
DUR = TI["duration"] + 1.25; N = int(DUR * SR); rng = np.random.default_rng(801)
SEN = TI["sentences"]; S = lambda i: SEN[i - 1]["s"]; E = lambda i: SEN[i - 1]["e"]
db = lambda d: 10 ** (d / 20)
def env(n, tau, att=0.002):
    t = np.arange(n) / SR; e = np.exp(-t / tau); a = max(1, int(att * SR)); e[:a] *= np.linspace(0, 1, a); return e
def place(buf, t, pan, gain, tgt):
    bl, br = buf if isinstance(buf, tuple) else (buf, buf); i = int(round(t * SR))
    if i >= N or i < 0: return
    n = min(len(bl), N - i); tgt[0][i:i + n] += bl[:n] * gain * np.sqrt(1 - pan); tgt[1][i:i + n] += br[:n] * gain * np.sqrt(1 + pan)
MUS = (np.zeros(N), np.zeros(N)); SFX = (np.zeros(N), np.zeros(N))
bp = lambda x, lo, hi: signal.sosfilt(signal.butter(2, [lo, hi], btype="band", fs=SR, output="sos"), x)
lp = lambda x, f: signal.sosfilt(signal.butter(2, f, btype="low", fs=SR, output="sos"), x)
hp = lambda x, f: signal.sosfilt(signal.butter(2, f, btype="high", fs=SR, output="sos"), x)
NOTE = {n: i for i, n in enumerate(["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"])}
def hz(name): n, o = name[:-1], int(name[-1]); return 440.0 * 2 ** ((NOTE[n] - 9) / 12 + (o - 4))

# ---------- instruments
def kick():
    n = int(0.30 * SR); t = np.arange(n) / SR; f = 46 + 95 * np.exp(-t / 0.028); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.085, 0.001)
    return x + 0.25 * bp(rng.standard_normal(n), 1500, 5000) * env(n, 0.004, 0.0005)
def clap():
    n = int(0.16 * SR); x = bp(rng.standard_normal(n), 900, 3800); e = env(n, 0.045, 0.001)
    for d in (0.010, 0.021): k = int(d * SR); e[k:] += 0.6 * env(n - k, 0.04, 0.001)
    return x * e * 0.5
def hat(open_=False):
    n = int((0.16 if open_ else 0.045) * SR); return hp(rng.standard_normal(n), 7000) * env(n, 0.05 if open_ else 0.012, 0.0005)
def sub(f, dur):
    n = int(dur * SR); t = np.arange(n) / SR; e = np.minimum(1, t / 0.012) * np.exp(-t / (dur * 0.9)); return (np.sin(2 * np.pi * f * t) + 0.32 * np.sin(4 * np.pi * f * t) + 0.08 * np.sin(6 * np.pi * f * t)) * e
def pluck(f, dur=0.34):
    n = int(dur * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for k in range(1, 7): x += np.sin(2 * np.pi * f * k * t) / k ** 1.5 * np.exp(-t * (7 + 5 * k))
    a = int(0.002 * SR); x[:a] *= np.linspace(0, 1, a); return x
def pad(freqs, dur):
    n = int((dur + 0.6) * SR); t = np.arange(n) / SR; l = np.zeros(n); r = np.zeros(n)
    for f in freqs:
        for det in (-0.004, 0.0, 0.004):
            ph = rng.uniform(0, 6.28); s = np.sin(2 * np.pi * f * (1 + det) * t + ph) + 0.2 * np.sin(4 * np.pi * f * (1 + det) * t + ph)
            l += s * (1.0 if det <= 0 else 0.5); r += s * (1.0 if det >= 0 else 0.5)
    e = np.minimum(1, t / 0.5) * np.minimum(1, np.maximum(0, (dur + 0.6 - t) / 0.6)); return l * e / len(freqs) * 0.3, r * e / len(freqs) * 0.3
# ---------- sound effects
def s_tick(f=3000, dur=0.022, noise=0.6):
    n = int(dur * SR); t = np.arange(n) / SR; x = np.sin(2 * np.pi * f * t) * (1 - noise) + noise * rng.standard_normal(n) * 0.7; return bp(x, max(300, f * 0.5), min(f * 2.2, 20000)) * env(n, dur / 4, 0.0006)
def s_blip(f, dur=0.11, bend=0.0, h2=0.22):
    n = int(dur * SR); t = np.arange(n) / SR; ph = 2 * np.pi * np.cumsum(f * (1 + bend * t / dur)) / SR; return (np.sin(ph) + h2 * np.sin(2 * ph)) * env(n, dur / 3.2, 0.004)
def s_ding(freqs, dur=0.8):
    n = int(dur * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for k, f in enumerate(freqs): x += np.sin(2 * np.pi * f * t) * np.exp(-t / (dur / (3.0 + k * 0.8))) + 0.1 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / (dur / 9))
    a = int(0.004 * SR); x[:a] *= np.linspace(0, 1, a); return x / len(freqs)
def s_thud(f0=95, f1=42, dur=0.4):
    n = int(dur * SR); t = np.arange(n) / SR; ff = f1 + (f0 - f1) * np.exp(-t / 0.05); return np.sin(2 * np.pi * np.cumsum(ff) / SR) * env(n, dur / 3.4, 0.003)
def s_whoosh(dur=0.36, f_lo=400, f_hi=4200, up=True):
    n = int(dur * SR); t = np.arange(n) / SR; u = t / dur; sweep = u if up else 1 - u; fc = f_lo * (f_hi / f_lo) ** sweep
    out = []
    for ch in range(2):
        x = rng.standard_normal(n); ph = 2 * np.pi * np.cumsum(fc) / SR; y = lp(x, 900) * np.sin(ph + ch * 0.8) * 3 + 0.35 * hp(x, 3000) * sweep
        out.append(y * np.sin(np.pi * u) ** 1.4)
    return out[0], out[1]
def s_rise(dur=0.8):
    n = int(dur * SR); t = np.arange(n) / SR; u = t / dur; f = 180 * 2 ** (2.2 * u); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.5 + bp(rng.standard_normal(n), 800, 6000) * 0.5 * u
    return x * u ** 1.6 * np.minimum(1, (dur - t) / 0.02)
def s_fall(dur=0.42):
    n = int(dur * SR); t = np.arange(n) / SR; f = 620 * 2 ** (-2.6 * t / dur); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / dur) ** 0.7 * 0.8
def s_deny():
    n = int(0.09 * SR); t = np.arange(n) / SR; b = lp(signal.square(2 * np.pi * 155 * t), 1400) * env(n, 0.06, 0.003); g = np.zeros(int(0.05 * SR)); return np.concatenate([b, g, b * 0.9])
def s_lock():
    a = s_tick(2100, 0.03, 0.5); b = s_thud(140, 70, 0.16); out = np.zeros(int(0.3 * SR)); out[:len(a)] += a; k = int(0.045 * SR); out[k:k + len(a)] += a * 0.8; out[k:k + len(b)] += b * 0.8; return out
def s_hit():
    n = int(0.9 * SR); t = np.arange(n) / SR; x = s_thud(70, 34, 0.9)[:n] * 1.2; x[:n] += lp(rng.standard_normal(n), 2500) * env(n, 0.12, 0.002) * 0.5; return x
def s_pop(f=620):
    return s_blip(f, 0.075, bend=0.7, h2=0.1)
def s_keys(dur):
    n = int((dur + 0.05) * SR); out = np.zeros(n); t = 0.0
    while t < dur:
        k = s_tick(rng.uniform(1700, 2600), 0.018, 0.75) * rng.uniform(0.6, 1.0); i = int(t * SR); m = min(len(k), n - i); out[i:i + m] += k[:m]; t += rng.uniform(0.045, 0.085)
    return out

# ---------- music: A minor, 100 BPM. The bar grid is shifted (OFF) so that a bar line falls where the rehook starts: the drums stop
# on that bar line, and when the rehook takes about one bar (2.4 s) they come back on the next one, with the surprise.
BPM = 100.0; BEAT = 60 / BPM; BAR = 4 * BEAT
PROG = ["Am", "Am", "F", "F", "C", "C", "G", "G"]
CH = {"Am": ["A", "C", "E"], "F": ["F", "A", "C"], "C": ["C", "E", "G"], "G": ["G", "B", "D"]}; ROOT = {"Am": "A1", "F": "F1", "C": "C2", "G": "G1"}
OFF = (S(9) - 0.05) % BAR                        # the first bar line at or after 0; the bar before it starts before the video
_b1 = S(9) - 0.05 + BAR                          # the bar line after the rehook's bar
t_break = (S(9) - 0.05, _b1 - 0.004 if abs(_b1 - S(10)) < 0.5 else S(10) - 0.12)   # the rehook: the drums stop for a bar and come back on a downbeat
t_thin = (S(13) - 0.05, S(14) - 0.1)             # the honest line: no drums
t_out = E(15) + 0.35                             # after the last word the beat stops and one chord rings
def drums_on(t): return not (t_break[0] <= t < t_break[1]) and not (t_thin[0] <= t < t_thin[1]) and t < t_out
nbars = int(np.ceil(DUR / BAR)) + 1
print(f"bar grid offset {OFF:.2f} s: bar lines at {OFF + round((S(9) - 0.05 - OFF) / BAR) * BAR:.2f} s (rehook at {S(9):.2f}) and {OFF + (round((S(9) - 0.05 - OFF) / BAR) + 1) * BAR:.2f} s (surprise at {S(10):.2f})")
for b in range(nbars):
    t0 = OFF + (b - 1) * BAR; c = PROG[b % len(PROG)]; tones = CH[c]
    if 0 <= t0 < t_out:
        fr = [hz(n + "3") for n in tones]; place(pad(fr, BAR), t0, 0.0, 0.5 if drums_on(t0 + 0.1) else 0.75, MUS)
    for s in range(16):                                           # sixteenth notes
        t = t0 + s * BEAT / 4
        if t < 0: continue
        if t >= DUR - 0.05: break
        on = drums_on(t)
        if on and s in (0, 6, 8): place(kick(), t, 0.0, 0.62 if s != 6 else 0.4, MUS)
        if on and s in (4, 12): place(clap(), t, 0.05, 0.34, MUS)
        if on and s % 2 == 0: place(hat(s == 14), t, 0.2 if s % 4 else -0.15, 0.17 if s % 4 else 0.1, MUS)
        if on and s in (0, 3, 6, 8, 11, 14): place(sub(hz(ROOT[c]), 0.36), t, 0.0, 0.5, MUS)
        if t < t_out and s % 2 == 0:                               # the arpeggio keeps going through the breaks, softer
            seq = [0, 2, 1, 2, 0, 1, 2, 1]; nn = tones[seq[(s // 2) % 8]]; f = hz(nn + ("5" if (s // 2) % 4 == 2 else "4"))
            place(lp(pluck(f), 3800), t, 0.35 if (s // 2) % 2 else -0.35, 0.2 if on else 0.13, MUS)
# one chord that rings after the beat stops
cl = PROG[(int((t_out - OFF) // BAR) + 1) % len(PROG)]; place(pad([hz(n + "3") for n in CH[cl]] + [hz(CH[cl][0] + "4")], 1.6), t_out, 0.0, 0.9, MUS)
place(s_ding([hz(CH[cl][0] + "5"), hz(CH[cl][2] + "5")], 1.4), t_out, 0.0, 0.16, MUS)

# ---------- sound effects from the page's cues
kw0 = next(w["s"] for w in TI["words"] if w["si"] == len(SEN) and w["t"].strip(",.").upper() == TI.get("keyword", "TRADER"))
quiet = (S(len(SEN)) + 0.9, kw0 + 0.75)                           # nothing over "comment TRADER"
G = {"hit": 0.5, "slash": 0.42, "drop": 0.3, "pop": 0.3, "type": 0.2, "blip": 0.2, "whoosh": 0.22, "stamp": 0.42, "tick": 0.2, "shimmer": 0.16, "thud": 0.36,
     "ding": 0.2, "rise": 0.26, "deny": 0.26, "lock": 0.4, "ok": 0.2, "paste": 0.26, "click": 0.32, "send": 0.26}
n_sfx = 0
for c in CUES:
    t, k, v = c["t"], c["k"], c.get("v", 1)
    if quiet[0] <= t < quiet[1]: continue
    g = G.get(k, 0.2); pan = float(rng.uniform(-0.25, 0.25)); n_sfx += 1
    if k == "hit": place(s_hit(), t, 0, g * min(1.3, v), SFX)
    elif k == "slash": place(s_whoosh(0.16, 1200, 7000), t, 0.2, g, SFX); place(s_ding([2350, 3120], 0.35), t + 0.06, 0.2, 0.1, SFX)
    elif k == "drop": place(s_fall(0.42), t, -0.1, g, SFX); place(s_thud(80, 40, 0.3), t + 0.4, 0, 0.3, SFX)
    elif k == "pop": place(s_pop(620 * v), t, pan, g, SFX)
    elif k == "type": place(s_keys(float(v)), t, pan * 0.5, g, SFX)
    elif k == "blip": place(s_blip(880, 0.09, 0.15), t, pan, g, SFX)
    elif k == "whoosh": place(s_whoosh(0.34), t - 0.06, 0, g * min(1.0, v), SFX)
    elif k == "stamp": place(s_thud(110, 46, 0.32), t, 0, g * min(1.3, v), SFX); place(s_tick(1800, 0.03, 0.8), t, 0, 0.3, SFX)
    elif k == "tick": place(s_blip(700 * 2 ** (float(v) / 14), 0.05, 0.0, 0.1), t, pan, g, SFX)
    elif k == "shimmer":
        for j, f in enumerate([1318, 1568, 1976, 2349, 2637]): place(s_ding([f], 0.5), t + j * 0.045, -0.3 + j * 0.15, g, SFX)
    elif k == "thud": place(s_thud(), t, 0, g, SFX)
    elif k == "ding": place(s_ding([1318.5, 1976], 0.9), t, pan, g * min(1.3, v), SFX)
    elif k == "rise": place(s_rise(0.75 * (1 if v == 1 else float(v) + 0.4)), t, 0, g, SFX)
    elif k == "deny": place(s_deny(), t, 0, g, SFX)
    elif k == "lock": place(s_lock(), t, 0, g, SFX)
    elif k == "ok":
        for j, f in enumerate([1046.5, 1318.5, 1568]): place(s_ding([f], 0.6), t + j * 0.07, pan, g * min(1.3, v), SFX)
    elif k == "paste": place(s_whoosh(0.2, 700, 3000), t - 0.03, 0, g, SFX); place(s_blip(990, 0.1, 0.2), t + 0.12, 0, 0.18, SFX)
    elif k == "click": place(s_tick(2400, 0.02, 0.5), t, 0, g, SFX)
    elif k == "send": place(s_whoosh(0.3, 500, 5200), t, 0.1, g, SFX)

# ---------- mix: the voice leads; the music ducks under it
vo, sr = sf.read("audio/vo_proc.wav"); assert sr == SR
vo = vo[:N] if len(vo) >= N else np.concatenate([vo, np.zeros(N - len(vo))])
w = int(0.05 * SR); e = np.sqrt(np.convolve(vo * vo, np.ones(w) / w, "same")); e = e / (np.percentile(e, 95) + 1e-9)
tgt = np.clip(e * 2.2, 0, 1); a_up = np.exp(-1 / (0.03 * SR)); a_dn = np.exp(-1 / (0.28 * SR)); d = np.zeros(N); y = 0.0
for i in range(N):
    x = tgt[i]; y = a_up * y + (1 - a_up) * x if x > y else a_dn * y + (1 - a_dn) * x; d[i] = y
duck = 1 - 0.52 * d                                               # about -6.5 dB under speech
fade = np.minimum(1, (DUR - np.arange(N) / SR) / 0.9).clip(0, 1)
VO_G, MUS_G, SFX_G = 1.0, db(-12.5), db(-7.5)
L = vo * VO_G + MUS[0] * MUS_G * duck * fade + SFX[0] * SFX_G * fade
R = vo * VO_G + MUS[1] * MUS_G * duck * fade + SFX[1] * SFX_G * fade
mix = np.stack([L, R], axis=1); pk = np.max(np.abs(mix)); mix = mix / max(1.0, pk / 0.95)
sf.write("audio/mix_raw.wav", mix.astype(np.float32), SR)
rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
sp = d > 0.4
print(f"mix_raw.wav {DUR:.2f} s; {n_sfx} sound effects; peak {pk:.2f}; while speaking: voice {rms(vo[sp]):.1f} dB, music {rms((MUS[0] * MUS_G * duck)[sp]):.1f} dB, sfx bus {rms((SFX[0] * SFX_G)):.1f} dB overall")
