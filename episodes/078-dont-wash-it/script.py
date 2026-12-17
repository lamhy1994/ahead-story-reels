# Don't Wash It  (episode 78, turn format, SKILL.md §0; theme luck, Keith's topic focus of 15 Dec 2026: something odd from ordinary life -> a jump to trading -> the logic that joins them -> an ending that is felt)
# Mechanism both halves share: chance plus selection after the fact. A shirt worn during a winning run gets the credit, but a team that
# wins half its games wins three in a row one time in eight with or without it, so one new shirt in eight looks lucky (the mind extracts
# causes from coincidences: Matute et al., Frontiers in Psychology 2015; Gomes-Ng, The Conversation 2024). A trading setting picked
# because it won three in a row is the same: test eight settings with no edge and on average one wins its first three trades anyway, and
# its next trades are coin flips again (odds.py; backtest overfitting: Bailey, Borwein, López de Prado & Zhu, Notices of the AMS 2014).
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 ../../hooklab.py pick` printed these for episode 78.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N")
OPEN = {"words": "quote", "text": "board", "picture": "place", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("“Don't wash it, it's lucky,” says every fan after a win.", ["wash", "lucky,”", "win."]),                    # 1  hook (words = quote): the saying
 ("Your trading has a lucky shirt too.", ["trading", "shirt"]),                                                  # 2  the turn: a jump to trading that makes no sense yet
 ("Here's why.", ["why."]),                                                                                       # 3
 ("A team that wins half its games wins three in a row one time in eight.", ["half", "three", "eight."]),         # 4  the real reason: luck alone (odds.py: 0.5^3)
 ("So one new shirt in eight seems lucky, and takes the credit.", ["one", "credit."]),                            # 5  the payoff: a coincidence that took the credit
 ("In trading, your shirt is a setting.", ["setting."]),                                                         # 6  the same mechanism in trading
 ("You try a few, and the one that wins three in a row becomes your rule.", ["three", "rule."]),                  # 7
 ("Three wins in a row feels like proof.", ["proof."]),                                                          # 8  rehook: the thing that feels like proof and is not
 ("But test eight settings with no edge, and on average one does it anyway.", ["eight", "edge,", "anyway."]),     # 9  the number that teaches (odds.py: 8 x 1/8 = 1)
 ("Then its next trades go back to a coin flip.", ["back", "coin", "flip."]),                                    # 10 and the luck does not come with it
 ("One shirt in eight. One setting in eight. Same luck.", ["shirt", "setting", "luck."]),                         # 11 the ending: the same number on both sides
 ("Maybe your best setting is a shirt you never washed.", ["best", "washed."]),                                   # 12 the line that is felt
]
PARAS = [[0], [1, 2], [3], [4], [5, 6], [7, 8], [9], [10], [11]]       # sentence indices spoken in one breath
PAUSE = [0.24, 0.26, 0.24, 0.26, 0.24, 0.24, 0.30, 0.45, 0.0]          # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                             # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5, 6], "rehook": [7], "body2": [8, 9], "lesson": [10, 11]}

# Open and close loops (Keith, 11 Dec 2026, SKILL.md §0): for each sentence, what the viewer was wondering that it answers, and the
# new question it leaves (ending with ?). Only the last line opens nothing, and it closes the hook's question.
LOOPS = [
 ("", "why would a shirt be lucky?"),                                                      # 1
 ("what has a fan's shirt got to do with me?", "what's my lucky shirt?"),                 # 2
 ("my lucky shirt? really?", "why, then?"),                                               # 3
 ("why does a shirt seem to work?", "so what does the shirt do?"),                        # 4
 ("what does the shirt do?", "and what's my shirt in trading?"),                          # 5
 ("what's my shirt in trading?", "a setting? how?"),                                      # 6
 ("how is a setting a shirt?", "isn't three in a row proof it works?"),                   # 7
 ("isn't three in a row proof?", "so is it proof?"),                                      # 8  rehook
 ("is it proof?", "so what happens to it next?"),                                         # 9
 ("what happens next?", "so is it any different from the shirt?"),                        # 10
 ("is it different from the shirt?", "then what is my best setting?"),                    # 11
 ("why would a shirt be lucky? (the hook: it isn't, and neither is the setting)", ""),    # 12
]

# No banner and no hook card (OPEN text = board): the first words show as captions from frame 0 under the scoreboard.
HOOK = None
HOOK_SUB = ""
# The scoreboard (OPEN text = board, SKILL.md §0): a title and two or three cells, here as they stand on the first frame (the cover).
# scene.js changes them over time (BOARD_PH): the shirt, the odds of three in a row, eight shirts, your setting, eight settings, the next trades.
BOARD = {"title": "your lucky shirt", "cells": [["worn", "3"], ["won", "3"], ["washed", "0"]]}

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["Your best setting is a shirt", "you never *washed*."]
LESSON_USE = "Before you trust a setting: how many did you try first?"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
