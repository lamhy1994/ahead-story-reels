# The Family-Size Bag  (episode 39, turn format, evergreen: SKILL.md §0)
# Mechanism both halves share: unit bias. We judge "how much" by the unit we are handed, not by the size of the whole.
# A spoon four times bigger, and people still took one scoop and ate about twice as much (Geier, Rozin and Doros 2006; Penn, 21 Nov 2005;
# APS Observer, Jul 2006); bigger packets of crisps, more eaten (Rolls et al. 2004). A coin is a unit too: a low price per coin looks like
# room to grow (Birru and Wang 2016, "Nominal price illusion": investors overestimate the room to grow of low-priced stocks), but the size
# of the whole is the price times every coin, and that whole has to grow for the price to grow (odds.py).
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 hooklab.py pick` printed FORMAT, OPEN and CTA_ARM for episode 39.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N"); the last card carries the closing line
OPEN = {"words": "wrong", "text": "captions", "picture": "place", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("You didn't finish that family-size bag because you were hungry.", ["didn't", "family-size", "hungry."]),   # 1  hook: what you believe, turned over (words = wrong)
 ("And it's why one-cent crypto coins look cheap to you.", ["one-cent", "crypto", "cheap"]),                  # 2  the turn: a jump to money that makes no sense yet
 ("Here's how.", ["how."]),                                                                                    # 3
 ("In one study, a sweets bowl got a spoon four times bigger.", ["sweets", "spoon", "four"]),         # 4  the reason behind the odd thing (Geier, Rozin and Doros 2006)
 ("People still took one scoop, and ate about twice as much.", ["one", "scoop,", "twice"]),                   # 5
 ("We take one unit, whatever its size.", ["one", "unit,", "size."]),                                         # 6
 ("A coin is a unit too, and one cent looks like room to grow.", ["coin", "unit", "grow."]),                  # 7  the same mechanism in money (Birru and Wang 2016)
 ("But one cent hides the size of the bag.", ["hides", "bag."]),                                               # 8  rehook: what feels like proof (room to grow) is not
 ("One cent times a trillion coins is ten billion dollars.", ["trillion", "ten", "billion"]),                 # 9  the size of the whole (odds.py)
 ("So for one dollar, that bag must grow a hundred times.", ["dollar,", "hundred", "times."]),           # 10 the number that teaches (odds.py)
 ("You take one scoop, whatever the spoon. You see one cent, whatever the bag.", ["scoop,", "cent,", "bag."]),  # 11 the ending: one on both sides
 ("Maybe that coin was never cheap. Maybe you just saw a smaller piece.", ["never", "cheap.", "piece."]),     # 12 the line that is felt
]
PARAS = [[0], [1, 2], [3, 4], [5, 6], [7], [8, 9], [10], [11]]     # sentence indices spoken in one breath
PAUSE = [0.24, 0.24, 0.22, 0.24, 0.24, 0.26, 0.45, 0.0]             # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                          # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5, 6], "rehook": [7], "body2": [8, 9], "lesson": [10, 11]}

# OPEN text = captions: no headline box; HOOK_SUB is the small chip at the start (where we are).
HOOK = []
HOOK_SUB = "match day · the family-size bag"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["It was never *cheap*.", "You saw a smaller piece."]
LESSON_USE = "Before you call a coin cheap: its price × every coin = ?"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
