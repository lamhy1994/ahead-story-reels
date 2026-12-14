# The New Manager  (episode 71, turn format, SKILL.md §0: something odd from ordinary life -> a jump to trading -> the logic that joins them -> an ending that is felt)
# Mechanism both halves share: chance plus selection at the extreme (regression to the mean). You act right after the worst run, the next stretch
# drifts back toward normal whatever you did, and the action gets the credit. Football: clubs sack the manager after a run of bad results
# (van Ours 2025: "in response to recent match results rather than underlying performance"); after a sacking, Premier League clubs gained 0.28
# points a game, and the same clubs in a slump as bad without a change gained 0.26 (Besters, van Ours & van Tuijl, De Economist 2016).
# Trading: a strategy that wins 6 trades in 10 (an example) still has weeks of 3 wins in 10 (about 3 weeks a year), and the week after one
# averages 6 again with nothing changed (odds.py).
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 ../../hooklab.py pick` printed these for episode 71.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N")
OPEN = {"words": "wrong", "text": "captions", "picture": "place", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("Your club sacks the manager, results pick up, and it wasn't the new manager.", ["sacks", "pick", "wasn't"]),    # 1  hook (words = wrong): what fans believe, turned over
 ("You do the same thing when you trade.", ["same", "trade."]),                                                     # 2  the turn: a jump to trading that makes no sense yet
 ("Here's why.", ["why."]),                                                                                          # 3
 ("Clubs sack at the bottom of a bad run.", ["bottom", "bad"]),                                                     # 4  the real reason (they act at the extreme)
 ("Sack him: about a quarter of a point more a game.", ["quarter", "point"]),                                       # 5  the number (Besters et al. 2016: +0.28 points a game)
 ("Keep him through a run as bad: the same.", ["Keep", "same."]),                                                   # 6  the proof (the same clubs, a slump as bad, no change: +0.26)
 ("You drop a strategy after its worst week.", ["drop", "worst"]),                                                  # 7  the same mechanism in trading
 ("Then the next week's better, and the swap feels like the fix.", ["better,", "swap", "fix."]),                 # 8  rehook: the thing that feels like proof and is not
 ("It isn't. Even a strategy that wins six in ten has weeks of three.", ["isn't.", "six", "three."]),               # 9  odds.py: P(3 or fewer of 10) = 5.5%, about 3 weeks a year
 ("And the week after averages six, with nothing changed.", ["six,", "nothing"]),                                   # 10 the number that teaches (odds.py: 6.0)
 ("Sacked or kept, the club bounces back. So would your old strategy.", ["Sacked", "kept,", "old"]),                # 11 the ending: the same on both sides
 ("Maybe it was never broken. Maybe you dropped it on its worst week.", ["broken.", "worst"]),                      # 12 the line that is felt
]
PARAS = [[0], [1, 2], [3], [4], [5], [6], [7], [8, 9], [10], [11]]     # sentence indices spoken in one breath
PAUSE = [0.24, 0.26, 0.2, 0.22, 0.26, 0.24, 0.28, 0.26, 0.45, 0.0]     # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                               # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5, 6], "rehook": [7], "body2": [8, 9], "lesson": [10, 11]}

# Open and close loops (Keith, 11 Dec 2026, SKILL.md §0): for each sentence, what the viewer was wondering that it answers, and the
# new question it leaves (ending with ?). Only the last line opens nothing, and it closes the hook's question.
LOOPS = [
 ("", "if it wasn't the new manager, what was it?"),                                     # 1
 ("what has football got to do with me?", "what same thing?"),                           # 2
 ("do I really?", "why, then?"),                                                         # 3
 ("why did the results pick up?", "what happens after the bottom?"),                     # 4
 ("what does sacking him buy?", "and if they had kept him?"),                            # 5
 ("what if they had kept him?", "so where do I do this?"),                               # 6
 ("where do I do this?", "and what happens next?"),                                      # 7
 ("what happens after I drop it?", "didn't the swap fix it?"),                            # 8  rehook
 ("didn't it fix it?", "so what comes after a week of three?"),                          # 9
 ("what comes after a bad week?", "so was my old strategy fine?"),                       # 10
 ("was the old one fine?", "then why did I drop it?"),                                   # 11
 ("if it wasn't the new manager, what was it? (the hook: the bottom of a run)", ""),     # 12
]

# No banner (OPEN text = captions): the first words show as captions from frame 0; HOOK_SUB is a small chip at y 472.
HOOK = None
HOOK_SUB = "the new-manager bounce"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["It was never *broken*.", "You dropped it on its worst week."]
LESSON_USE = "Before you swap: how many weeks this bad does it have a year?"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
