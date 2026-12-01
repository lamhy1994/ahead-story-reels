# Butter Side Down  (episode 37, turn format, evergreen: SKILL.md §0)
# Mechanism both halves share: a race between the floor and the turn. Toast that tips off an ordinary table spins too slowly to come all the way
# round before it hits the floor: it has time for about half a turn, so butter up lands butter down; from about 3 m it would land butter up
# (Matthews 1995, European Journal of Physics; Wikipedia, Indiana Public Media). Leverage sets how far your trade can fall before the floor
# (100x: a drop of about 1% takes the margin), so even when up and down are fifty-fifty, a trade waiting for a 10% rise hits the floor first
# about ten times in eleven (odds.py: exact gambler's-ruin odds f / (f + t), checked by simulation). Not bad luck: the set-up decides.
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 ../../hooklab.py pick` printed FORMAT, OPEN and CTA_ARM for episode 37.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N"); the last card carries the closing line
OPEN = {"words": "scene", "text": "captions", "picture": "place", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("Sunday breakfast, your toast slides off the table, butter side down.", ["toast", "butter", "down."]),     # 1  hook: a cold open in the moment (words = scene), said to you
 ("Your trades land the same way.", ["trades", "same"]),                                                     # 2  the turn: a jump to trading that makes no sense yet
 ("Here's why.", ["why."]),                                                                                  # 3
 ("Toast tips over the edge and starts to spin.", ["edge", "spin."]),                                        # 4  the reason behind the odd thing (Matthews 1995)
 ("But an ordinary table gives it time for only half a turn.", ["ordinary", "half"]),                        # 5  its number: half a turn
 ("From three metres up, it would land butter side up.", ["three", "up."]),                                  # 6  more room, the same toast lands right
 ("Leverage is your table. More leverage, lower table.", ["Leverage", "lower"]),                             # 7  the same mechanism in trading
 ("At a hundred times, it's just one percent high.", ["hundred", "one"]),                                    # 8  100x: a drop of about 1% takes the margin
 ("But losing it all still feels like bad luck.", ["losing", "bad", "luck."]),                               # 9  rehook: the thing that feels like proof and is not
 ("It isn't. Say you're waiting for a ten percent rise.", ["isn't.", "waiting", "ten"]),                     # 10 the number that teaches (odds.py)
 ("Even when up and down are fifty-fifty, the floor comes first ten times in eleven.", ["fifty-fifty,", "floor", "eleven."]),  # 11
 ("The toast never had room to turn. Neither did your trade.", ["room", "Neither"]),                          # 12 the ending: the same room on both sides
 ("Maybe it wasn't bad luck. Maybe you just set the table too low.", ["luck.", "low."]),                      # 13 the line that is felt
]
PARAS = [[0], [1, 2], [3, 4], [5], [6], [7], [8], [9, 10], [11], [12]]  # sentence indices spoken in one breath
PAUSE = [0.22, 0.26, 0.22, 0.24, 0.22, 0.26, 0.22, 0.26, 0.45, 0.0]   # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                            # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5, 6, 7], "rehook": [8], "body2": [9, 10], "lesson": [11, 12]}

# OPEN text = captions: no headline box; HOOK_SUB is the small chip at the start (subject).
HOOK = []
HOOK_SUB = "the café · sunday breakfast"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["It wasn't bad luck.", "You set the table too *low*."]
LESSON_USE = "Before you open a trade: how far down is your floor?"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
