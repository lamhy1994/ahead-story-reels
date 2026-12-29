#!/usr/bin/env python3
# The upload's words, built from script.py and the voice's timing: upload/title.txt, upload/description.txt, upload/tags.json
# (kept in git: they are what was posted).
#   python3 describe.py          (after tts_tut.py; run it again after any script change)
# The description's first lines: what the video solves, the sign-up link with the code, the disclosure. Then the written guide,
# the search phrases in normal sentences, the chapters, the sources with their dates, the fine print.
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); os.chdir(os.path.dirname(os.path.abspath(__file__)))
import script, tutlib

T = json.load(open("audio/timing.json")); bad = []
mmss = lambda t: f"{int(t) // 60:02d}:{int(t) % 60:02d}"
ch = [(d["t0"], d["chapter"]) for d in T["scenes"] if d.get("chapter")]
lines = [script.DESC[0],
         f"Sign up with our link: {tutlib.LINK} (code {tutlib.CODE})",
         tutlib.DISCLOSURE, ""]
lines += ["Written guide, with every step and its source:"] + [f"{tutlib.SITE}/{g}/" for g in script.GUIDES] + [""]
for p in script.DESC[1:]: lines += [p, ""]
lines += ["Chapters"] + [f"{mmss(t)} {n}" for t, n in ch] + [""]
lines += [f"Sources, read on {script.CHECKED} unless a line gives another date"]
for s in script.SOURCES:
    when = "" if s.get("read") == script.CHECKED else f", read {s['read']}"
    upd = f", last updated {s['updated']}" if s.get("updated") else ""
    lines += [f"- {s['title']} ({s['by']}{upd}{when})" + (f": {s['url']}" if s.get("url") else "")]
lines += ["", tutlib.FINE + " " + script.PICS_NOTE]
desc = "\n".join(lines).strip() + "\n"
if len(desc) > 4900: bad.append(f"the description is {len(desc)} characters (YouTube takes 5,000)")
if "<" in desc or ">" in desc: bad.append("no < or > in a YouTube description")
if not getattr(script, "PICS_NOTE", "").strip(): bad.append("PICS_NOTE: one sentence on what the pictures are (our own screenshot, diagrams drawn by us, drawings)")
for need in (tutlib.LINK, tutlib.DISCLOSURE, "Not financial advice", "00:00 "):
    if need not in desc: bad.append(f"the description lacks: {need}")
if desc.splitlines()[1].find(tutlib.LINK) < 0: bad.append("the sign-up link belongs on the second line")
os.makedirs("upload", exist_ok=True)
open("upload/title.txt", "w", encoding="utf-8").write(script.TITLE + "\n"); open("upload/description.txt", "w", encoding="utf-8").write(desc)
json.dump(script.TAGS, open("upload/tags.json", "w"), ensure_ascii=False)
print(f"TITLE ({len(script.TITLE)}): {script.TITLE}\n\n{desc}\nTAGS ({len(script.TAGS)}): {', '.join(script.TAGS)}")
if bad: print("FIX BEFORE POSTING:"); [print(" -", b) for b in bad]; sys.exit(2)
