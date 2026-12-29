# Numeric checks on a finished episode. Usage: python3 qa.py out/name.mp4 <expected frames>
import sys, json, re, subprocess, numpy as np
F, NF = sys.argv[1], int(sys.argv[2]); bad = []
pr = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_type,width,height,r_frame_rate,nb_frames:format=duration,size", "-of", "json", F], capture_output=True, text=True).stdout)
v = [s for s in pr["streams"] if s["codec_type"] == "video"][0]
print(f"file: {float(pr['format']['duration']):.2f} s, {int(pr['format']['size'])/1e6:.1f} MB, {v['width']}x{v['height']} @ {v['r_frame_rate']}, {v['nb_frames']} frames")
if (v["width"], v["height"]) != (1080, 1920): bad.append("size is not 1080x1920")
# length (Keith, 22 Nov 2026): 30-120 s, 45-60 s by default, over 75 s only with LONG = "<reason>" in script.py
try: import script; LONG = getattr(script, "LONG", None)
except Exception: LONG = None
D = float(pr["format"]["duration"])
if D < 30 or D > 120: bad.append(f"length {D:.1f} s is outside 30-120 s")
elif D > 75 and not LONG: bad.append(f"length {D:.1f} s is over 75 s without LONG in script.py")
elif D > 60: print(f"note: {D:.1f} s, over the 60 s default" + (f" (LONG: {LONG})" if LONG else ""))
if int(v["nb_frames"]) != NF: bad.append(f"frame count {v['nb_frames']} != {NF}")
lo = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", F, "-vn", "-af", "ebur128=peak=true:framelog=quiet", "-f", "null", "-"], capture_output=True, text=True).stderr
I = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", lo)[-1]); PK = float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", lo)[-1])
print(f"loudness {I} LUFS, true peak {PK} dBFS")
if abs(I + 14) > 1: bad.append(f"loudness {I} LUFS (want -14 ±1)")
if PK > -1: bad.append(f"true peak {PK} dBFS (want <= -1)")
w, h = 216, 384
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", F, "-vf", f"scale={w}:{h},format=gray", "-f", "rawvideo", "-"], capture_output=True).stdout
fr = np.frombuffer(raw, np.uint8).reshape(-1, h, w).astype(np.float32); d = np.abs(np.diff(fr, axis=0)).mean(axis=(1, 2))
cuts = [round(i / 30, 2) for i in np.where(d > 45)[0]]; print("hard cuts:", cuts or "none")
for b in range(240, len(fr), 240):
    nb = np.r_[d[b - 6:b - 1], d[b:b + 5]]
    # In a calm stretch (the hold on the last card) the first frame of a segment is a keyframe, and that alone shows as a change of about 0.6
    # where the frames around it change by 0.3 (measured on 30 Dec 2026: the same 24 frames rendered as one segment show 0.27 across the join).
    # So a calm join needs a bigger jump before it counts; a busy one is judged as before.
    if d[b - 1] > max(nb.max() * 1.6, nb.mean() + (0.7 if nb.max() < 0.8 else 0.3)): bad.append(f"segment join at {b/30:.1f}s jumps ({d[b-1]:.2f} vs {nb.max():.2f}); re-render the segments on both sides from the same code")
# the opening comes from the hook lab (OPEN in script.py): what must be on the first frame (the Reel's cover) and how much must move in the first second
try: OPEN = dict(getattr(script, "OPEN", None) or {})
except Exception: OPEN = {}
if OPEN.get("text") == "banner":
    bb = fr[0, 50:84, 10:206]                    # text: banner -> the headline box is on the first frame (y 250-420 of 205-430) and stays to the end
    cb = fr[0, 92:108, 10:206]                   # ... and the first words show as captions under it (y 460-540)
    eb = fr[-45, 50:84, 10:206] if len(fr) > 60 else bb
    print(f"first frame: banner band white {100 * (bb > 215).mean():.0f}%, caption band white text {100 * (cb > 215).mean():.2f}%; banner near the end {100 * (eb > 215).mean():.0f}%")
    if (bb > 215).mean() < 0.10: bad.append("no banner on the first frame (the cover): HOOK in script.py, OPEN text = banner, headline box at y 205-430 from t = 0")
    if (cb > 215).mean() < 0.005: bad.append("no caption under the banner on the first frame: with OPEN text = banner the first words show from frame 0")
    if (eb > 215).mean() < 0.10: bad.append("the banner is gone before the end: with OPEN text = banner the headline stays for the whole video")
elif OPEN.get("text") == "board":
    bb = fr[0, 44:72, 20:196]                    # text: board (16 Dec 2026) -> the scoreboard is on the first frame (bright numbers on its dark plate, y 220-360 of 205-365) and stays to the end
    cb = fr[0, 92:108, 10:206]                   # ... and the first words show as captions under it (y 460-540)
    eb = fr[-45, 44:72, 20:196] if len(fr) > 60 else bb
    isb = lambda b: (b < 45).mean() > 0.3 and (b > 140).mean() > 0.015 and b.std() > 25      # the dark plate, bright figures on it, contrast (16 Dec 2026: cover 92% plate, 2.4% bright, std 32; amber cells near the end 46%, 42%, 75; open sky or trees: no plate)
    print(f"first frame: board band plate {100 * (bb < 45).mean():.0f}%, bright {100 * (bb > 140).mean():.1f}%, contrast {bb.std():.0f}; caption band white text {100 * (cb > 215).mean():.2f}%; board near the end plate {100 * (eb < 45).mean():.0f}%, bright {100 * (eb > 140).mean():.1f}%, contrast {eb.std():.0f}")
    if not isb(bb): bad.append("no board on the first frame (the cover): BOARD in script.py, OPEN text = board, the scoreboard at y 205-365 from t = 0")
    if (cb > 215).mean() < 0.005: bad.append("no caption under the board on the first frame: with OPEN text = board the first words show from frame 0")
    if not isb(eb): bad.append("the board is gone before the end: with OPEN text = board the scoreboard stays for the whole video")
elif OPEN.get("text") == "word":
    wb = fr[0, 46:82, 10:206]                    # text: word (21 Dec 2026) -> one giant word on the first frame (white letters on a dark edge, y 230-410); it lifts away when the first sentence ends
    cb = fr[0, 92:108, 10:206]                   # ... and the first words show as captions under it (y 460-540)
    print(f"first frame: word band white {100 * (wb > 215).mean():.1f}%, dark {100 * (wb < 60).mean():.1f}%, contrast {wb.std():.0f}; caption band white text {100 * (cb > 215).mean():.2f}%")
    if (wb > 215).mean() < 0.12 or (wb < 60).mean() < 0.08 or wb.std() < 60: bad.append("no word on the first frame (the cover): WORD in script.py, OPEN text = word, one giant word at y 215-420 from t = 0")   # 21 Dec 2026: cover 33% white, 35% dark, contrast 98; the same band without it 1%, 1-29%, 26-39
    if (cb > 215).mean() < 0.005: bad.append("no caption under the word on the first frame: with OPEN text = word the first words show from frame 0")
elif OPEN.get("text", "card") == "card":
    hb = fr[0, 96:166, 10:206]                   # the hook card must be on the first frame (y 480-830)
    print(f"first frame: hook band contrast {hb.std():.0f}, white text {100 * (hb > 215).mean():.1f}%")
    if hb.std() < 50 or (hb > 215).mean() < 0.05: bad.append("no hook card on the first frame (the cover): HOOK in script.py, hook card at y 640 from t = 0")
else:
    cb = fr[0, 56:80, 10:206]                    # text: captions -> the first words of the first sentence show from frame 0 (y 280-400)
    print(f"first frame: caption band white text {100 * (cb > 215).mean():.2f}%")
    if (cb > 215).mean() < 0.005: bad.append("no caption on the first frame (the cover): with OPEN text = captions the first words show from frame 0")
mv = np.abs(fr[min(30, len(fr) - 1)] - fr[0]); mid = float(mv[96:300, 30:186].mean())
print(f"first second: change {mv.mean():.1f}, middle of the frame {mid:.1f} (picture = {OPEN.get('picture', 'place')})")
if mv.mean() < 2.0: bad.append("almost nothing moves in the first second: start the camera move and the first event on frame 0")
if OPEN.get("picture") == "action" and mid < 10: bad.append(f"OPEN picture is action, but the middle of the frame barely changes in the first second ({mid:.1f}, want 10+): the event must already be happening on frame 0")
run = 0; worst = 0
for x in d: run = run + 1 if x < 0.03 else 0; worst = max(worst, run)
if worst > 20: bad.append(f"picture frozen for {worst/30:.1f}s")
sd = fr[:, 120:330, 20:196].std(axis=(1, 2)); flat = sorted(set(np.round(np.where(sd < 6)[0] / 30, 1).tolist()))
if flat: bad.append(f"nearly flat frames (camera inside something?) at {flat[:12]}")
slow = min((float(d[i:i + 60].mean()), round(i / 30, 1)) for i in range(0, len(d) - 60, 15))
print(f"median change per frame {np.median(d):.2f}; calmest 2 s starts at {slow[1]} s ({slow[0]:.2f})")
print("RESULT:", "PASS" if not bad else "FAIL"); [print(" -", b) for b in bad]
sys.exit(1 if bad else 0)
