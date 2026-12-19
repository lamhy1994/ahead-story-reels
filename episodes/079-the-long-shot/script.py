# The Long Shot  (episode 79, turn format, SKILL.md §0; theme luck, Keith's topic focus of 15 Dec 2026: something odd from ordinary life -> a jump to trading -> the logic that joins them -> an ending that is felt)
# Mechanism both halves share: the price of a long shot is set by a crowd that overrates tiny chances, so long shots pay back less per dollar.
# At the track the odds are the crowd's own bets (pari-mutuel): in all 6.4 million US starts of 1992-2001 a dollar on the favourite came back
# 94.5 cents and a dollar on horses at 100-1 or longer about 39 (Snowberg & Wolfers, JPE 2010: misperceptions of tiny probabilities). In
# American shares the decile with the biggest one-day jump in a month (about 24% on average) then earned about 1% a month less than the
# calmest decile, 1962-2005 (Bali, Cakici & Whitelaw, JFE 2011: investors overpay for a small chance of a large gain).
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 ../../hooklab.py pick 79` printed these for episode 79 (claimed on 17 Dec, made on 19 Dec).
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N")
OPEN = {"words": "versus", "text": "board", "picture": "action", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("The favourite, or the hundred-to-one long shot: which is the better bet?", ["favourite,", "hundred-to-one", "bet?"]),       # 1  hook (words = versus): two sides, pick one
 ("You place that same bet when you trade.", ["same", "trade."]),                                                                # 2  the turn: a jump to trading that makes no sense yet
 ("Here's why.", ["why."]),                                                                                                       # 3
 ("The odds come from the crowd's own bets, and crowds overestimate tiny chances.", ["crowd's", "overestimate", "tiny"]),       # 4  the real reason: pari-mutuel odds, misperceived small chances
 ("Over ten years of American races, a dollar on favourites came back ninety-five cents.", ["dollar", "ninety-five"]),           # 5  the number (Snowberg & Wolfers: -5.5%)
 ("Only thirty-nine on hundred-to-one shots.", ["thirty-nine", "hundred-to-one"]),                                               # 6  ... and the long shot (-61%)
 ("But on a chart, the long shot looks like a breakout.", ["chart,", "breakout."]),                                              # 7  rehook: the thing that feels like strength and is the same bet
 ("It's whatever just jumped a quarter in one day.", ["jumped", "quarter"]),                                                     # 8  the same mechanism in trading
 ("In American shares, those jumpers then trailed the calmest by about one percent a month.", ["trailed", "calmest", "percent"]),  # 9  the number that teaches (Bali, Cakici & Whitelaw)
 ("At the track, the crowd overpays for long shots. On a chart, the crowd is you.", ["overpays", "you."]),                       # 10 the ending: back at the track, then the viewer
 ("Maybe you're not buying the breakout. Maybe you're buying the hundred to one.", ["breakout.", "hundred"]),                    # 11 the line that is felt
]
PARAS = [[0], [1, 2], [3], [4, 5], [6], [7], [8], [9], [10]]          # sentence indices spoken in one breath
PAUSE = [0.26, 0.24, 0.24, 0.30, 0.22, 0.22, 0.28, 0.45, 0.0]          # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                             # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5], "rehook": [6], "body2": [7, 8], "lesson": [9, 10]}

# Open and close loops (Keith, 11 Dec 2026, SKILL.md §0): for each sentence, what the viewer was wondering that it answers, and the
# new question it leaves (ending with ?). Only the last line opens nothing, and it closes the hook's question.
LOOPS = [
 ("", "which one is the better bet?"),                                                        # 1
 ("what's a horse race got to do with me?", "which bet do I place when I trade?"),           # 2
 ("the same bet? how?", "why, then?"),                                                        # 3
 ("why is it the same bet?", "so what does that do to a long shot?"),                         # 4
 ("what does it do to the payout?", "and the long shot?"),                                    # 5
 ("and the long shot?", "so where's my long shot when I trade?"),                             # 6
 ("where's my long shot?", "a breakout? how is that a long shot?"),                           # 7  rehook
 ("what does my long shot look like?", "and what happens after the jump?"),                   # 8
 ("what happens after the jump?", "so who's overpaying?"),                                    # 9
 ("who's overpaying?", "then what am I really buying?"),                                      # 10
 ("which is the better bet? (the hook: not the long shot; you were buying the hundred to one)", ""),   # 11
]

# No banner and no hook card (OPEN text = board): the first words show as captions from frame 0 under the scoreboard.
HOOK = None
HOOK_SUB = ""
# The scoreboard (OPEN text = board, SKILL.md §0): a title and two or three cells, here as they stand on the first frame (the cover).
# scene.js changes them over time (BOARD_PH): the race, what a winning ticket pays, what a dollar came back as, the jump, the month after, who overpays.
BOARD = {"title": "race 7 · to win", "cells": [["favourite", "2-1"], ["long shot", "100-1"], ["to go", "60 m"]]}

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["You're buying", "the *hundred to one*."]
LESSON_USE = "Ask: would I still want it without the jump?"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
