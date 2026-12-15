# Four Out of Five  (episode 74, turn format, SKILL.md §0; theme luck, Keith's topic focus of 15 Dec 2026: something odd from ordinary life -> a jump to trading -> the logic that joins them -> an ending that is felt)
# Mechanism both halves share: a conjunction. A betting slip (an accumulator) pays only if every team wins, so the chances multiply:
# five teams that each win eight games in ten all win one slip in three, and losing by exactly one team (41%) is likelier than winning
# (33%), which is why "one team always lets you down". A trade is the same kind of bet: it needs the direction, the timing and a stop
# that no wick reaches, and at seven in ten each the whole trade works one time in three, and missing by one leg (44%) is likelier than
# winning (34%). People overrate chained chances (Bar-Hillel's marbles in Tversky & Kahneman, Science 1974; Nilsson et al. 2013).
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 ../../hooklab.py pick` printed these for episode 74 (text = board is the new level of 16 Dec 2026).
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N")
OPEN = {"words": "quote", "text": "board", "picture": "place", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("“One team always lets you down,” says everyone with a five-team betting slip.", ["always", "down,”", "five-team"]),   # 1  hook (words = quote): the saying
 ("You say the same about trades you called right and still lost.", ["trades", "right", "lost."]),                       # 2  the turn: a jump to trading that makes no sense yet
 ("Here's why.", ["why."]),                                                                                               # 3
 ("A slip needs every team, so the chances multiply.", ["every", "multiply."]),                                          # 4  the real reason: a conjunction
 ("At eight wins in ten each, all five win one time in three.", ["eight", "three."]),                                   # 5  the number (odds.py: 0.8^5 = 32.8%)
 ("So losing by exactly one is more likely than winning.", ["exactly", "winning."]),                                     # 6  the payoff: 41% against 33% (the saying explained)
 ("A trade is a slip too: direction, timing, and a stop no wick touches.", ["slip", "direction,", "wick"]),             # 7  the same mechanism in trading
 ("But you got the direction right.", ["direction", "right."]),                                                        # 8  rehook: the thing that feels like proof and is not
 ("At seven in ten each, the whole trade works one time in three.", ["seven", "whole"]),                                 # 9  the number that teaches (odds.py: 0.7^3 = 34.3%)
 ("Again, losing by one is more likely than winning.", ["Again,", "one"]),                                              # 10 the same shape: 44% against 34%
 ("Five teams, one slip in three. Three calls, one trade in three.", ["teams,", "calls,"]),                             # 11 the ending: the same number on both sides
 ("Maybe nothing lets you down. Maybe your bet needs everything.", ["nothing", "everything."]),                                  # 12 the line that is felt
]
PARAS = [[0], [1, 2], [3, 4], [5], [6], [7, 8], [9], [10], [11]]       # sentence indices spoken in one breath
PAUSE = [0.24, 0.26, 0.22, 0.26, 0.24, 0.24, 0.30, 0.45, 0.0]          # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                             # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5, 6], "rehook": [7], "body2": [8, 9], "lesson": [10, 11]}

# Open and close loops (Keith, 11 Dec 2026, SKILL.md §0): for each sentence, what the viewer was wondering that it answers, and the
# new question it leaves (ending with ?). Only the last line opens nothing, and it closes the hook's question.
LOOPS = [
 ("", "does one team really always let you down?"),                                        # 1
 ("what's a betting slip got to do with me?", "right, and still lost? how?"),               # 2
 ("how can you be right and lose?", "why, then?"),                                         # 3
 ("why does one team always let you down?", "multiply to what?"),                          # 4
 ("multiply to what?", "so how do the other slips lose?"),                                 # 5
 ("how do the rest lose?", "and what has that got to do with my trades?"),                 # 6
 ("what about my trades?", "how often does all of that come in?"),                         # 7
 ("so a trade is a slip?", "isn't calling the direction enough?"),                         # 8  rehook
 ("isn't the direction enough?", "and when it doesn't work, how does it fail?"),           # 9
 ("how does it fail?", "so is a trade the same as the slip?"),                             # 10
 ("the same as the slip?", "then who let me down?"),                                       # 11
 ("does one team always let you down? (the hook: nothing does, the bet needs everything)", ""),     # 12
]

# No banner and no hook card (OPEN text = board): the first words show as captions from frame 0 under the scoreboard.
HOOK = None
HOOK_SUB = ""
# The scoreboard (OPEN text = board, SKILL.md §0): a title and two or three cells, here as they stand on the first frame (the cover).
# scene.js changes them over time (boardAt): the slip, a hundred slips, the trade, a hundred trades, one in three on both sides.
BOARD = {"title": "your slip · 5 teams", "cells": [["won", "4"], ["lost", "0"], ["playing", "1"]]}

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["Nothing lets you *down*.", "Your bet needs everything."]
LESSON_USE = "Before you place it: how many things have to go right?"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
