# The Treble Twenty  (episode 93, turn format, SKILL.md §0; theme luck, Keith's topic focus of 15 Dec 2026: something odd from ordinary life -> a jump to trading -> the logic that joins them -> an ending that is felt)
# Mechanism both halves share: aiming under your own miss, next to a cliff. A throw (or a guess of the top) lands at random around where
# you aim; when the best target sits right beside a much worse one, aiming straight at it pays only if you rarely miss. On a dartboard
# the treble 20 (60, the biggest score) sits between the 1 and the 5, so a near miss is punished (Kendall, The Conversation, 8 Jan 2016;
# Tibshirani, Price & Taylor, 'A statistician plays darts', JRSS A 174(1), 2011: most players aim there whatever their skill; the
# treble 20 is the best aim only while a player's spread is under about 16 mm; a player good to only about 60 mm averages about 10.2 a
# dart aiming there, less than the 12.82 of a dart landing at random on the board; odds.py: 10.25 at 60 mm, 12.82 at random).
# On a chart the top sits right beside the drop: aim your sell at your best guess of the top (as likely too high as too low) and half
# the time the price turns before it (odds.py).
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 ../../hooklab.py pick` printed these for episode 93.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N")
OPEN = {"words": "record", "text": "word", "picture": "place", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("The biggest score on a dartboard sits right between a one and a five.", ["biggest", "one", "five."]),   # 1  hook (words = record): the biggest score
 ("You aim at it every time you trade.", ["aim", "trade."]),                                           # 2  the turn: a jump to trading that makes no sense yet
 ("Here's why.", ["why."]),                                                                                # 3
 ("Miss the treble 20 by a finger's width, and you hit the one.", ["finger's", "one."]),               # 4  the real reason: high numbers sit between low ones
 ("A chart's top is the same: the drop sits right beside it.", ["top", "drop"]),                          # 5  the same mechanism in trading
 ("Aim at your best guess of the top, and half the time it turns first.", ["guess", "half"]),             # 6  (odds.py: a best guess is a coin flip)
 ("But the pros aim at the treble 20.", ["pros", "20."]),                                           # 7  rehook: the thing that feels like proof
 ("It only pays if your darts stray less than a finger's width.", ["only", "finger's"]),                    # 8  (Tibshirani et al.: under about 16 mm)
 ("So for a beginner, it averages about 10 a dart.", ["beginner,", "10"]),                           # 9  the number that teaches (10.2)
 ("Throw at random, and you'd average almost 13.", ["random,", "13."]),                         # 10 (12.82)
 ("You'd laugh at a beginner throwing for 60. Then you aim for the top.", ["laugh", "60.", "top."]),   # 11 the ending: the same thing on both sides
 ("Maybe it isn't your aim. Maybe it's the target.", ["aim.", "target."]),                                 # 12 the line that is felt
]
PARAS = [[0], [1, 2], [3], [4], [5], [6, 7], [8, 9], [10], [11]]               # sentence indices spoken in one breath
PAUSE = [0.24, 0.26, 0.22, 0.22, 0.26, 0.24, 0.26, 0.45, 0.0]                  # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                                     # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5], "rehook": [6], "body2": [7, 8, 9], "lesson": [10, 11]}

# Open and close loops (Keith, 11 Dec 2026, SKILL.md §0): for each sentence, what the viewer was wondering that it answers, and the
# new question it leaves (ending with ?). Only the last line opens nothing, and it closes the hook's question.
LOOPS = [
 ("", "why would anyone put the biggest score next to the smallest?"),                                   # 1
 ("what has a dartboard got to do with me?", "how do I aim at a dartboard when I trade?"),               # 2
 ("do I really?", "why, then?"),                                                                        # 3
 ("why put the twenty between a one and a five?", "and what is my treble twenty?"),                      # 4
 ("what is my treble twenty?", "so what happens when I aim at the top?"),                                # 5
 ("what happens when I aim at the top?", "so where am I supposed to aim?"),                              # 6
 ("", "isn't aiming at the biggest score what the best players do?"),                                    # 7  rehook
 ("don't the best players aim there?", "and what if my darts stray more than that?"),                     # 8
 ("what if mine stray more?", "is ten good or bad?"),                                                    # 9
 ("is ten good or bad?", "then why do I keep aiming at the top?"),                                       # 10
 ("why do I keep aiming at the top?", "so what is wrong with me?"),                                      # 11
 ("why put the biggest score next to the smallest? (the hook: to punish a shaky aim; the target was the trap, not you)", ""),   # 12
]

# OPEN text = word (21 Dec 2026): one giant word in capitals on the first frame, gone when the first sentence ends.
HOOK = None
HOOK_SUB = None
WORD = "UNLUCKY?"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["It isn't your aim.", "It's the *target*."]
LESSON_USE = "Before you set a target, check how far your last guesses missed."

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
