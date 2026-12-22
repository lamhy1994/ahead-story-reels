# It'll Even Out  (episode 87, turn format, SKILL.md §0; theme luck, Keith's topic focus of 15 Dec 2026: something odd from ordinary life -> a jump to trading -> the logic that joins them -> an ending that is felt)
# Mechanism both halves share: a fair coin has no pull back to even. Every flip starts from wherever the score is, so a gap that opens
# just drifts, and the lead rarely changes hands (the arcsine law: Grinstead & Snell, Introduction to Probability, 12.3; Feller vol. 1 ch. III,
# "one of the players remains practically the whole time on the winning side"). Two friends flipping for the coffees every day, and a
# trading account whose trades have no edge, are the same walk: odds.py, exact: a year of daily flips is never level again after June
# 49.8% of the time; a hundred trades with no edge leave the account behind for the whole second half 25.3% of the time.
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 ../../hooklab.py pick` printed these for episode 87.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N")
OPEN = {"words": "quote", "text": "word", "picture": "action", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("“It'll even out,” you say, losing the coin toss for coffee again.", ["even", "coin", "again."]),          # 1  hook (words = quote): the line, then who says it
 ("You say it about your trading account too.", ["trading", "account"]),                                     # 2  the turn: a jump to trading that makes no sense yet
 ("Here's why it doesn't.", ["doesn't."]),                                                                   # 3
 ("A coin never pulls the score back. Each flip starts where you are.", ["never", "back.", "where"]),        # 4  the real reason
 ("Flip every day for a year, and half the time, after June it never evens out.", ["half", "June", "never"]),  # 5  its number (odds.py: 49.8%)
 ("Trade with no edge, and each trade is that coin.", ["edge,", "coin."]),                                   # 6  the same mechanism in trading
 ("But you got back to even once. Surely it comes back?", ["once.", "Surely"]),                              # 7  rehook: the thing that feels like proof
 ("Over a hundred trades, one account in four is behind the whole second half.", ["four", "behind", "half."]),  # 8  the number that teaches (odds.py: 25.3%)
 ("You'd never flip all year to win back a coffee.", ["year", "coffee."]),                                   # 9  the ending: the same number on both sides (all year), back at the café
 ("But you'll trade all year to win back a bad week.", ["trade", "week."]),                                  # 10
 ("Maybe it was never going to even out. Maybe even was just where you started.", ["never", "started."]),    # 11 the line that is felt
]
PARAS = [[0], [1, 2], [3], [4], [5], [6], [7], [8, 9], [10]]          # sentence indices spoken in one breath
PAUSE = [0.24, 0.26, 0.24, 0.26, 0.24, 0.26, 0.26, 0.45, 0.0]         # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                            # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5], "rehook": [6], "body2": [7], "lesson": [8, 9, 10]}

# Open and close loops (Keith, 11 Dec 2026, SKILL.md §0): for each sentence, what the viewer was wondering that it answers, and the
# new question it leaves (ending with ?). Only the last line opens nothing, and it closes the hook's question.
LOOPS = [
 ("", "will it really even out?"),                                                            # 1
 ("what has a coin toss got to do with me?", "my trading account: won't that even out either?"),   # 2
 ("does it even out?", "why doesn't it?"),                                                    # 3
 ("why doesn't it even out?", "then how long can the score stay one-sided?"),                 # 4
 ("how long can it stay one-sided?", "half the time? and what about my account?"),            # 5
 ("what about my account?", "so my account is just a coin toss?"),                            # 6
 ("", "I was back to even once: doesn't it always come back?"),                               # 7  rehook
 ("doesn't it always come back?", "so why do I keep waiting for even?"),                      # 8
 ("why do I keep waiting?", "then what am I doing with my trades?"),                          # 9
 ("what am I doing with my trades?", "so will it ever even out?"),                            # 10
 ("will it even out? (the hook: maybe not, and even was only the start)", ""),               # 11
]

# No banner and no hook card (OPEN text = word): one giant word on the first frame, the first words as captions under it from frame 0.
HOOK = None
HOOK_SUB = ""
WORD = "EVEN?"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["It may never *even* out.", "Even was where you started."]
LESSON_USE = "Before you wait: what does an average trade make after fees?"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
