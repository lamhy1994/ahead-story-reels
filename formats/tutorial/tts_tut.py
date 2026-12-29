# Voice, timing and checks for a tutorial (FORMAT = "tutorial", TUTORIAL.md): audio/vo_final.wav, audio/timing.json, web/data.js.
# It uses the episode builder in template/tts_build.py for the voice, the pause capping and the word times, and replaces the
# episode checks with the tutorial's own: the opening, the spoken disclosure, facts and button names only from the site's pages,
# sources read on the day, chapters, title, length.
# Run from the tutorial's folder:  ~/.venvs/tts/bin/python tts_tut.py [voice] [speed|auto]     then  ../../template/vo_proc.sh
import sys, os, re, json, datetime
HERE = os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
sys.path.insert(0, HERE); sys.path.insert(1, os.path.join(HERE, "..", "..", "template"))
import numpy as np, soundfile as sf
import script, tutlib
import tts_build as tb
from script import S, SCENES, plain

LEAD = 0.34                      # a scene is on screen this long before its first word
strip = lambda h: re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", h or "")).strip()
BANNED = re.compile(r"\bfree\b|\$ ?100 cash|cash ?back|\brebates?\b|risk[- ]free|passive income|get rich|easy money|guaranteed?|only (our|this) (code|link)|\bVPN\b"
                    r"|will (make|earn) you|you will (make|earn|profit)", re.I)
PLACES = re.compile(r"\b(Malaysia|Korea|United States|USA|U\.S\.|America|Canada|Singapore|Hong Kong|China|Japan|Taiwan|Thailand|Uzbekistan)\b")
MONTHS = "January February March April May June July August September October November December".split()

def shown(sc):
    """Every piece of text a scene puts on screen, as (field, text)."""
    out = [(k, sc[k]) for k in ("label", "big", "head", "intro", "code") if sc.get(k)]
    out += [("step", st["html"]) for st in sc.get("steps", [])]
    out += [("line", l["html"] if isinstance(l, dict) else l) for l in sc.get("lines", [])]
    out += [("row", " ".join(r["c"])) for r in sc.get("rows", [])]
    out += [(k, sc[k]) for k in ("src", "note", "fine") if sc.get(k)]
    return out

def times(T):
    """Scene and beat times from the voice: t0/t1 of each scene, the start and end of each of its beats."""
    L = T["duration"] + 1.25; sen = T["sentences"]; out = []
    for k, sc in enumerate(SCENES):
        b = sen[sc["i0"]:sc["i0"] + len(sc["say"])]
        d = {x: sc[x] for x in sc if x not in ("say", "i0")}
        d.update(i0=sc["i0"], bt=[[x["s"], x["e"]] for x in b], t0=0.0 if k == 0 else round(b[0]["s"] - LEAD, 3))
        out.append(d)
    for k, d in enumerate(out): d["t1"] = out[k + 1]["t0"] if k + 1 < len(out) else round(L, 3)
    return out

def checks(T, SC, pages):
    bad = []; warn = []; L = T["duration"] + 1.25
    say = [plain(s) for s, _ in S]; alltext = " ".join(say); page_text = " ".join(p["text"] for p in pages.values())
    norm = lambda s: s.replace("’", "'").replace("‘", "'").replace("“", '"').replace("”", '"')
    ptn = norm(page_text)
    title = script.TITLE; key = script.KEY.lower()
    # title
    if len(title) > 70: bad.append(f"TITLE is {len(title)} characters (60 is the aim, 70 the limit)")
    elif len(title) > 60: warn.append(f"TITLE is {len(title)} characters; about 60 at most")
    if key not in title[:40].lower(): bad.append(f"the searched phrase KEY ({script.KEY!r}) must be inside the first 40 characters of TITLE")
    if len([w for w in re.findall(r"[A-Za-z]{2,}", title) if w.isupper()]) > 2: bad.append("TITLE has more than 2 all-caps words")
    if re.search(r"\b(ultimate|everything|insane|secret|hack)\b", title, re.I): bad.append("TITLE uses a vague or hype word")
    # the opening
    if key not in re.sub(r"\s+", " ", say[0].lower()): bad.append(f"the first sentence must confirm the title: say {script.KEY!r} in it")
    if re.match(r"\s*(hi|hello|hey|welcome|in (this|today)|today)", say[0], re.I): bad.append("never open with a greeting, who we are or 'in this video'")
    res = [d for d in SC if d.get("result")]
    if not res or res[0]["t0"] > 20: bad.append("a scene marked result=True (the end result on screen) must start within the first 20 s")
    # the spoken disclosure, near the first mention of the link or the code
    need = ["ahead is a bybit affiliate", "we earn a commission", "your fees stay the same"]
    low = [s.lower() for s in say]; idx = [next((i for i, s in enumerate(low) if n in s), None) for n in need]
    if None in idx: bad.append("the disclosure must be spoken in full: " + tutlib.DISCLOSURE)
    else:
        first = next((i for i, s in enumerate(low) if "link" in s or re.sub(r"\D", "", s).find(tutlib.CODE) >= 0 or "referral code" in s or "affiliate code" in s), 0)
        t_d = T["sentences"][idx[0]]["s"]; t_f = T["sentences"][first]["s"]
        if t_d - t_f > 25 or t_d > 45: bad.append(f"the disclosure starts at {t_d:.0f} s; the link or code is first mentioned at {t_f:.0f} s: say it within 25 s of that, and in the first 45 s")
    # words that may never be said or shown
    everything = [("say", s) for s in say] + [("title", title)] + [("desc", x) for x in script.DESC] + [("thumb", script.THUMB.get("text", ""))] + [f for d in SC for f in shown(d)]
    for where, x in everything:
        m = BANNED.search(strip(x)) or tb.ADVICE.search(strip(x))
        if m: bad.append(f"{where}: \"{m.group(0)}\" is not allowed (the site's writing rules: no 'free', no cash or profit promises, no cashback, never 'only our code')")
        m = PLACES.search(strip(x))
        if m: bad.append(f"{where}: names {m.group(0)}: nothing aimed at the places the channel does not serve, and no lists of countries the link is not for")
    # button names and on-screen numbers come from the site's pages
    for d in SC:
        for where, x in shown(d):
            for b in re.findall(r"<b>(.*?)</b>", x):
                if norm(strip(b)) not in ptn: bad.append(f"scene '{d.get('chapter') or d.get('label') or d['kind']}', {where}: <b>{b}</b> is not on the pulled site pages (button names and bold terms only from the site, which takes them from Bybit's Help Center)")
            if where in ("src", "note", "fine", "label"): continue
            for n in re.findall(r"\d[\d,.]*\d|\d", strip(x)):
                if n.rstrip(".,") not in ptn: bad.append(f"scene '{d.get('chapter') or d.get('label') or d['kind']}', {where}: the number {n} is not on the pulled site pages")
    # pictures, steps, markers
    pics = {q["key"]: q for p in pages.values() for q in p["pics"]}
    for d in SC:
        used = [d.get("pic")] + [st.get("pic") for st in d.get("steps", [])]
        for kkey in [u for u in used if u]:
            if kkey not in pics: bad.append(f"picture {kkey} is not in pages.json (run pull_page.py for its page)")
        nb = len(d["bt"])
        for st in d.get("steps", []):
            if not 0 <= st["at"] < nb: bad.append(f"step {st['n']}: at={st['at']} but the scene has {nb} beats")
        for l in d.get("lines", []) + d.get("rows", []):
            if isinstance(l, dict) and not 0 <= l.get("at", 0) < nb: bad.append(f"a line or row has at={l.get('at')} but the scene has {nb} beats")
        if d["kind"] == "pic" and not d.get("note"): bad.append(f"scene '{d.get('chapter') or d.get('head')}': a picture needs its note (screenshot or diagram, whose, the date, the Bybit source)")
        if d["kind"] == "pic" and d.get("pic", "").endswith(".svg") and "not a screenshot" not in d.get("note", "").lower(): bad.append(f"scene '{d.get('chapter') or d.get('head')}': a diagram's note starts 'Diagram, not a screenshot.'")
    # chapters
    ch = [(d["t0"], d["chapter"]) for d in SC if d.get("chapter")]
    if not SC[0].get("chapter"): bad.append("the first scene needs a chapter (the first timestamp is 00:00)")
    if len(ch) < 3: bad.append("at least 3 chapters")
    for (a, n), (b, _) in zip(ch, ch[1:] + [(L, "")]):
        if b - a < 10: bad.append(f"chapter '{n}' is {b - a:.0f} s; each needs at least 10 s")
    # length and pace
    nw = len(T["words"]); wpm = nw / (L - tb.EXTRA) * 60
    if not 75 <= L <= 330: bad.append(f"length {L:.0f} s is outside 75-330 s")
    if not 132 <= wpm <= 168: warn.append(f"{wpm:.0f} wpm overall (aim for about 150)")
    # the thumbnail
    tw = strip(script.THUMB.get("text", "")).replace("*", "")
    if not tw or len(tw.split()) > 3: bad.append("THUMB text: 1 to 3 words")
    if tw and tw.lower() in title.lower(): bad.append("THUMB text repeats the title")
    # sources read on the day
    try: day = datetime.datetime.strptime(script.CHECKED, "%d %B %Y").date()
    except ValueError: day = None; bad.append("CHECKED must look like '30 December 2026'")
    today = (datetime.datetime.utcnow() + datetime.timedelta(hours=8)).date()
    if day and abs((today - day).days) > 3: bad.append(f"CHECKED is {script.CHECKED}; the sources must be read again on the day the video is made (today is {today:%d %B %Y} in Malaysia)")
    if not script.SOURCES: bad.append("SOURCES is empty")
    for sc in script.SOURCES:
        if sc.get("read") != script.CHECKED and not sc.get("why"): bad.append(f"source '{sc['title']}' was read on {sc.get('read')}, not on {script.CHECKED}: read it again, or say why not in why=")
        if sc.get("url") and not re.match(r"https://(www\.)?(bybit\.com|learn\.bybit\.com|announcements\.bybit\.com|aheadlearn\.app)/", sc["url"]): bad.append(f"source '{sc['title']}': only Bybit's own pages and the Ahead site are sources")
    if not any(sc.get("read") == script.CHECKED for sc in script.SOURCES): bad.append("no source was read again on CHECKED")
    for g in script.GUIDES:
        if g not in pages: bad.append(f"GUIDES names {g}, which was not pulled")
    if len(script.TAGS) > 30 or len(",".join(script.TAGS)) > 480: bad.append("TAGS: at most 30 tags and 480 characters together")
    return bad, warn

if __name__ == "__main__":
    voice = sys.argv[1] if len(sys.argv) > 1 else "bm_george"; sp = sys.argv[2] if len(sys.argv) > 2 else "auto"
    if not os.path.exists("pages.json"): sys.exit("pages.json is missing: run  python3 pull_page.py <page> [<page> ...]  first")
    pages = json.load(open("pages.json", encoding="utf-8"))
    for p in script.PAGES:
        if p not in pages: sys.exit(f"PAGES names {p}, but pages.json does not have it: run pull_page.py with every page in PAGES")
    os.makedirs("audio", exist_ok=True)
    if sp == "auto": speed, a, T = tb.auto_speed(voice, target=getattr(script, "VOICE_WPM", 150), lo=0.92, hi=1.15)
    else: speed = float(sp); a, T = tb.build(voice, speed)
    SC = times(T); T["scenes"] = SC; T["title"] = script.TITLE
    pics = {}
    for p in pages.values():
        for q in p["pics"]:
            d = {"kind": q["kind"], "w": q["w"], "h": q["h"], "marks": q["marks"]}
            if q["kind"] == "svg": d["svg"] = open(f"web/pics/{q['key']}", encoding="utf-8").read()
            else:
                d["src"] = f"pics/{q['key']}"
                if not d["w"]:
                    from PIL import Image
                    d["w"], d["h"] = Image.open(f"web/pics/{q['key']}").size
            pics[q["key"]] = d
    used = {k for d in SC for k in [d.get("pic")] + [st.get("pic") for st in d.get("steps", [])] if k} | {script.THUMB.get("pic")}
    meta = {"title": script.TITLE, "thumb": script.THUMB, "checked": script.CHECKED, "code": tutlib.CODE}
    sf.write("audio/vo_final.wav", a, tb.SR); json.dump(T, open("audio/timing.json", "w"), indent=1)
    open("web/data.js", "w", encoding="utf-8").write("window.TIMING = " + json.dumps(T, ensure_ascii=False) + ";\nwindow.PICS = " + json.dumps({k: v for k, v in pics.items() if k in used}, ensure_ascii=False) + ";\nwindow.META = " + json.dumps(meta, ensure_ascii=False) + ";\n")
    nw = len(T["words"]); L = T["duration"] + 1.25; spk = sum(s["e"] - s["s"] for s in T["sentences"])
    print(f"voice {voice} speed {speed}: VIDEO {L:.1f} s ({int(L // 60)}:{int(L % 60):02d}), {nw} words, {nw / (L - tb.EXTRA) * 60:.0f} wpm overall, {nw / spk * 60:.0f} wpm while speaking")
    print("scenes: " + " · ".join(f"{d['t0']:.1f} {d['kind']}" + (f" [{d['chapter']}]" if d.get("chapter") else "") for d in SC))
    bad, warn = checks(T, SC, pages)
    from faster_whisper import WhisperModel
    from scipy.signal import resample_poly
    wm = WhisperModel("small.en", device="cpu", compute_type="int8")
    segs, _ = wm.transcribe(resample_poly(a, 2, 3).astype(np.float32), language="en", beam_size=5, word_timestamps=True)
    heard = [(tb.norm(w.word), w.start) for s in segs for w in s.words]
    miss = [w["t"] for w in T["words"] if not any(h[0] == tb.norm(w["t"]) and abs(h[1] - w["s"]) < 1.5 for h in heard)]
    print("caption words not heard near their time (digits and names are often spelled differently; listen for the rest):", miss)
    for w in warn: print("WARN:", w)
    if bad: print("FIX BEFORE RENDERING:"); [print(" -", b) for b in bad]; sys.exit(2)
    print("checks OK")
