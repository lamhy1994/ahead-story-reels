# The Crossed-Out Price  (episode 31, turn format, SKILL.md §0: something odd from ordinary life -> a jump to trading -> the logic that joins them -> an ending that is felt)
# Mechanism both halves share: anchoring. The first number you see becomes the ruler you measure the next one with, whether or not it says anything
# about value: the crossed-out "was" price on a sale tag, the old high on a chart. Even a random number on a wheel moved people's guesses (Tversky and Kahneman 1974).
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 ../../hooklab.py pick` printed FORMAT, OPEN and CTA_ARM for episode 31.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N"); the last card carries the closing line
OPEN = {"words": "whatif", "text": "banner", "picture": "action", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("What if the crossed-out price is the reason you buy?", ["crossed-out", "buy?"]),                          # 1  hook: the odd thing everybody has met, as a what-if
 ("You trade the same way.", ["trade", "same"]),                                                            # 2  the turn: a jump to trading that makes no sense yet
 ("Here's why.", ["why."]),                                                                                 # 3
 ("In one study, a wheel stopped on ten or sixty-five before a quiz.", ["wheel", "sixty-five"]),            # 4  the reason behind the odd thing, with its number (Tversky and Kahneman 1974)
 ("The sixty-five group guessed almost twice as high.", ["twice"]),                                         # 5
 ("The first number becomes the ruler.", ["first", "ruler."]),                                              # 6
 ("On a chart, the old high is the crossed-out price.", ["high", "crossed-out"]),                           # 7  the same mechanism in trading, one step a sentence
 ("So sixty percent below it looks like a sale.", ["sixty", "sale."]),                                      # 8
 ("But it's down sixty percent already. That feels like proof.", ["already.", "proof."]),                   # 9  rehook: the thing that feels like proof and is not
 ("It isn't. Every price that fell ninety percent was down sixty percent first.", ["isn't.", "ninety", "first."]),   # 10 the number that teaches (odds.py)
 ("Then it lost three quarters of what was left.", ["three", "quarters"]),                                  # 11
 ("Sixty percent off a jacket, or a chart. Neither tells you what it's worth.", ["jacket,", "chart.", "worth."]),    # 12 the ending: the same number on both sides
 ("Maybe it was never cheap. Maybe you just saw the old price first.", ["cheap.", "old"]),                  # 13 the line that is felt
]
PARAS = [[0], [1], [2, 3, 4], [5, 6, 7], [8], [9, 10], [11], [12]]   # sentence indices spoken in one breath
PAUSE = [0.22, 0.28, 0.26, 0.28, 0.24, 0.30, 0.45, 0.0]              # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                           # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5, 6, 7], "rehook": [8], "body2": [9, 10], "lesson": [11, 12]}

# OPEN text = banner: the headline that stays on screen. 2 lines, 10 words at most, *one* amber word. HOOK_SUB is the small tag on its top edge.
HOOK = ["Why “was $200”", "makes $80 feel *cheap*"]
HOOK_SUB = "the crossed-out price"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["It was never *cheap*.", "You just saw the old price first."]
LESSON_USE = "Before you call it cheap: cheap compared to what?"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
