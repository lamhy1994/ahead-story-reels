# Soundtrack for a tutorial: the voice, a very quiet warm bed under it, and a small sound when a step, a row or a scene changes.
# All of it is synthesized here. Reads audio/timing.json (scene and beat times) and audio/vo_proc.wav; writes audio/mix_raw.wav.
# Then: ../../template/master.sh   (-14 LUFS).   A tutorial is listened to for the words: nothing here may compete with them.
import json, numpy as np, soundfile as sf
from scipy import signal
SR = 48000
T = json.load(open("audio/timing.json")); SC = T["scenes"]
DUR = T["duration"] + 1.25; N = int(DUR * SR); rng = np.random.default_rng(1230)
db = lambda d: 10 ** (d / 20)
MUS = [np.zeros(N), np.zeros(N)]; SFX = [np.zeros(N), np.zeros(N)]
def place(buf, t, gain, tgt, pan=0.0):
    i = int(round(t * SR))
    if i < 0 or i >= N: return
    n = min(len(buf), N - i); tgt[0][i:i + n] += buf[:n] * gain * np.sqrt(1 - pan); tgt[1][i:i + n] += buf[:n] * gain * np.sqrt(1 + pan)
def env(n, tau, att=0.003):
    t = np.arange(n) / SR; e = np.exp(-t / tau); a = max(1, int(att * SR)); e[:a] *= np.linspace(0, 1, a); return e
NOTE = {n: i for i, n in enumerate(["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"])}
hz = lambda name: 440.0 * 2 ** ((NOTE[name[:-1]] - 9) / 12 + (int(name[-1]) - 4))
def pad(notes, dur):
    n = int((dur + 1.2) * SR); t = np.arange(n) / SR; l = np.zeros(n); r = np.zeros(n)
    for nm in notes:
        f = hz(nm)
        for det in (-0.003, 0.0, 0.003):
            ph = rng.uniform(0, 6.28); s = np.sin(2 * np.pi * f * (1 + det) * t + ph) + 0.18 * np.sin(4 * np.pi * f * (1 + det) * t + ph)
            l += s * (1.0 if det <= 0 else 0.5); r += s * (1.0 if det >= 0 else 0.5)
    e = np.minimum(1, t / 1.1) * np.minimum(1, np.maximum(0, (dur + 1.2 - t) / 1.2)); return l * e / len(notes), r * e / len(notes)
def tick(f=2600, dur=0.03):
    n = int(dur * SR); t = np.arange(n) / SR; return (np.sin(2 * np.pi * f * t) * 0.6 + 0.3 * rng.standard_normal(n)) * env(n, dur / 4, 0.0006)
def blip(f, dur=0.14, bend=0.0):
    n = int(dur * SR); t = np.arange(n) / SR; ph = 2 * np.pi * np.cumsum(f * (1 + bend * t / dur)) / SR; return (np.sin(ph) + 0.2 * np.sin(2 * ph)) * env(n, dur / 3.2, 0.004)
def ding(freqs, dur=1.0):
    n = int(dur * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for k, f in enumerate(freqs): x += np.sin(2 * np.pi * f * t) * np.exp(-t / (dur / (3.0 + 0.8 * k)))
    a = int(0.004 * SR); x[:a] *= np.linspace(0, 1, a); return x / len(freqs)
def whoosh(dur=0.42):
    n = int(dur * SR); t = np.arange(n) / SR; x = rng.standard_normal(n); out = np.zeros(n); st = 2048
    for i in range(0, n, st):
        fc = 500 * (3600 / 500) ** (i / n); sos = signal.butter(2, [fc * 0.7, min(fc * 1.5, 20000)], btype="band", fs=SR, output="sos"); out[i:i + st] = signal.sosfilt(sos, x[i:i + st])
    return out * np.sin(np.pi * t / dur) ** 2
# the bed: four slow chords, eight seconds each, round and round
CH = [["F3", "A3", "C4", "E4"], ["C3", "G3", "E4", "G4"], ["A2", "E3", "G3", "C4"], ["G2", "D3", "B3", "D4"]]
k = 0; t = 0.0
while t < DUR:
    l, r = pad(CH[k % 4], 8.0); i = int(t * SR); n = min(len(l), N - i); MUS[0][i:i + n] += l[:n]; MUS[1][i:i + n] += r[:n]; t += 8.0; k += 1
# sounds for what happens on screen
cues = []
for j, d in enumerate(SC):
    bt = d["bt"]; beat = lambda a: bt[max(0, min(len(bt) - 1, a))][0]
    if j: place(whoosh(), d["t0"] - 0.05, db(-25), SFX); cues.append((d["t0"], "scene"))
    for st in d.get("steps", []): place(tick(), beat(st["at"]) - 0.02, db(-22), SFX); place(blip(880, bend=0.12), beat(st["at"]) - 0.02, db(-27), SFX); cues.append((beat(st["at"]), "step " + st["n"]))
    for r in d.get("rows", []): place(blip(660 if r is not d["rows"][-1] else 990, 0.2), beat(r["at"]) - 0.02, db(-25), SFX); cues.append((beat(r["at"]), "row"))
    for l in d.get("lines", []):
        if isinstance(l, dict): place(tick(1900, 0.025), beat(l["at"]) - 0.02, db(-26), SFX)
    if d["kind"] == "end": place(ding([880, 1318.5, 1760], 1.6), d["t0"] + 0.25, db(-22), SFX); cues.append((d["t0"], "end card"))
vo, sr = sf.read("audio/vo_proc.wav"); assert sr == SR
vo = np.concatenate([vo, np.zeros(max(0, N - len(vo)))])[:N]
fade = np.minimum(1, np.minimum(np.arange(N) / (0.6 * SR), (N - np.arange(N)) / (1.5 * SR)))
L = vo * db(-3) + MUS[0] * db(-31) * fade + SFX[0]; R = vo * db(-3) + MUS[1] * db(-31) * fade + SFX[1]
mix = np.stack([L, R], 1); pk = np.max(np.abs(mix)); mix = mix / pk * 0.9 if pk > 0.9 else mix
sf.write("audio/mix_raw.wav", mix.astype(np.float32), SR)
print(f"mix {DUR:.1f} s, {len(cues)} cues: " + " ".join(f"{t:.1f}:{n}" for t, n in cues[:60]))
