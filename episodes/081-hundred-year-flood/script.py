# The Hundred-Year Flood  (episode 81, turn format, SKILL.md §0; theme luck, Keith's topic focus of 15 Dec 2026: something odd from ordinary life -> a jump to trading -> the logic that joins them -> an ending that is felt)
# Mechanism both halves share: a small chance repeated. Each year (each trade) begins with the same 1-in-100 chance and does not wait its turn,
# so it adds up: 1 - 0.99^n. A "100-year flood" has a one percent chance in any given year, and "each year begins with the same 1-percent chance"
# (USGS FAQ, updated 22 May 2026); over a 30-year mortgage that is a 26% chance of at least one (USGS Water Science School 2018; FEMA EMI IS-0273;
# E&E News 2017: "1 in 4"). In trading, a move that wipes you out once in a hundred trades gets the same arithmetic: 30 trades 26%, 100 trades 63%
# (odds.py, exact and simulated). The trading half is an example said to "you", no study and no market data.
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 ../../hooklab.py pick` printed these for episode 81.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N")
OPEN = {"words": "scene", "text": "board", "picture": "action", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("Sunday morning, and the river's coming up your street again.", ["river's", "again."]),                                  # 1  hook (words = scene): the moment, present tense, no figure
 ("You make the same bet every time you trade.", ["same", "bet", "trade."]),                                                # 2  the turn: a jump to trading that makes no sense yet
 ("Here's why.", ["why."]),                                                                                                  # 3
 ("Last year, they called it a hundred-year flood.", ["hundred-year", "flood."]),                                          # 4  the size of the oddity: a 100-year flood, back after one year
 ("That's not a date. It's a one in a hundred chance, every year.", ["date.", "hundred", "year."]),                        # 5  the real reason (USGS: 1% in any given year, each year starts with the same 1%)
 ("Over a thirty-year mortgage, that's about one in four.", ["thirty-year", "one", "four."]),                               # 6  the number (USGS, FEMA: 26%; odds.py 1 - 0.99^30)
 ("Your trades have a flood too: the move that wipes you out.", ["flood", "wipes"]),                                        # 7  the same mechanism in trading
 ("But every trade that comes back feels like proof you're safe.", ["comes", "proof"]),                                    # 8  rehook: the thing that feels like proof and is not
 ("It isn't. Say it comes once in a hundred trades.", ["isn't.", "once", "hundred"]),                                       # 9  the example (an assumption, said as one)
 ("Thirty trades give it one in four. A hundred, over six in ten.", ["Thirty", "four.", "six"]),                            # 10 the number that teaches (odds.py: 26.0%, 63.4%)
 ("The river needs thirty years for that. You give it thirty trades.", ["years", "thirty", "trades."]),                     # 11 the ending: the same number on both sides
 ("Maybe it was never bad luck. Maybe you just built by the river.", ["luck.", "river."]),                                  # 12 the line that is felt
]
PARAS = [[0], [1, 2], [3], [4], [5], [6], [7], [8], [9], [10], [11]]    # sentence indices spoken in one breath
PAUSE = [0.24, 0.26, 0.22, 0.24, 0.24, 0.24, 0.28, 0.24, 0.24, 0.45, 0.0]   # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                               # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5, 6], "rehook": [7], "body2": [8, 9], "lesson": [10, 11]}

# Open and close loops (Keith, 11 Dec 2026, SKILL.md §0): for each sentence, what the viewer was wondering that it answers, and the
# new question it leaves (ending with ?). Only the last line opens nothing, and it closes the hook's question.
LOOPS = [
 ("", "again? why is the river back?"),                                                       # 1
 ("what has a flood got to do with me?", "what bet do I make?"),                              # 2
 ("the same bet? how?", "why, then?"),                                                        # 3
 ("why is 'again' so strange?", "a hundred-year flood, back after one year? how?"),           # 4
 ("how can it be back so soon?", "so what are the odds it reaches my door?"),                 # 5
 ("what are the odds for my house?", "and where's my flood when I trade?"),                   # 6
 ("where's my flood?", "how often does it come?"),                                            # 7
 ("how often? (not lately)", "isn't that proof I'm safe?"),                                   # 8  rehook
 ("isn't it proof?", "so what are my odds?"),                                                 # 9
 ("what are my odds?", "how does that compare with the river?"),                              # 10
 ("how does it compare?", "so am I just unlucky?"),                                           # 11
 ("why is the river back again? (the hook: it was never bad luck; you built by the river)", ""),   # 12
]

# No banner and no hook card (OPEN text = board): the first words show as captions from frame 0 under the scoreboard.
HOOK = None
HOOK_SUB = ""
# The scoreboard (OPEN text = board, SKILL.md §0): a title and two or three cells, here as they stand on the first frame (the cover).
# scene.js changes them over time (BOARD_PH): the water at your door, the name, the years, the mortgage, your trades, the same odds.
BOARD = {"title": "hundred-year flood", "cells": [["since last", "1 yr"], ["water", "0.3 m"]]}

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["It was never bad luck.", "You built by the *river*."]
LESSON_USE = "Ask: what's my flood, and how often do I risk it?"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
