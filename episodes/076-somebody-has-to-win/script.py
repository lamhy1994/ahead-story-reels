# Somebody Has to Win  (episode 76, turn format, SKILL.md §0; theme luck, Keith's topic focus of 15 Dec 2026: something odd from ordinary life -> a jump to trading -> the logic that joins them -> an ending that is felt)
# Mechanism both halves share: chance across a huge crowd (the law of truly large numbers: "With a large enough sample, any outrageous
# thing is likely to happen", Diaconis & Mosteller, JASA 1989). One Powerball ticket wins the jackpot 1 time in 292,201,338, yet the
# jackpot grows until somebody's ticket comes up. A coin that could go up a hundred times is a ticket too: somebody's always does, and
# you see their screenshot, but since 1926 the best 4% of US stocks made all of the market's net gains while the other 96% together just
# matched one-month Treasury bills (Bessembinder, JFE 2018). A winner somewhere says nothing about your ticket.
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 ../../hooklab.py pick` printed these for episode 76.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N")
OPEN = {"words": "quote", "text": "board", "picture": "action", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("“Somebody has to win,” says everyone in the lottery queue.", ["win,”", "lottery", "queue."]),            # 1  hook (words = quote): the line everybody says
 ("You say it about crypto coins too.", ["crypto", "coins"]),                                                  # 2  the turn: a jump to trading that makes no sense yet
 ("Here's the catch.", ["catch."]),                                                                            # 3
 ("Your ticket's chance is one in 292 million.", ["one", "292"]),                                              # 4  the number (Powerball: 1 in 292,201,338)
 ("But with enough tickets, it comes up for somebody.", ["enough", "somebody."]),                              # 5  the real reason (the law of truly large numbers)
 ("A coin that could go up a hundred times is a ticket too.", ["hundred", "ticket"]),                          # 6  the same mechanism in trading
 ("And you'll see a screenshot of the one that did.", ["screenshot", "did."]),                                 # 7
 ("It feels like proof that yours could too.", ["proof", "yours"]),                                            # 8  rehook: the thing that feels like proof and is not
 ("But since 1926, just 4% of American stocks made all the market's gains.", ["4%", "all"]),                   # 9  the number that teaches (Bessembinder 2018)
 ("The other 96%, together, just matched cash.", ["96%,", "cash."]),                                           # 10
 ("You'd never quit your job because a stranger won the lottery. But you bet big because a stranger's coin did.", ["quit", "lottery.", "big"]),   # 11 the ending: the same stranger on both sides
 ("Maybe you weren't unlucky. Maybe you were just one ticket.", ["unlucky.", "ticket."]),                       # 12 the line that is felt
]
PARAS = [[0], [1, 2], [3, 4], [5, 6], [7], [8, 9], [10], [11]]        # sentence indices spoken in one breath
PAUSE = [0.24, 0.26, 0.26, 0.24, 0.24, 0.30, 0.45, 0.0]               # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                            # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5, 6], "rehook": [7], "body2": [8, 9], "lesson": [10, 11]}

# Open and close loops (Keith, 11 Dec 2026, SKILL.md §0): for each sentence, what the viewer was wondering that it answers, and the
# new question it leaves (ending with ?). Only the last line opens nothing, and it closes the hook's question.
LOOPS = [
 ("", "does somebody really have to win? so why not me?"),                                  # 1
 ("what has a lottery got to do with me?", "what's wrong with saying it about coins?"),     # 2
 ("what's wrong with it?", "what catch?"),                                                  # 3
 ("what's the catch?", "then how does anybody ever win?"),                                  # 4
 ("how does anybody win?", "and what has that got to do with my coin?"),                    # 5
 ("what about my coin?", "so does a coin ever actually win?"),                              # 6
 ("does one ever win?", "doesn't that mean mine could?"),                                   # 7
 ("doesn't that mean mine could?", "isn't that proof?"),                                    # 8  rehook
 ("isn't it proof?", "and what happened to all the rest?"),                                 # 9
 ("what happened to the rest?", "so why do I keep betting on the long shot?"),              # 10
 ("why do I keep betting on it?", "so was I just unlucky?"),                                # 11
 ("does somebody have to win? (the hook: yes, somebody does, and you were one ticket)", ""), # 12
]

# No banner and no hook card (OPEN text = board): the first words show as captions from frame 0 under the scoreboard.
HOOK = None
HOOK_SUB = ""
# The scoreboard (OPEN text = board, SKILL.md §0): a title and two or three cells, here as they stand on the first frame (the cover).
# scene.js changes them over time (BOARD_PH): the draw, your ticket, the tickets sold and somebody's chance, your coin, the screenshot,
# American stocks since 1926, the stranger, and somebody against you.
BOARD = {"title": "lottery night · the jackpot", "cells": [["odds: 1 in", "292M"], ["winners", "0"]]}

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["You weren't *unlucky*.", "You were just one ticket."]
LESSON_USE = "Before you chase a winner: count the tickets that lost."

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
