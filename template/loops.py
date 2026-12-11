# Open and close loops (Keith, 11 Dec 2026: "use this strategy please", about @seo.bros's Reel instagram.com/reel/Dgv6I7KR4gw,
# "How do you make a video that's scientifically impossible to scroll past? Open and close loops."): every line answers something
# the viewer was wondering and leaves them wondering something new, so there is never a moment where everything is answered
# before the last line. SKILL.md §0 (turn) and formats/wave/WAVE.md (wave) say how to write it.
#
# script.py: LOOPS = [(answers, opens), ...]: one pair per sentence of S, in order, in plain words, as the viewer would think them:
#   answers: the question this line closes ("" for the first line, and for the rehook if it closes nothing)
#   opens:   the new question it leaves, ending with "?" ("" only for the last line)
# tts_build.py (turn) and formats/wave/tts_wave.py call report(); a problem stops the render ("FIX BEFORE RENDERING").
import re

LONGEST = 6.5      # seconds: a sentence that runs longer than this keeps the viewer waiting too long for the next question

def report(S, LOOPS, T, parts=None, plain=lambda s: s):
    """Prints the loop ladder with the time each line starts; returns the problems that must be fixed before rendering."""
    if LOOPS is None:
        return ["no LOOPS in script.py: one (answers, opens) pair per sentence (open and close loops, SKILL.md §0 / WAVE.md)"]
    if len(LOOPS) != len(S):
        return [f"LOOPS has {len(LOOPS)} pairs for {len(S)} sentences: one (answers, opens) pair per sentence"]
    bad = []; rehook = set((parts or {}).get("rehook", [])); sen = T.get("sentences", []); n = len(S); seen = {}
    print("loops (✓ answers  ? opens):")
    for i, pair in enumerate(LOOPS):
        if not (isinstance(pair, (tuple, list)) and len(pair) == 2 and all(isinstance(x, str) for x in pair)):
            bad.append(f"LOOPS[{i}] must be a pair of strings (answers, opens)"); continue
        a, o = pair[0].strip(), pair[1].strip()
        s = sen[i] if i < len(sen) else {"s": 0.0, "e": 0.0}
        print(f"  {s['s']:5.1f} s  S{i + 1:<2} ✓ {a or '-'}")
        print(f"  {'':5}    {'':3} ? {o or '-'}")
        if i == 0 and not o: bad.append("sentence 1 opens nothing: the hook must leave the viewer wondering something specific")
        if 0 < i < n - 1 and not o: bad.append(f"sentence {i + 1} opens nothing: before the last line every sentence leaves a new question ('wait, what?')")
        if i > 0 and not a and i not in rehook: bad.append(f"sentence {i + 1} answers nothing: after the hook every line closes something the viewer was wondering (only the rehook may skip it)")
        if o and not o.endswith("?"): print(f"WARN: S{i + 1} opens \"{o}\": write it as the viewer's own question, ending with ?")
        if o:
            k = re.sub(r"[^a-z0-9 ]", "", o.lower()).strip()
            if k in seen: print(f"WARN: S{i + 1} opens the same question as S{seen[k] + 1}: each line needs its own")
            seen[k] = i
        if i < n - 1 and o and s["e"] - s["s"] > LONGEST:
            print(f"WARN: S{i + 1} runs {s['e'] - s['s']:.1f} s before its question can be answered: split it (a new question every {LONGEST:g} s at most)")
    return bad
