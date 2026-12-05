# The Watched Pot  (episode 45, turn format, evergreen: SKILL.md §0)
# Mechanism both halves share: how often you look. Looking does not change the thing, it changes what you feel of it.
# Watch a pot and you count every second, so the same wait feels longer: people told to watch a pot of water for the boil
# judged a 240-second interval as longer than people who were not (Cahoon & Edmonds, Bulletin of the Psychonomic Society 16,
# 1980); "the more attention that is allocated directly for time, the longer the duration will be experienced" (Dan Zakay,
# The Psychologist, BPS, 2012). Check your money often and you count every dip: a fund that averages 8% a year with 16% swings
# is down on about 49% of days but about 34% of years (odds.py). Professional traders randomised to see prices every second or
# every four hours: the four-hour group invested 33% more in the risky fund and made 53% more profit; both saw the same prices,
# the every-second group "saw more negative draws" (Larson, List & Metcalfe, NBER Working Paper 22605, 2016; also Thaler,
# Tversky, Kahneman & Schwartz, QJE 1997: the investors with the most frequent feedback "took the least risk and earned the least money").
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 hooklab.py pick` printed FORMAT, OPEN and CTA_ARM for episode 45.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N"); the last card carries the closing line
OPEN = {"words": "whatif", "text": "captions", "picture": "action", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("If you stare at a [pot](/pˈɒt/), it takes forever to boil.", ["stare", "forever"]),                   # 1  hook (words = whatif: starts with "If you"), said to you
 ("Your money does the same thing.", ["money"]),                                                # 2  the turn: a jump to money that makes no sense yet
 ("Here's why.", ["why."]),                                                                      # 3
 ("In one test, people watching a [pot](/pˈɒt/) thought four minutes lasted longer.", ["watching", "longer."]),   # 4  the reason behind the odd thing (Cahoon & Edmonds 1980)
 ("Watch the time, and you feel every second.", ["every", "second."]),                          # 5  (Zakay 2012)
 ("Check your money every day, and it's down about half the days.", ["every", "half"]),          # 6  the same mechanism with money (odds.py: 49%)
 ("But checking often feels like being careful.", ["careful."]),                                 # 7  rehook: the thing that feels like proof and is not
 ("It isn't. It just shows you more losses.", ["isn't.", "losses."]),                            # 8
 ("Now check once a year, and it's down about one year in three.", ["once", "three."]),             # 9  (odds.py: 34%)
 ("In one study, traders saw prices every second, or every four hours.", ["second,", "four"]),  # 10 the number that teaches (Larson, List & Metcalfe 2016)
 ("The ones who looked less made 53% more.", ["less", "53%"]),                                                # 11
 ("The [pot](/pˈɒt/) boils on time, watched or not.", ["boils", "watched"]),                               # 12 the ending: back at the pot, the same on both sides
 ("The market moves the same, checked or not.", ["checked"]),                                    # 13
 ("Maybe it was never slow. Maybe you just kept looking.", ["slow.", "looking."]),               # 14 the line that is felt
]
PARAS = [[0], [1, 2], [3, 4], [5], [6, 7], [8], [9, 10], [11, 12], [13]]   # sentence indices spoken in one breath
PAUSE = [0.24, 0.26, 0.24, 0.26, 0.24, 0.24, 0.3, 0.45, 0.0]               # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                                 # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5], "rehook": [6], "body2": [7, 8, 9, 10], "lesson": [11, 12, 13]}

# OPEN text = captions: no headline box; HOOK_SUB is the small chip at y 472 for the first seconds.
HOOK_SUB = "the watched-pot problem"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["It was never *slow*.", "You just kept looking."]
LESSON_USE = "Before you check again: would it change your plan?"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
