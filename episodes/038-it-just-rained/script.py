# It Just Rained  (episode 38, turn format, evergreen: SKILL.md §0)
# Mechanism both halves share: chance. One result cannot grade a probability. "30% chance of rain" means that if the same forecast came ten
# times, it would rain on about three of those days (NWS definition; Penn State Meteo 3), so a wet day does not make it wrong, and a forecast
# is only checked over many days (NOAA Climate.gov, 2014). A trading plan that wins seven times in ten still loses three in ten, and judged on
# one trade a coin flip passes half the time while the seven-in-ten plan fails three times in ten (odds.py). Judging a decision by how it
# turned out is outcome bias (Baron and Hershey 1988); here it is said to "you" as a habit.
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 hooklab.py pick` printed FORMAT, OPEN and CTA_ARM for episode 38 (words = wrong: the level added on 2 Dec 2026).
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N"); the last card carries the closing line
OPEN = {"words": "wrong", "text": "captions", "picture": "place", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("Thirty percent chance of rain, you get soaked, and the forecast wasn't wrong.", ["soaked,", "wasn't", "wrong."]),   # 1  hook: what you blame, turned over (words = wrong)
 ("Maybe neither was your last losing trade.", ["losing", "trade."]),                                                 # 2  the turn: a jump to trading that makes no sense yet
 ("Here's why.", ["why."]),                                                                                           # 3
 ("Thirty percent means that on ten days like this one, about three get rain.", ["ten", "three"]),                    # 4  the reason behind the odd thing (NWS; Penn State)
 ("So you just got one of the three.", ["one", "three."]),                                                            # 5
 ("A trading plan is a forecast too.", ["plan", "forecast"]),                                                         # 6  the same mechanism in trading
 ("Say yours wins seven trades in ten. Three still lose.", ["seven", "Three", "lose."]),                              # 7
 ("But a red trade still feels like proof.", ["red", "proof."]),                                                      # 8  rehook: the thing that feels like proof and is not
 ("It isn't. Judge a plan on one trade, and a coin flip passes half the time.", ["isn't.", "coin", "half"]),         # 9  the number that teaches (odds.py)
 ("Your seven-in-ten plan fails three times in ten. One trade can't tell them apart.", ["fails", "three", "apart."]), # 10
 ("One wet day doesn't break a forecast. One red trade doesn't break a plan.", ["wet", "red", "plan."]),              # 11 the ending: one on both sides
 ("Maybe your plan was fine. Maybe it just rained.", ["fine.", "rained."]),                                           # 12 the line that is felt
]
PARAS = [[0], [1, 2], [3, 4], [5, 6], [7], [8], [9], [10], [11]]     # sentence indices spoken in one breath
PAUSE = [0.24, 0.24, 0.24, 0.24, 0.22, 0.2, 0.26, 0.45, 0.0]         # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                            # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5, 6], "rehook": [7], "body2": [8, 9], "lesson": [10, 11]}

# OPEN text = captions: no headline box; HOOK_SUB is the small chip at the start (where we are).
HOOK = []
HOOK_SUB = "the park · 30% chance of rain"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["Your plan was fine.", "It just *rained*."]
LESSON_USE = "Before you drop a plan: was it judged on one trade?"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
