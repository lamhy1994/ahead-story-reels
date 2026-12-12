# Two Small Pizzas  (episode 67, turn format, SKILL.md §0: something odd from ordinary life -> a jump to trading -> the logic that joins them -> an ending that is felt)
# Mechanism both halves share: both multiply where the eye adds. A pizza's size is its width times its width, and the eye judges it by the width
# alone (Krider, Raghubir & Krishna, Marketing Science 2001: "a single linear dimension inappropriately dominates the two-dimensional area
# comparison"), so one 18-inch pizza (254 square inches) beats two 12-inch ones (226). Money after two moves is one move times the other:
# up x% and down x% leaves (1 + x)(1 - x) = 1 - x squared, so the loss is the swing times the swing: 10% each way loses 1%, 20% loses 4%,
# 50% loses a quarter (odds.py). Twice the width, four times the pizza; twice the swing, four times the loss.
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 ../../hooklab.py pick` printed these for episode 67.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N")
OPEN = {"words": "scene", "text": "captions", "picture": "place", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("Pizza night, and you're sure two pizzas beat one big one.", ["sure", "two", "big"]),                                  # 1  hook (words = scene): the moment, present tense
 ("You make the same mistake every time you trade.", ["same", "trade."]),                                               # 2  the turn: a jump to trading that makes no sense yet
 ("Here's why.", ["why."]),                                                                                             # 3
 ("One 18-inch pizza holds more than two 12-inch ones.", ["One", "more", "two"]),                             # 4  the odd answer (254 against 226 square inches)
 ("Your eye reads the width. But a pizza grows width times width.", ["width.", "times"]),                               # 5  the real reason (Krider et al. 2001)
 ("Money multiplies the same way.", ["Money", "multiplies"]),                                                        # 6  the same mechanism in trading
 ("Up 10%, then down 10, and you're down one.", ["10%,", "down", "one."]),                                               # 7
 ("Then 20 each way, and you're down four.", ["20", "four."]),                                                              # 8  the ladder: twice the swing, four times the loss
 ("But fall 50%, bounce 50, and it feels even.", ["50%,", "bounce", "even."]),                                       # 9  rehook: the thing that feels like proof and is not
 ("You're down a quarter.", ["quarter."]),                                                                             # 10 the number that teaches (odds.py)
 ("Twice the width, four times the pizza. Twice the swing, four times the loss.", ["pizza.", "loss."]),                # 11 the ending: the same number on both sides
 ("Maybe your coin wasn't falling. Maybe the swings were eating it, slice by slice.", ["falling.", "swings", "slice."]),  # 12 the line that is felt
]
PARAS = [[0], [1, 2], [3], [4], [5, 6], [7], [8], [9], [10], [11]]     # sentence indices spoken in one breath
PAUSE = [0.24, 0.26, 0.22, 0.26, 0.22, 0.26, 0.2, 0.3, 0.45, 0.0]       # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                               # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5, 6, 7], "rehook": [8], "body2": [9], "lesson": [10, 11]}

# Open and close loops (Keith, 11 Dec 2026, SKILL.md §0): for each sentence, what the viewer was wondering that it answers, and the
# new question it leaves (ending with ?). Only the last line opens nothing, and it closes the hook's question.
LOOPS = [
 ("", "don't two pizzas beat one?"),                                                          # 1
 ("what has pizza got to do with me?", "what mistake do I make?"),                            # 2
 ("do I really?", "why, then?"),                                                              # 3
 ("don't two beat one?", "how can one hold more than two?"),                                  # 4
 ("how can one hold more?", "so what does that have to do with my trades?"),                  # 5
 ("what has it got to do with my trades?", "multiplies how?"),                                # 6
 ("multiplies how?", "only one percent, so what?"),                                           # 7
 ("so what?", "and when the swing is big?"),                                                  # 8
 ("and a big swing?", "aren't I even, then?"),                                                # 9  rehook
 ("am I even?", "why didn't I see that?"),                                                    # 10
 ("why didn't I see it?", "so what was happening to my coin?"),                               # 11
 ("why was I so sure two beat one? (the hook: I judge by the width, and the swings ate the pizza)", ""),   # 12
]

# No banner (OPEN text = captions): the first words show as captions from frame 0; HOOK_SUB is a small chip at y 472.
HOOK = None
HOOK_SUB = "pizza night · two smalls or one large?"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["Your coin wasn't *falling*.", "The swings were eating it."]
LESSON_USE = "Before a wilder coin: swing × swing = what one round trip costs."

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
