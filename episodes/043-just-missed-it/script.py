# Just Missed It  (episode 43, turn format, evergreen: SKILL.md §0)
# Mechanism both halves share: a wait you land in at a random moment is more likely to be a long one, because long waits take up more of
# the time (the waiting-time or inspection paradox: length-biased sampling). Buses bunch (a late bus picks up more people and falls
# further behind, the one behind catches up: Sound Transit; Wikipedia, "Bus bunching"; Cornell Tech), so the gaps are uneven, and a
# random arrival lands in a long gap more often than a short one (Masuda and Porter, "The Waiting-Time Paradox", Frontiers for Young
# Minds, 2021; Downey, Probably Overthinking It, ch. 2, 2023; VanderPlas, "The Waiting Time Paradox, or, Why Is My Bus Always Late?").
# With buses 4 then 16 minutes apart, half the gaps are long but 8 in 10 people arrive in one (odds.py). A chart's waits between new
# highs work the same way: on a coin-flip chart only 1 gap in 10 lasts over a month, but 8 days in 10 sit inside one (odds.py).
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 ../../hooklab.py pick` printed FORMAT, OPEN and CTA_ARM for episode 43.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N"); the last card carries the closing line
OPEN = {"words": "scene", "text": "banner", "picture": "place", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("You reach the stop just as the bus pulls away.", ["stop", "pulls", "away."]),                         # 1  hook: a cold open in the moment (words = scene), said to you
 ("Every time you trade, you're standing at that stop.", ["trade,", "stop."]),                            # 2  the turn: a jump to trading that makes no sense yet
 ("Here's why.", ["why."]),                                                                                # 3
 ("Buses bunch up: four minutes apart, then sixteen.", ["bunch", "four", "sixteen."]),                    # 4  the reason behind the odd thing (bus bunching; the gaps are an example)
 ("Half the gaps are long.", ["Half", "long."]),                                                           # 5
 ("But eight in ten people arrive in one, because it's a bigger target.", ["eight", "ten", "bigger"]),    # 6  the waiting-time paradox, its number: 16 / 20 (odds.py)
 ("A chart has gaps too: the wait between new highs.", ["chart", "new", "highs."]),                       # 7  the same mechanism in trading
 ("Most last a day or two.", ["day", "two."]),                                                             # 8  (odds.py: 63% of the gaps)
 ("So it feels like the chart waits for you to buy.", ["waits", "buy."]),                                 # 9  rehook: the thing that feels like proof and is not
 ("It doesn't. On a coin-flip chart, only one gap in ten lasts over a month.", ["doesn't.", "one", "month."]),   # 10 (odds.py: 9.9% of the gaps)
 ("But eight days in ten sit inside one.", ["eight", "inside"]),                                           # 11 the number that teaches (odds.py: 81.7% of the days)
 ("Eight in ten at that stop got the long wait. Nobody calls it bad timing.", ["Eight", "long", "timing."]),     # 12 the ending: the same number, back at the stop
 ("Maybe your timing was never bad. Maybe long waits are just bigger targets.", ["never", "bigger"]),     # 13 the line that is felt
]
PARAS = [[0], [1, 2], [3, 4], [5], [6, 7], [8], [9], [10], [11], [12]]   # sentence indices spoken in one breath
PAUSE = [0.22, 0.24, 0.2, 0.28, 0.26, 0.3, 0.22, 0.3, 0.45, 0.0]        # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                               # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5, 6, 7], "rehook": [8], "body2": [9, 10], "lesson": [11, 12]}

# OPEN text = banner: the headline that stays on screen (2 lines, 10 words at most, *one* amber word); HOOK_SUB is the small tag on its top edge.
HOOK = ["Why you always land", "in the *long* wait"]
HOOK_SUB = "the bus-stop problem"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["Your timing was never *bad*.", "Long waits are just bigger targets."]
LESSON_USE = "Before you blame your timing: how long are this chart's usual waits?"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
