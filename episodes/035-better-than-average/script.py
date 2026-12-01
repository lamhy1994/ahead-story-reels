# Everyone's Above Average  (episode 35, turn format, evergreen: SKILL.md §0)
# Mechanism both halves share: overconfidence. Most of us put ourselves above the middle (93% of the American students in Svenson 1981
# put themselves above the median driver; a 2023 replication with 1,203 Americans found 91%), and the surer we are, the more we act.
# In trading that means more trades: of 66,465 households at a discount broker (1991-1996) those that traded most earned 11.4% a year
# net, the market 17.9%; gross, they did about as well as everyone else: the cost of trading so often made the gap (Barber and Odean 2000).
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 ../../hooklab.py pick` printed FORMAT, OPEN and CTA_ARM for episode 35.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N"); the last card carries the closing line
OPEN = {"words": "scene", "text": "captions", "picture": "place", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("You raise your hand when someone asks who drives better than average.", ["raise", "hand", "better"]),   # 1  hook: a cold open in the moment (words = scene), said to you
 ("You raise that same hand when you trade.", ["same", "trade."]),                                         # 2  the turn: a jump to trading that makes no sense yet
 ("Here's why.", ["why."]),                                                                                 # 3
 ("In one study, ninety-three percent put themselves in the top half.", ["ninety-three", "top"]),         # 4  the reason behind the odd thing, with its number (Svenson 1981)
 ("Only half can be.", ["half"]),                                                                           # 5
 ("We forget our own near-misses, and know little about other drivers.", ["forget", "near-misses,"]),     # 6  Svenson's explanation
 ("In trading, that feeling makes you trade more.", ["feeling", "more."]),                                 # 7  the same mechanism in trading (Barber and Odean 2000)
 ("But a few good trades feel like proof.", ["good", "proof."]),                                           # 8  rehook: the thing that feels like proof and is not
 ("They aren't. The households that traded most earned much less.", ["aren't.", "most", "less."]),       # 9  the number that teaches (the paper gives the two ends, 11.4% and 18.5%, not every group)
 ("Eleven percent a year. The market made eighteen.", ["Eleven", "eighteen."]),                            # 10
 ("Their picks weren't the problem. The trading was.", ["picks", "trading"]),                              # 11
 ("You'd laugh at ninety-three hands in a room. In trading, yours is one of them.", ["laugh", "ninety-three", "yours"]),   # 12 the ending: the same raised hand on both sides
 ("Maybe you are better than most. Every hand in that room thought so too.", ["better", "Every", "hand"]),                # 13 the line that is felt
]
PARAS = [[0], [1, 2], [3, 4], [5], [6], [7], [8], [9, 10], [11], [12]]   # sentence indices spoken in one breath
PAUSE = [0.22, 0.26, 0.24, 0.24, 0.24, 0.24, 0.22, 0.28, 0.45, 0.0]   # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                            # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5, 6], "rehook": [7], "body2": [8, 9, 10], "lesson": [11, 12]}

# OPEN text = captions: no headline box; HOOK_SUB is the small chip at the start (subject).
HOOK = []
HOOK_SUB = "driving school · a show of hands"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["You're better than most.", "Every *hand* thought so too."]
LESSON_USE = "Before you trade again: add up what your trades cost."

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
