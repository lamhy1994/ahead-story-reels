# Transcribes a wav and checks that every caption word is heard near its time (number-aware:
# Whisper writes "twenty thousand pounds" as "£20,000", so heard numerals are expanded into words).
# Usage: python hearcheck.py <wav> [audio/timing.json]
import sys, re, json, numpy as np, soundfile as sf
from scipy.signal import resample_poly
from num2words import num2words
from faster_whisper import WhisperModel
norm = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
HOMO = [("2", "too"), ("two", "too"), ("to", "too"), ("collette", "colette"), ("dominos", "dominoes"), ("corweave", "coreweave"), ("corweaves", "coreweaves"), ("break", "brake"), ("breaks", "brakes"), ("breaking", "braking"), ("meters", "metres"), ("meter", "metre"), ("favorite", "favourite"), ("favorites", "favourites"), ("won", "one"), ("favor", "favour"), ("favors", "favours"), ("color", "colour"), ("roles", "rolls"), ("role", "roll"), ("apollo", "apolo"), ("ono", "ohno"), ("stephen", "steven")]   # brake / break sound the same (episode 28); won / one (episode 88); favor / favour (episode 94); roles / rolls (episode 95)
wav = sys.argv[1]; T = json.load(open(sys.argv[2] if len(sys.argv) > 2 else "audio/timing.json"))
a, sr = sf.read(wav)
if a.ndim > 1: a = a.mean(axis=1)
a = resample_poly(a, 16000, sr).astype(np.float32)
wm = WhisperModel("small.en", device="cpu", compute_type="int8")
segs, _ = wm.transcribe(a, language="en", beam_size=5, word_timestamps=True)
heard = []; ws = []; glued = []
for s in segs:
    for w in s.words:
        orig = w.word.strip()
        if re.search(r"[a-z][A-Z]|[A-Z]{2}[a-z]", orig): glued += [(x.lower(), w.start) for x in re.findall(r"[A-Z]+(?![a-z])|[A-Z][a-z]+|[a-z]+|\d+", orig)]   # "AITheNext" -> ai, the, next
        raw = orig.lower()
        if ws and re.fullmatch(r"[,.]?\d{3}[.,!?]?", raw) and re.search(r"\d$", ws[-1][0].rstrip(".,!?")):
            ws[-1] = (ws[-1][0].rstrip(".,!?") + raw, ws[-1][1]); ws.append((raw, w.start)); continue   # Whisper splits "20,000" into "20" + ",000";
            # the second token is kept on its own as well: "four, a hundred" comes out as "4," + "100", which is not 4,100 (episode 81)
        if ws and re.fullmatch(r"\.\d{1,2}[.,!?%]?", raw) and re.search(r"\d$", ws[-1][0]):
            ws[-1] = (ws[-1][0] + raw, ws[-1][1]); continue                           # … and "$115.8" into "$115" + ".8"
        ws.append((raw, w.start))
MULT = ("thousand", "million", "billion", "trillion")
for j, (raw, st) in enumerate(ws):
    heard.append((norm(raw), st))
    digits = re.sub(r"[^0-9]", "", raw)
    dm = re.search(r"(\d[\d,]*)\.(\d+)", raw)                     # "$3.5" is said "three and a half dollars" ("three point five")
    if dm:
        digits = dm.group(1).replace(",", "")
        if dm.group(2).rstrip("0") == "5": heard.extend([("and", st), ("a", st), ("half", st)])
        heard.append(("point", st)); heard.extend((num2words(int(d)), st) for d in dm.group(2))
    if "$" in raw and j + 1 < len(ws) and norm(ws[j + 1][0]) in MULT: heard.append(("dollars", ws[j + 1][1] + 0.4))   # "$466 billion": "dollars" is said after "billion"
    if digits:                                                       # keep the digits and add the words (1720 also gives "one thousand …", which is harmless)
        n = int(digits)
        for x in re.sub(r"[^a-z ]", " ", num2words(n).replace("-", " ")).split():
            if x != "and": heard.append((x, st))
        for x in re.sub(r"[^a-z\- ]", " ", num2words(n)).split():         # a hyphenated caption word ("ninety-nine") is heard as "99"
            if "-" in x: heard.append((norm(x), st))
        if n >= 100 and str(n).startswith("1"): heard.append(("a", st))          # "a hundred" / "a thousand" are written "100" / "1,000"
        if re.fullmatch(r"0{2,}", digits): heard.append(("double", st))          # "double zero" is written "00" (episode 49)
    if "£" in raw: heard.append(("pounds", st))
    if "$" in raw: heard.append(("dollars", st))
    if "%" in raw: heard.append(("percent", st))
    m = re.fullmatch(r"(\d+)(st|nd|rd|th)[.,!?]?", raw)                      # "12th" -> "twelfth" (the script writes ordinals as words)
    if m: heard.append((norm(num2words(int(m.group(1)), to="ordinal")), st)); heard.append(("the", st))   # "November the twentieth" is written "November 20th"
    for a, b in HOMO:                                                         # same sound, other spelling ("too" heard as "2")
        if norm(raw) == a: heard.append((b, st))
        if norm(raw) == b: heard.append((a, st))                             # both ways: a caption 'won' heard as 'one' (episode 120), 'one' heard as 'won' (episode 88)
heard += [(norm(ws[j][0]) + norm(ws[j + 1][0]), ws[j][1]) for j in range(len(ws) - 1)]
heard += [(norm(num2words(int(norm(ws[j][0])))) + norm(num2words(int(norm(ws[j + 1][0])))), ws[j][1]) for j in range(len(ws) - 1) if norm(ws[j][0]).isdigit() and norm(ws[j + 1][0]).isdigit()]   # "fifty-fifty" is written "50 50" (episode 37)
w2 = lambda x: norm(num2words(int(norm(x)))) if norm(x).isdigit() else norm(x)
heard += [(w2(ws[j][0]) + w2(ws[j + 1][0]) + w2(ws[j + 2][0]), ws[j][1]) for j in range(len(ws) - 2)]   # "seven-in-ten" is written "7 in 10" (episode 38)
for raw, st in ws:                                                           # Whisper may glue words ("AI-the-next") or write "dot com" as ".com"
    if re.search(r"[a-z][-.][a-z]", raw) or raw.startswith("."): heard.extend((norm(x), st) for x in re.split(r"[-.]", raw) if norm(x)); heard.extend([("dot", st), ("dotcom", st)] if ".com" in raw else [])   # a hyphenated caption word ("dot-com") is heard as two ("dot com")
for j, (raw, st) in enumerate(ws):                                       # a number word said before a number may come out as one numeral: "one 18-inch" -> "118 inch", "two 12-inch" -> "212 inch" (episode 67)
    m = re.fullmatch(r"([1-9])([1-9]\d)[.,!?%]?", raw)
    if m:
        a1, b1 = m.group(1), m.group(2); heard.append((norm(num2words(int(a1))), st)); heard.append((b1, st))
        heard.extend((x, st) for x in re.sub(r"[^a-z ]", " ", num2words(int(b1)).replace("-", " ")).split())
        if j + 1 < len(ws): heard.append((b1 + norm(ws[j + 1][0]), st))
heard += glued
print("HEARD:", " ".join(h[0] for h in heard))
near = lambda x, t: any(h[0] == x and abs(h[1] - t) < 1.5 for h in heard)
W_ = T["words"]                                                              # Whisper may write two caption words as one ("next door" -> "nextdoor")
numw = lambda x: norm(num2words(int(norm(x)))) if norm(x).isdigit() else None   # a caption numeral may come out as a word: "12" heard as "twelve" (episode 69)
miss = [(w["t"], w["s"]) for i, w in enumerate(W_) if not (near(norm(w["t"]), w["s"]) or (numw(w["t"]) and near(numw(w["t"]), w["s"])) or (i > 0 and near(norm(W_[i - 1]["t"]) + norm(w["t"]), w["s"])) or (i + 1 < len(W_) and near(norm(w["t"]) + norm(W_[i + 1]["t"]), w["s"])) or ("-" in w["t"] and all(near(norm(p), w["s"]) for p in w["t"].split("-") if norm(p))))]   # a hyphenated caption word heard as its parts: "hundred-to-one" as "100 to 1" (episode 79)
print("caption words not heard near their time:", miss)
sys.exit(1 if miss else 0)
