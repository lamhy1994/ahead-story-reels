# Won the Toss  (episode 75, turn format, SKILL.md §0; theme luck, Keith's topic focus of 15 Dec 2026: something odd from ordinary life -> a jump to trading -> the logic that joins them -> an ending that is felt)
# Mechanism both halves share: chance. A small real edge hides inside luck for a long time. A flipped coin wobbles and lands on the side that
# started face up 50.8% of the time, a lean so small that it took 350,757 caught flips to measure (Bartoš et al., JASA 2025). A trade is a
# flip too, and over twenty trades luck is far louder than any edge: a coin with no edge at all wins twelve or more of twenty one time in four
# (odds.py), so a good week can't tell skill from a won toss.
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 ../../hooklab.py pick` printed these for episode 75.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N")
OPEN = {"words": "versus", "text": "board", "picture": "action", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("Heads or tails: one side really does land more often.", ["Heads", "tails:", "more"]),                       # 1  hook (words = versus): two sides, pick one
 ("It's why your best trading week proves nothing.", ["trading", "nothing."]),                                  # 2  the turn: a jump to trading that makes no sense yet
 ("Here's why.", ["why."]),                                                                                     # 3
 ("Not heads or tails: the side facing up when you flip.", ["facing", "up"]),                                   # 4  the answer, stranger than the question
 ("The coin wobbles, so that side stays up longer.", ["wobbles,", "longer."]),                                  # 5  the real reason (precession: Diaconis, Holmes & Montgomery 2007)
 ("It took over 350,000 flips to measure it.", ["350,000", "flips"]),                                           # 6  the number (Bartoš et al.: 350,757 flips, 50.8% on the board)
 ("A lean that small hides inside luck.", ["small", "luck."]),                                                   # 7  the mechanism both halves share
 ("Every trade is a flip too: win or lose.", ["trade", "flip"]),                                                # 8  the same mechanism in trading
 ("So twelve wins out of twenty feels like skill.", ["twelve", "skill."]),                                      # 9  rehook: the thing that feels like proof and is not
 ("But a coin with no edge does that one time in four.", ["no", "four."]),                                      # 10 the number that teaches (odds.py: 25.2%)
 ("You wouldn't judge a coin on twenty flips. But you judge yourself on twenty trades.", ["coin", "yourself", "trades."]),   # 11 the ending: the same number on both sides
 ("Maybe you didn't beat the market. Maybe you just won the toss.", ["market.", "toss."]),                       # 12 the line that is felt
]
PARAS = [[0], [1, 2], [3, 4], [5, 6], [7], [8, 9], [10], [11]]        # sentence indices spoken in one breath
PAUSE = [0.24, 0.26, 0.24, 0.26, 0.24, 0.30, 0.45, 0.0]               # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                            # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5, 6, 7], "rehook": [8], "body2": [9], "lesson": [10, 11]}

# Open and close loops (Keith, 11 Dec 2026, SKILL.md §0): for each sentence, what the viewer was wondering that it answers, and the
# new question it leaves (ending with ?). Only the last line opens nothing, and it closes the hook's question.
LOOPS = [
 ("", "which side lands more often?"),                                                     # 1
 ("what has a coin got to do with me?", "my best week proves nothing? how?"),               # 2
 ("how can a coin say that?", "why, then?"),                                               # 3
 ("which side lands more often?", "why would the side facing up win?"),                    # 4
 ("why would that side win?", "is that real? how do they know?"),                          # 5
 ("how do they know?", "why did it take so many flips?"),                                  # 6
 ("why so many?", "and what has that got to do with my trades?"),                          # 7
 ("what about my trades?", "so what does a good run tell me?"),                            # 8
 ("what does a good run tell me?", "isn't twelve out of twenty skill?"),                   # 9  rehook
 ("isn't twelve out of twenty skill?", "then how would I ever know?"),                     # 10
 ("how would I ever know?", "so what was my good week?"),                                  # 11
 ("which side lands more often? (the hook: the one facing up, by a lean so small that twenty tosses can't show it; your good week was a toss you won)", ""),   # 12
]

# No banner and no hook card (OPEN text = board): the first words show as captions from frame 0 under the scoreboard.
HOOK = None
HOOK_SUB = ""
# The scoreboard (OPEN text = board, SKILL.md §0): a title and two or three cells, here as they stand on the first frame (the cover).
# scene.js changes them over time (BOARD_PH): heads and tails, the side facing up, the 350,757 flips, your twenty trades, a hundred
# fair coins, and twenty on both sides.
BOARD = {"title": "coin toss · heads or tails?", "cells": [["heads", "50%"], ["tails", "50%"]]}

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["You didn't beat the *market*.", "You just won the toss."]
LESSON_USE = "Before you trust a winning run: how many trades is it?"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
