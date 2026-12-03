# Everyone's Shortcut  (episode 42, turn format, evergreen: SKILL.md §0)
# Mechanism both halves share: crowding. A shortcut is fast only while few take it: every driver picks the road that is fastest for them,
# so they all pick the same one and it jams. In the classic example of Braess's paradox 4,000 drivers do that, and a new zero-time
# shortcut takes everyone's trip from 65 to 80 minutes (Wikipedia, "Braess's paradox"; Pass, A Course in Networks and Markets, ch. 7,
# Cornell; odds.py). A trading pattern is the same: it pays only while few trade it. 97 return predictors from 79 studies paid 58% less
# after they were published, the ones with the best returns before fell the most, and trading volume in them rose (McLean and Pontiff,
# "Does Academic Research Destroy Stock Return Predictability?", Journal of Finance 71(1), 2016).
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 ../../hooklab.py pick` printed FORMAT, OPEN and CTA_ARM for episode 42.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N"); the last card carries the closing line
OPEN = {"words": "scene", "text": "captions", "picture": "action", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("Your map app finds a shortcut, and so does everyone else's.", ["shortcut,", "everyone"]),                 # 1  hook: a cold open in the moment (words = scene), said to you
 ("Your best trading pattern dies the same way.", ["trading", "dies"]),                                     # 2  the turn: a jump to trading that makes no sense yet
 ("Here's why.", ["why."]),                                                                                 # 3
 ("Every driver picks the road that's fastest for them.", ["fastest"]),                                     # 4  the reason behind the odd thing (Braess's paradox)
 ("In the classic example, all four thousand pick the same one.", ["four", "thousand", "same"]),            # 5  (Wikipedia; Pass, Cornell)
 ("And the shortcut makes every one of them fifteen minutes later.", ["every", "fifteen"]),                 # 6  its number: 65 -> 80 minutes (odds.py)
 ("A winning pattern is a shortcut too.", ["pattern", "shortcut"]),                                         # 7  the same mechanism in trading
 ("It pays until everyone knows it.", ["pays", "everyone"]),                                                # 8
 ("But it worked for months. That's proof, right?", ["months.", "proof,"]),                                 # 9  rehook: the thing that feels like proof and is not
 ("That's what brought the crowd.", ["crowd."]),                                                            # 10
 ("One study tracked ninety-seven patterns from research papers.", ["ninety-seven", "research"]),           # 11 the number that teaches (McLean and Pontiff 2016)
 ("Once published, they paid less than half as much.", ["published,", "half"]),                             # 12 (58% lower post-publication)
 ("The best ones fell the most.", ["best", "most."]),                                                       # 13 (declines greater for higher in-sample returns)
 ("Four thousand cars, you'd see. Four thousand traders on a chart, you won't.", ["cars,", "traders", "won't."]),   # 14 the ending: the same number on both sides
 ("Maybe your pattern didn't break. Maybe it just got popular.", ["break.", "popular."]),                    # 15 the line that is felt
]
PARAS = [[0], [1, 2], [3, 4], [5], [6, 7], [8, 9], [10, 11], [12], [13], [14]]   # sentence indices spoken in one breath
PAUSE = [0.22, 0.24, 0.22, 0.28, 0.24, 0.28, 0.22, 0.30, 0.45, 0.0]          # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                                    # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5, 6, 7], "rehook": [8], "body2": [9, 10, 11, 12], "lesson": [13, 14]}

# OPEN text = captions: no headline box; HOOK_SUB is the small chip at the start (subject).
HOOK = []
HOOK_SUB = "rush hour · the shortcut"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["Your pattern didn't break.", "It just got *popular*."]
LESSON_USE = "Before you trust a pattern: how many others know it?"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
