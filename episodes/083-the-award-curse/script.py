# The Award Curse  (episode 83, turn format, SKILL.md §0; theme luck, Keith's topic focus of 15 Dec 2026: something odd from ordinary life -> a jump to trading -> the logic that joins them -> an ending that is felt)
# Mechanism both halves share: regression to the mean. The award (and your own pride) picks the best month out of many, and the best of many
# is partly luck, so the next month falls back to normal whatever anyone does. EFL Championship, League One and League Two, 2009-10 to 2018-19,
# 270 Manager of the Month awards: 2.6 points a game in the award month, 1.6 the next month, 1.6 over the rest of the season (Kevin Pullein,
# Racing Post, 12 Sep 2019: "given for an exception, after which results return to normal"); the manager of the month "tends not to do so well
# the following month" and regression towards the mean explains such jinxes (Significance, Feb 2020); "Exceptional performance, good or bad,
# always regresses to the mean" (Kirkham, Nottingham University Business School, 2015). The trading half is an example said to "you": 12 wins in
# 20 trades a month, months independent: the best of 12 months averages 15.5 wins, and the month after it is worse 88.5% of the time (92.3% for
# any smooth, independent monthly result: 12 in 13) (odds.py, exact and simulated). No study and no market data in the trading half.
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 ../../hooklab.py pick` printed these for episode 83.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N")
OPEN = {"words": "wrong", "text": "board", "picture": "place", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("You've seen the Manager of the Month curse, and it's not a curse.", ["curse,", "not"]),                       # 1  hook (words = wrong): what everybody believes, turned over
 ("Your trading account has the same curse.", ["trading", "curse."]),                                                     # 2  the turn: a jump to trading that makes no sense yet
 ("Here's why.", ["why."]),                                                                                       # 3
 ("In the award month, their teams took two point six points a game.", ["award", "six"]),                              # 4  the size of the oddity (Pullein 2019: 270 awards, 2.6)
 ("The month after, one point six, the same as the rest of their season.", ["one", "same"]),                              # 5  the real reason, shown: back to normal (1.6 next month, 1.6 the rest of the season)
 ("The award just picks their luckiest month.", ["luckiest", "month."]),                               # 6  regression to the mean (Significance 2020; Kirkham 2015)
 ("But your best trading month feels like proof you've cracked it.", ["best", "proof"]),                          # 7  rehook: the thing that feels like proof and is not
 ("It isn't. It's your luckiest month, picked the same way.", ["isn't.", "luckiest"]),                      # 8  the same mechanism in trading (odds.py: 12 normal, best of 12 months about 15)
 ("So you go bigger, and you're back to normal.", ["bigger,", "normal."]),                                       # 9  what you do with it
 ("About nine times in ten, the month after your best is worse.", ["nine", "worse."]),                            # 10 the number that teaches (odds.py: 88.5%; 12 in 13 for smooth results)
 ("His team didn't get worse in a month. You didn't get better in one.", ["worse", "better"]),                   # 11 the ending: the same number on both sides (one month)
 ("Maybe you never lost your touch. That month was just your luckiest.", ["touch.", "luckiest."]),               # 12 the line that is felt
]
PARAS = [[0], [1, 2], [3], [4], [5], [6], [7], [8], [9], [10], [11]]    # sentence indices spoken in one breath
PAUSE = [0.24, 0.26, 0.22, 0.24, 0.24, 0.26, 0.24, 0.22, 0.24, 0.42, 0.0]   # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                               # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5], "rehook": [6], "body2": [7, 8, 9], "lesson": [10, 11]}

# Open and close loops (Keith, 11 Dec 2026, SKILL.md §0): for each sentence, what the viewer was wondering that it answers, and the
# new question it leaves (ending with ?). Only the last line opens nothing, and it closes the hook's question.
LOOPS = [
 ("", "not a curse? then why do they lose after the award?"),                                 # 1
 ("what has a football award got to do with me?", "my account has a curse?"),                 # 2
 ("a curse in my account? how?", "why, then?"),                                               # 3
 ("what is the curse, in numbers?", "and the month after?"),                                  # 4
 ("what happens the month after?", "so the award month was the odd one out?"),                # 5
 ("why was the award month so high?", "so what has luck got to do with my trading?"),         # 6
 ("where's the luck in my trading?", "isn't my best month proof I've cracked it?"),           # 7  rehook
 ("isn't it proof?", "so what do I do with my luckiest month?"),                              # 8
 ("what do I do with it?", "how often does the next month fall back?"),                       # 9
 ("how often does it fall back?", "so did I get worse?"),                                     # 10
 ("did I get worse?", "then why does it feel like a curse?"),                                 # 11
 ("not a curse? then what is it? (the hook: the luckiest month, then normal)", ""),           # 12
]

# No banner and no hook card (OPEN text = board): the first words show as captions from frame 0 under the scoreboard.
HOOK = None
HOOK_SUB = ""
# The scoreboard (OPEN text = board, SKILL.md §0): a title and two or three cells, here as they stand on the first frame (the cover).
# scene.js changes them over time (BOARD_PH): the award month, the goal against, the month after, the rest of the season, your months.
BOARD = {"title": "manager of the month", "cells": [["award month", "2.6"], ["next month", "?"]]}

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["You never lost your touch.", "That month was your *luckiest*."]
LESSON_USE = "Ask: was that my normal month, or my luckiest?"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
