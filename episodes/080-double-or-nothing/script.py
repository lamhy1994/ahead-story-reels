# Double or Nothing  (episode 80, turn format, SKILL.md §0; theme luck, Keith's topic focus of 15 Dec 2026: something odd from ordinary life -> a jump to trading -> the logic that joins them -> an ending that is felt)
# Mechanism both halves share: all-in betting (ruin). When every round risks everything, one loss ends the game, so the chance of keeping
# anything shrinks every round, even when each bet is fair (double or nothing on a coin: say yes four times and you keep your winnings
# one time in sixteen, though the average never moves) or favourable: given $25 and a coin that landed heads 60% of the time, 28% of 61
# finance students and young professionals went broke (Haghani & Dewey 2016), while a steady tenth of the pot a flip almost never goes broke
# (odds.py; the authors' own simulation: 10-15% a flip reaches the $250 cap about 95% of the time). Kelly 1956: betting everything every time
# maximises the expected capital, yet the gambler "would be broke with probability one if he continued indefinitely".
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 ../../hooklab.py pick` printed these for episode 80.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N")
OPEN = {"words": "quote", "text": "captions", "picture": "place", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("“Double or nothing?” says your friend, who just lost a coin toss.", ["nothing?”", "friend,", "toss."]),          # 1  hook (words = quote): the line everybody has heard
 ("You say yes every time you trade.", ["yes", "trade."]),                                                           # 2  the turn: a jump to trading that makes no sense yet
 ("Here's how.", ["how."]),                                                                                          # 3
 ("Say yes four times, and you keep your winnings one time in sixteen.", ["four", "sixteen."]),                      # 4  the real reason, with one number (odds.py: 1/2^4)
 ("Every flip is fair. But one loss takes it all.", ["fair.", "all."]),                                              # 5  why: one loss ends it (the average never moves)
 ("Now risk your whole account on every trade. Same game.", ["whole", "Same"]),                                     # 6  the same mechanism in trading (said to you, a habit)
 ("But you've got an edge. Doesn't that save you?", ["edge.", "save"]),                                             # 7  rehook: the thing that feels like proof and is not
 ("Researchers gave 61 finance students and young professionals a coin.", ["61", "coin."]),                          # 8  Haghani & Dewey 2016 (named study)
 ("It lands heads six times in ten.", ["heads", "six"]),                                                               # 9  the coin is on their side (60% heads)
 ("More than a quarter went broke.", ["quarter", "broke."]),                                                         # 10 the number that teaches (28%)
 ("Betting a tenth at a time, almost nobody goes broke.", ["tenth", "nobody"]),                                       # 11 the payoff: the size, not the coin (odds.py: 0.0% bust at 10%)
 ("Over lunch, you'd never bet your wallet. On a trade, you bet your whole account.", ["wallet.", "whole", "account."]),   # 12 the ending: the same thing on both sides
 ("Maybe you weren't unlucky. Maybe you just bet it all, every time.", ["unlucky.", "all,"]),                       # 13 the line that is felt
]
PARAS = [[0], [1, 2], [3, 4], [5], [6], [7, 8, 9], [10], [11], [12]]     # sentence indices spoken in one breath
PAUSE = [0.24, 0.26, 0.24, 0.26, 0.22, 0.24, 0.26, 0.45, 0.0]        # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                            # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5], "rehook": [6], "body2": [7, 8, 9, 10], "lesson": [11, 12]}

# Open and close loops (Keith, 11 Dec 2026, SKILL.md §0): for each sentence, what the viewer was wondering that it answers, and the
# new question it leaves (ending with ?). Only the last line opens nothing, and it closes the hook's question.
LOOPS = [
 ("", "should I say yes?"),                                                                        # 1
 ("what has a coin toss got to do with me?", "how do I say yes when I trade?"),                   # 2
 ("do I really?", "how, then?"),                                                                   # 3
 ("what if I keep saying yes?", "one in sixteen? isn't every flip fifty-fifty?"),                  # 4
 ("isn't it fair?", "so where is the double or nothing in my trading?"),                           # 5
 ("where is it in my trading?", "but isn't trading different from a coin toss?"),                  # 6
 ("isn't trading different?", "does an edge save you?"),                                           # 7  rehook
 ("does an edge save you?", "what kind of coin?"),                                                 # 8
 ("what kind of coin?", "so did they all get rich?"),                                              # 9
 ("did they all get rich?", "broke, with the coin on their side? what should they have done?"),    # 10
 ("what should they have done?", "so why do I bet it all?"),                                       # 11
 ("why do I bet it all?", "then what has really been taking my money?"),                           # 12
 ("should I say yes? (the hook: it was never bad luck, it was saying yes to all of it)", ""),     # 13
]

# No banner (OPEN text = captions): the first words show as captions from frame 0; HOOK_SUB is a small chip at y 472.
HOOK = None
HOOK_SUB = "double or nothing"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["You weren't *unlucky*.", "You just bet it all, every time."]
LESSON_USE = "Before each trade: if this one loses, can you take the next?"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
