# Down the Middle  (episode 59, turn format, SKILL.md §0: something odd from ordinary life -> a jump to trading -> the logic that joins them -> an ending that is felt)
# Mechanism both halves share: action bias. When acting is the norm, a bad result after doing nothing feels worse than the same result after doing something,
# so you act even when waiting would do better. A keeper dives because a goal while he stands still feels like his fault (Bar-Eli et al. 2007: 286 penalties,
# nearly 3 kicks in 10 to the centre, keepers stayed there 6 times in 100); a trader jumps in because a rally missed while waiting feels like his fault and
# a loss after jumping in feels like bad luck. The cost of always diving: 97 in 100 people who day-traded for 300 days or more lost money (Chague et al. 2019).
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 ../../hooklab.py pick` printed these for episode 59.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N")
OPEN = {"words": "clock", "text": "captions", "picture": "place", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("A split second before the kick, you dive, and it goes down the middle.", ["second", "dive,", "middle."]),     # 1  hook: the odd thing everybody knows (words = clock)
 ("You dive the same way when you trade.", ["dive", "trade."]),                                                 # 2  the turn: a jump to trading that makes no sense yet
 ("Here's why.", ["why."]),                                                                                     # 3
 ("Nearly three kicks in ten go down the middle.", ["three", "middle."]),                                       # 4  the real reason behind the odd thing, with its number (Bar-Eli et al. 2007)
 ("But keepers stay there six times in a hundred.", ["stay", "six"]),                                         # 5
 ("Stand still and miss? It feels like your fault. Dive and miss? Just bad luck.", ["still", "fault.", "luck."]),  # 6  why: diving is the norm (norm theory)
 ("Trading feels the same.", ["Trading", "same."]),                                                     # 7  the same mechanism in trading
 ("Wait and miss a rally? Your fault. Jump in and lose? Bad luck.", ["Wait", "fault.", "luck."]),              # 8
 ("But all that diving feels like progress.", ["diving", "progress."]),                                        # 9  rehook: the thing that feels like proof
 ("It isn't. In one study, 97 in 100 people who day-traded for 300 days or more lost money.", ["isn't.", "97", "lost"]),  # 10 the number that teaches (Chague et al. 2019)
 ("In goal, you get a split second. On a chart, you get all day. You still dive.", ["second.", "day.", "dive."]),  # 11 the ending: the same clock on both sides
 ("Maybe you're not trading. Maybe you're just diving.", ["trading.", "diving."]),                             # 12 the line that is felt
]
PARAS = [[0], [1, 2], [3, 4], [5], [6, 7], [8], [9], [10], [11]]     # sentence indices spoken in one breath
PAUSE = [0.24, 0.28, 0.24, 0.26, 0.26, 0.22, 0.30, 0.45, 0.0]         # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                            # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5, 6, 7], "rehook": [8], "body2": [9], "lesson": [10, 11]}

# OPEN text = captions: no headline box; HOOK_SUB is the small chip at the start (where we are).
HOOK = []
HOOK_SUB = "a penalty in the park · you're in goal"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["You're not trading.", "You're just *diving*."]
LESSON_USE = "Before you trade: would waiting really be worse?"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
