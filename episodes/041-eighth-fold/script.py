# The Eighth Fold  (episode 41, turn format, evergreen: SKILL.md §0)
# Mechanism both halves share: doubling. Every fold in half doubles the layers, so each fold is as big as all the folds before it put
# together, and after about seven (128 layers) the paper is a block too thick to bend (Chris Baird, West Texas A&M: "a standard piece of
# printer paper ... can indeed only be folded seven times"; Science News 2004: "difficult to get beyond about seven or eight folds";
# Live Science). Doubling the next trade after every loss works the same way: seven losses later the trade is 128 times the first, with
# 127 already lost and 255 on the line to win back 1, and in 200 fifty-fifty trades a run of seven losses is more likely than not (odds.py).
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 ../../hooklab.py pick` printed FORMAT, OPEN and CTA_ARM for episode 41.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N"); the last card carries the closing line
OPEN = {"words": "you", "text": "banner", "picture": "action", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("Fold a sheet of paper in half seven times, and you're stuck.", ["seven", "stuck."]),                  # 1  hook: the everyday oddity, said to you (words = you)
 ("You hit the same wall when you trade.", ["wall", "trade."]),                                         # 2  the turn: a jump to trading that makes no sense yet
 ("Here's why.", ["why."]),                                                                             # 3
 ("Every fold doubles the layers.", ["doubles"]),                                                       # 4  the reason behind the odd thing
 ("Seven folds make 128 layers, a block too thick to bend.", ["128", "thick"]),                         # 5  ... with its number (2^7, odds.py; Baird, Science News)
 ("Now lose a trade, and double the next one to win it back.", ["lose", "double"]),                     # 6  the same mechanism in trading, said to you as a habit
 ("Lose again? Double again.", ["again?", "again."]),                                                   # 7
 ("Seven losses later, your trade is 128 times the first.", ["Seven", "128"]),                          # 8  the same number on the trading side (odds.py)
 ("But seven losses in a row? That never happens.", ["never"]),                                         # 9  rehook: the thing that feels like proof and is not
 ("It does. Flip a coin 200 times, and seven tails in a row is more likely than not.", ["does.", "200", "likely"]),   # 10 the number that teaches (54%, odds.py)
 ("Paper stops you at the seventh fold. Nobody stops you at the seventh loss.", ["Paper", "Nobody"]),   # 11 the ending: the same number on both sides
 ("Maybe it wasn't bad luck. Maybe you just ran out of folds.", ["luck.", "folds."]),                    # 12 the line that is felt
]
PARAS = [[0], [1, 2], [3, 4], [5, 6], [7], [8], [9], [10], [11]]      # sentence indices spoken in one breath
PAUSE = [0.24, 0.24, 0.24, 0.22, 0.28, 0.24, 0.30, 0.45, 0.0]        # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                            # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5, 6, 7], "rehook": [8], "body2": [9], "lesson": [10, 11]}

# OPEN text = banner: the headline that stays on screen for the whole video (2 lines, 10 words at most, one *amber* word); HOOK_SUB is its small tag.
HOOK = ["Why paper won't fold", "an *eighth* time"]
HOOK_SUB = "the paper-folding limit"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["It wasn't bad luck.", "You ran out of *folds*."]
LESSON_USE = "Before you double up: how many losses can you pay for?"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
