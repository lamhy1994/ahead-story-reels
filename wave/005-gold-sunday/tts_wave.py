# Voice + word timing for a skill-wave Reel (FORMAT = "wave"): audio/vo_final.wav, audio/timing.json, web/timing.js, hearing check.
# It uses the episode builder in template/tts_build.py for the voice, the pause capping and the word times, and replaces the
# episode checks (hook lab, lesson card, cheat sheet) with the checks of ai-reel-formula: no exchange name, no promise words,
# the keyword once and only in the last sentence, 34-60 s.
# Run from this folder:  ~/.venvs/tts/bin/python tts_wave.py [voice] [speed|auto]      then  ../../template/vo_proc.sh
import sys, os, re, json
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
sys.path.insert(0, HERE); sys.path.insert(1, os.path.join(HERE, "..", "..", "template"))
import numpy as np, soundfile as sf
import script
import tts_build as tb
from script import S, plain

BANNED = re.compile(r"\b(bybit|free|winning|perfect time|guarantee[sd]?|risk[- ]free|easy money|get rich|passive income|profit[s]?|most accurate)\b", re.I)

def checks(T):
    bad = []; L = T["duration"] + 1.25; text = " ".join(plain(s) for s, _ in S); kw = script.KEYWORD
    if not re.fullmatch(r"[A-Z]{3,7}", kw): bad.append("KEYWORD must be 3-7 capital letters")
    said = [i for i, (s, _) in enumerate(S) if kw.lower() in plain(s).lower()]
    if said != [len(S) - 1]: bad.append(f"the keyword {kw} must be said once, in the last sentence only (found in sentences {[i + 1 for i in said]})")
    if not re.search(r"\bfollow\b", plain(S[-1][0]).lower()) or "comment" not in plain(S[-1][0]).lower(): bad.append("the last sentence is the CTA: follow, then comment KEYWORD")
    m = BANNED.search(text) or tb.ADVICE.search(text)
    if m: bad.append(f"the script says \"{m.group(0)}\": no exchange name, no promise words, nothing called free")
    if not 34 <= L <= 60: bad.append(f"length {L:.1f} s is outside 34-60 s")
    P = T.get("parts") or {}
    if P:
        print("parts: " + " · ".join(f"{k} {v['s']:.1f}" for k, v in P.items()) + f" · end {L:.1f} s")
        if P["hook"]["e"] > 3.0: print(f"WARN: the hook ends at {P['hook']['e']:.1f} s; it should be over by 3 s")
        c = L - P["cta"]["s"]
        if not 4 <= c <= 8.5: print(f"WARN: the CTA takes {c:.1f} s (aim for 4-7 s plus the hold)")
        if P["cta"]["s"] / L < 0.80: print(f"WARN: the CTA starts at {100 * P['cta']['s'] / L:.0f}% of the video; the references start it at about 90%")
    # open and close loops (Keith, 11 Dec 2026, WAVE.md): LOOPS names what each line answers and what it leaves open
    import loops; bad += loops.report(S, getattr(script, "LOOPS", None), T, getattr(script, "PARTS", None), plain)
    return bad

if __name__ == "__main__":
    voice = sys.argv[1] if len(sys.argv) > 1 else "bm_george"; sp = sys.argv[2] if len(sys.argv) > 2 else "auto"
    os.makedirs("audio", exist_ok=True)
    if sp == "auto": speed, a, T = tb.auto_speed(voice, target=getattr(script, "VOICE_WPM", 176), lo=1.0, hi=1.28)
    else: speed = float(sp); a, T = tb.build(voice, speed)
    T["keyword"] = script.KEYWORD; T["series"] = getattr(script, "SERIES", ""); T["hookLines"] = list(getattr(script, "HOOK", []))
    sf.write("audio/vo_final.wav", a, tb.SR); json.dump(T, open("audio/timing.json", "w"), indent=1)
    open("web/timing.js", "w").write("window.TIMING = " + json.dumps(T) + ";\n")
    nw = len(T["words"]); L = T["duration"] + 1.25; spk = sum(s["e"] - s["s"] for s in T["sentences"])
    print(f"voice {voice} speed {speed}: VIDEO {L:.1f} s, {nw} words, {nw / (L - tb.EXTRA) * 60:.0f} wpm overall, {nw / spk * 60:.0f} wpm while speaking")
    print("sentence starts:", " ".join(f"S{s['i']} {s['s']:.2f}" for s in T["sentences"]))
    bad = checks(T)
    from faster_whisper import WhisperModel
    from scipy.signal import resample_poly
    wm = WhisperModel("small.en", device="cpu", compute_type="int8")
    segs, _ = wm.transcribe(resample_poly(a, 2, 3).astype(np.float32), language="en", beam_size=5, word_timestamps=True)
    heard = [(tb.norm(w.word), w.start) for s in segs for w in s.words]
    print("HEARD:", " ".join(h[0] for h in heard))
    miss = [w["t"] for w in T["words"] if not any(h[0] == tb.norm(w["t"]) and abs(h[1] - w["s"]) < 1.2 for h in heard)]
    print("caption words not heard near their time:", miss)
    if bad: print("FIX BEFORE RENDERING:"); [print(" -", b) for b in bad]; sys.exit(2)
