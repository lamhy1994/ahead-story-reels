# The Button That Did Nothing  (episode 30, turn format, SKILL.md §0: something odd from ordinary life -> a jump to trading -> the logic that joins them -> an ending that is felt)
# Mechanism both halves share: the illusion of control (chance mistaken for control). The outcome you want arrives just after you act, so it feels as if
# your action caused it, even when it was coming anyway: the walk light runs on a timer, the price moves on its own. And the feeling makes you press more.
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 ../../hooklab.py pick` printed FORMAT, OPEN and CTA_ARM for episode 30.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N"); the last card carries the closing line
OPEN = {"words": "whatif", "text": "captions", "picture": "place", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("What if the crossing button you keep pressing does nothing?", ["button", "nothing?"]),                      # 1  hook: the odd thing everybody has met, as a what-if
 ("You press the same button when you trade.", ["same", "trade."]),                                             # 2  the turn: a jump to trading that makes no sense yet
 ("Here's why.", ["why."]),                                                                                     # 3
 ("In New York, three crossing buttons in four did nothing.", ["three", "four", "nothing."]),                   # 4  the reason behind the odd thing, with its number (NYT, 27 Feb 2004)
 ("The lights ran on a timer.", ["timer."]),                                                                    # 5
 ("So when you trade, the price is the light.", ["price", "light."]),                                           # 6  the same mechanism in trading, one step a sentence
 ("You tap, refresh, and move your stop.", ["tap,", "refresh,", "stop."]),                                      # 7
 ("Then it moves, and it feels like you moved it.", ["feels", "you"]),                                          # 8
 ("But it went green right after you pressed. That feels like proof.", ["green", "proof."]),                    # 9  rehook: the thing that feels like proof and is not
 ("It isn't. In one study, investors who went online traded more.", ["isn't.", "online", "more."]),           # 10 the number that teaches (Barber and Odean 2002)
 ("They fell behind the market by more than three percent a year.", ["behind", "three"]),                      # 11
 ("Ten presses won't make it green sooner. Ten more trades won't either.", ["Ten", "sooner.", "trades"]),       # 12 the ending: the same number on both sides
 ("Maybe you were never steering. Maybe you were just pressing the button.", ["steering.", "button."]),         # 13 the line that is felt
]
PARAS = [[0], [1], [2, 3, 4], [5, 6, 7], [8], [9, 10], [11], [12]]   # sentence indices spoken in one breath
PAUSE = [0.22, 0.28, 0.26, 0.28, 0.24, 0.30, 0.45, 0.0]              # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                           # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5, 6, 7], "rehook": [8], "body2": [9, 10], "lesson": [11, 12]}

# OPEN text = captions: no headline box. The first sentence shows as captions from frame 0; HOOK_SUB is the small chip under them.
HOOK_SUB = "the crossing button"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["You were never steering.", "You were just *pressing the button*."]
LESSON_USE = "Before you press: what happens if you don't?"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
