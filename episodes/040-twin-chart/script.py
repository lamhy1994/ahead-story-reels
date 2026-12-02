# The Twin Chart  (episode 40, turn format, evergreen: SKILL.md §0)
# Mechanism both halves share: many comparisons make a coincidence almost certain. 23 people make 253 pairs, so two of them share a birthday
# more often than not (50.7%: Science Buddies in Scientific American; Harvey Mudd Math Fun Facts; odds.py); at the 2014 World Cup 16 of the
# 32 squads of 23 had a shared birthday (BBC More or Less, 16 Jun 2014; AFP). A hundred coins on a watchlist make 4,950 pairs of charts, so
# some pairs look like twins by chance alone: among a hundred charts drawn from coin flips, about thirty pairs come out over 90% alike, and
# what came next went the same way only half the time (odds.py).
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 hooklab.py pick` printed FORMAT, OPEN and CTA_ARM for episode 40.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N"); the last card carries the closing line
OPEN = {"words": "you", "text": "captions", "picture": "action", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("Two people on the pitch you're watching probably share a birthday.", ["Two", "pitch", "birthday."]),          # 1  hook: the odd thing, said to you (words = you)
 ("And it's why some crypto chart always looks like the last pump.", ["crypto", "chart", "pump."]),               # 2  the turn: a jump to money that makes no sense yet
 ("Here's how.", ["how."]),                                                                                       # 3
 ("Twenty-three people on a pitch make 253 pairs.", ["Twenty-three", "253", "pairs."]),                          # 4  the reason behind the odd thing (one number)
 ("That many long shots make a match more likely than not.", ["long", "shots", "match"]),                        # 5  50.7% (odds.py); 2014 World Cup: 16 of 32 squads (BBC, AFP)
 ("A hundred coins on your watchlist make almost five thousand pairs.", ["hundred", "watchlist", "thousand"]),   # 6  the same mechanism in trading (4,950)
 ("But a twin chart feels like a signal.", ["twin", "signal."]),                                                  # 7  rehook: what feels like proof and is not
 ("So we drew a hundred charts from pure coin flips.", ["hundred", "coin", "flips."]),                            # 8
 ("About 30 pairs came out over 90% alike.", ["30", "90%", "alike."]),                                            # 9  the number that teaches (odds.py: mean 30.2)
 ("What came next? The same way only half the time.", ["next?", "half"]),                                         # 10 odds.py: 49.6%
 ("Two people share a birthday, it's luck. Two charts share a shape, it's a signal?", ["birthday,", "luck.", "shape,", "signal?"]),  # 11 the ending: two on both sides
 ("Maybe that chart wasn't telling you anything. Maybe you just looked at enough of them.", ["wasn't", "enough"]),  # 12 the line that is felt
]
PARAS = [[0], [1, 2], [3, 4], [5], [6], [7, 8], [9], [10], [11]]      # sentence indices spoken in one breath
PAUSE = [0.24, 0.24, 0.24, 0.22, 0.26, 0.24, 0.26, 0.45, 0.0]          # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                            # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5], "rehook": [6], "body2": [7, 8, 9], "lesson": [10, 11]}

# OPEN text = captions: no headline box; HOOK_SUB is the small chip at the start (where we are).
HOOK = []
HOOK_SUB = "match day · 23 people on the pitch"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["It was never a *signal*.", "You just looked at enough charts."]
LESSON_USE = "Before you trust a twin chart: how many did you check?"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
