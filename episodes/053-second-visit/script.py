# The Second Visit  (episode 53, turn format, evergreen: SKILL.md §0)
# Mechanism both halves share (regression to the mean: chance + selection): you pick a thing at its best showing, and a best
# showing is partly luck, so the next one is more ordinary. A perfect night out is a run of lucky things lining up, "like tossing
# a coin and getting a long run of heads - unusual and difficult to repeat" (Adrian Barnett, The Conversation, 2017); "When the
# measurements are extreme, they are likely to be partly caused by chance" (Farnam Street, 2015, after Kahneman). A trader tops
# the list in a month like that, which is when you see them and when you join, so their next, ordinary month looks like a slump.
# Our own sums (odds.py): four things each right half the time all line up 1 time in 16; a trader who wins 6 trades in 10
# (20 a month, equal wins and losses) has a best month in a year that makes 2.7 times a normal month on average.
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 hooklab.py pick` printed FORMAT, OPEN and CTA_ARM for episode 53.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N"); the last card carries the closing line
OPEN = {"words": "you", "text": "captions", "picture": "action", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("Your second visit to that amazing restaurant is never as good.", ["second", "never", "good."]),           # 1  hook (words = you): the odd thing, said to you
 ("Same reason the trader you copy slumps when you join.", ["trader", "slumps", "join."]),                     # 2  the turn: a jump to trading that makes no sense yet
 ("Here's why.", ["why."]),                                                                                    # 3
 ("A perfect night is luck lining up: table, food, waiter, mood.", ["luck", "lining"]),                       # 4  the reason behind the odd thing (regression to the mean)
 ("Like four heads in a row: one night in sixteen.", ["four", "sixteen."]),                                   # 5  its number (odds.py: 1/16)
 ("A trader tops the list the same way, in a lucky month.", ["tops", "lucky"]),                               # 6  the same mechanism in trading
 ("So that's when you see them, and when you join.", ["see", "join."]),                                       # 7
 ("But their next month looks like proof they lost it.", ["proof", "lost"]),                                  # 8  rehook: the thing that feels like proof and is not
 ("It isn't.", ["isn't."]),                                                                                    # 9
 ("Say they win six trades in ten.", ["six", "ten."]),                                                        # 10 the number that teaches (odds.py)
 ("Their best month in a year makes over double a normal one.", ["best", "double"]),                          # 11
 ("You went back for the best night. You joined for the best month.", ["night.", "month."]),                  # 12 the ending: the same "best" on both sides, back at the table
 ("Maybe they never got worse. Maybe you just met them at their best.", ["worse.", "best."]),                 # 13 the line that is felt
]
PARAS = [[0], [1, 2], [3, 4], [5, 6], [7, 8], [9, 10], [11], [12]]  # sentence indices spoken in one breath
PAUSE = [0.24, 0.26, 0.26, 0.26, 0.28, 0.30, 0.45, 0.0]            # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                          # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5, 6], "rehook": [7], "body2": [8, 9, 10], "lesson": [11, 12]}

# OPEN text = captions: no HOOK card; the first words show as captions from frame 0. HOOK_SUB is a small chip (the subject).
HOOK_SUB = "regression to the mean"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["They never got *worse*.", "You just met them at their best."]
LESSON_USE = "Before you copy a trader: check their normal months."

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
