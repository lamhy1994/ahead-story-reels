# Numeric checks on a finished tutorial. Usage: python3 qa_tut.py out/name.mp4 <expected frames>
import sys, json, re, subprocess, numpy as np
F, NF = sys.argv[1], int(sys.argv[2]); bad = []
pr = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_type,width,height,r_frame_rate,nb_frames:format=duration,size", "-of", "json", F], capture_output=True, text=True).stdout)
v = [s for s in pr["streams"] if s["codec_type"] == "video"][0]; D = float(pr["format"]["duration"])
print(f"file: {D:.2f} s, {int(pr['format']['size'])/1e6:.1f} MB, {v['width']}x{v['height']} @ {v['r_frame_rate']}, {v['nb_frames']} frames")
if (v["width"], v["height"]) != (1920, 1080): bad.append("size is not 1920x1080")
if not 75 <= D <= 330: bad.append(f"length {D:.1f} s is outside 75-330 s")
if int(v["nb_frames"]) != NF: bad.append(f"frame count {v['nb_frames']} != {NF}")
if not any(s["codec_type"] == "audio" for s in pr["streams"]): bad.append("no sound")
lo = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", F, "-vn", "-af", "ebur128=peak=true:framelog=quiet", "-f", "null", "-"], capture_output=True, text=True).stderr
I = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", lo)[-1]); PK = float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", lo)[-1])
print(f"loudness {I} LUFS, true peak {PK} dBFS")
if abs(I + 14) > 1: bad.append(f"loudness {I} LUFS (want -14 ±1)")
if PK > -1: bad.append(f"true peak {PK} dBFS (want <= -1)")
w, h = 384, 216
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", F, "-vf", f"scale={w}:{h},format=gray", "-f", "rawvideo", "-"], capture_output=True).stdout
fr = np.frombuffer(raw, np.uint8).reshape(-1, h, w); del raw
def mdiff(a, n=600):   # mean absolute change between neighbouring frames, in chunks (a 4-minute video as float32 ran out of memory on 2 Jan 2027)
    return np.concatenate([np.abs(np.diff(a[i:i + n + 1].astype(np.float32), axis=0)).mean(axis=(1, 2)) for i in range(0, len(a) - 1, n)])
d = mdiff(fr)
# a tutorial is calm, but never still: the captions and the progress line move in every second. A picture that does not change
# at all for 4 s means the page stopped drawing.
run = 0; worst = 0
for x in d: run = run + 1 if x < 0.002 else 0; worst = max(worst, run)
if worst > 120: bad.append(f"picture frozen for {worst/30:.1f} s")
T = json.load(open("audio/timing.json"))
for sc in T["scenes"]:                                   # every scene has something on screen (not a black frame) one second in
    f = fr[min(len(fr) - 1, int((sc["t0"] + 1.0) * 30))]
    if f[30:180].std() < 8: bad.append(f"almost nothing on screen at {sc['t0'] + 1.0:.1f} s ({sc['kind']} scene)")
cap = fr[:, 186:214, 40:344]                             # the caption band: words on screen while someone is speaking
spoken = [int((s["s"] + s["e"]) / 2 * 30) for s in T["sentences"]]
miss = [round(i / 30, 1) for i in spoken if i < len(cap) and (cap[i] > 90).mean() < 0.004]   # > 90, not > 150: words not yet spoken are grey, and a short caption with one lit word read as empty (2 Jan 2027)
if miss: bad.append(f"no caption on screen at {miss[:8]} s")
dj = mdiff(fr[:, :180])   # joins between render segments, judged above the caption band (a caption may change on the very frame of a join; a keyframe alone shows as a small change in a calm picture)
for b in range(240, len(fr), 240):
    nb = np.r_[dj[b - 6:b - 1], dj[b:b + 5]]
    if dj[b - 1] > max(nb.max() * 1.6, nb.mean() + 0.7): bad.append(f"segment join at {b/30:.1f} s jumps ({dj[b-1]:.2f} vs {nb.max():.2f}); re-render the segments on both sides from the same code")
print(f"median change per frame {np.median(d):.3f}; longest still stretch {worst/30:.1f} s")
print("RESULT:", "PASS" if not bad else "FAIL"); [print(" -", b) for b in bad]
sys.exit(1 if bad else 0)
