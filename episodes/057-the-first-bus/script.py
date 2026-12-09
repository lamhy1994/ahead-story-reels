# The First Bus  (episode 57, turn format, SKILL.md §0: something odd from ordinary life -> a jump to trading -> the logic that joins them -> an ending that is felt)
# Mechanism both halves share: feedback. A delay feeds itself (a late bus picks up more riders and falls further behind, the bus behind catches up),
# and a wild day feeds the next (a big move sets off a rush of trading that moves the price again), so both come in bunches.
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 ../../hooklab.py pick` printed these for episode 57.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N")
OPEN = {"words": "scene", "text": "banner", "picture": "action", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("You wait ages for a bus, and then three come at once.", ["ages", "three", "once."]),                                    # 1  hook: the odd thing everybody knows
 ("Your worst trading days come the same way.", ["worst", "trading", "same"]),                                              # 2  the turn: a jump to trading that makes no sense yet
 ("Here's why.", ["why."]),                                                                                                 # 3
 ("A bus two minutes late finds more people at every stop.", ["late", "more"]),                                             # 4  the real reason behind the odd thing
 ("Loading them slows it, and a dozen stops later the next bus has caught up.", ["slows", "dozen", "caught"]),               # 5  ... with one number (our model, odds.py)
 ("Now look at the market.", ["market."]),                                                                                 # 6  the same mechanism in trading
 ("A wild day gets everyone trading at once, and that rush makes the next days wild.", ["wild", "everyone", "rush"]),        # 7
 ("But the quiet day after a [crash](/kɹˈæʃ/) feels like the end.", ["quiet", "end."]),                                                # 8  rehook: the thing that feels like proof
 ("It isn't. Six of the market's ten best days came within two weeks of its ten worst.", ["isn't.", "Six", "worst."]),      # 9  the number that teaches (J.P. Morgan, S&P 500 2006-2025)
 ("At the bus stop, you expect two more. After a wild day, you expect none.", ["two", "none."]),                            # 10 the ending: the same number on both sides
 ("Maybe you weren't past it. Maybe you'd only seen the first bus.", ["past", "first"]),                                    # 11 the line that is felt
]
PARAS = [[0], [1, 2], [3, 4], [5, 6], [7], [8], [9], [10]]            # sentence indices spoken in one breath
PAUSE = [0.22, 0.28, 0.24, 0.26, 0.28, 0.30, 0.45, 0.0]               # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                            # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5, 6], "rehook": [7], "body2": [8], "lesson": [9, 10]}

# The headline that stays on screen (OPEN text = banner): 2 lines, 10 words at most, *one* amber word. HOOK_SUB is the small tag on its top edge.
HOOK = ["Why buses always", "come in *threes*"]
HOOK_SUB = "the bus-bunching problem"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["You weren't past it.", "You'd only seen the first *bus*."]
LESSON_USE = "After a wild day: could you take two more like it?"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
