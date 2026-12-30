# Chance of Rain  (episode 112, turn format, theme luck; SKILL.md §0)
# Everyday half: the forecast says rain, you carry your umbrella all day, and it stays dry. Forecasters lean towards rain on purpose (the
# "wet bias"): nobody complains about a dry day, everybody complains about a soaked picnic. When The Weather Channel forecast a 20% chance of
# rain for the same day, it rained 5.5% of the time (Bickel & Kim, Monthly Weather Review 2008, 2004-06 data; Silver's ForecastWatch figure,
# as Wikipedia gives it: 5%), so "about one time in twenty".
# Trading half: buying because the analysts say buy. Analysts who are optimistic relative to the consensus are more likely to move to better
# jobs, controlling for accuracy (Hong & Kubik, Journal of Finance 2003), and of 13,599 analyst ratings on S&P 500 stocks 59.6% are Buy,
# 35.7% Hold and 4.7% Sell (FactSet, John Butters, 18 Dec 2026): about one rating in twenty says sell.
# Mechanism both share: a forecaster whose two mistakes are blamed differently leans towards the mistake that is forgiven, so the forecast says
# as much about the forecaster as about the weather, or the stock.
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 hooklab.py pick` printed these for episode 112.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N")
OPEN = {"words": "scene", "text": "captions", "picture": "place", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("You carry your umbrella all day, and not one drop falls.", ["umbrella", "drop"]),                              # 1  hook (words = scene): present tense, one action, no figure
 ("You do the same thing with your money.", ["same", "money."]),                                                  # 2  the turn: a jump to money that makes no sense yet
 ("Here's why.", ["why."]),                                                                                        # 3
 ("Forecasters lean towards rain on purpose.", ["rain", "purpose."]),                                             # 4  the real reason (the wet bias)
 ("Nobody complains about a dry day. Everybody complains about a soaked picnic.", ["dry", "soaked"]),             # 5  Silver: people curse the weatherman for ruining their picnic
 ("When one big channel said twenty percent, it rained about one time in twenty.", ["percent,", "one"]),          # 6  the one number: Bickel & Kim 2008, same-day 20% -> 5.5%
 ("Now, stock analysts lean the same way.", ["analysts", "same"]),                                                # 7  the same mechanism in money
 ("Optimists get the better jobs.", ["Optimists", "jobs."]),                                                      # 8  Hong & Kubik 2003
 ("But an expert's buy feels like proof.", ["expert's", "proof."]),                                               # 9  rehook: the thing that feels like proof
 ("It isn't. They say sell about one time in twenty.", ["isn't.", "sell"]),                                       # 10 the number that teaches: FactSet, 4.7% Sell of 13,599 ratings
 ("Twenty days of umbrella, for one day of rain.", ["Twenty", "one"]),                                            # 11 the same number on both sides: the everyday scene ...
 ("And you buy from people who say sell one time in twenty.", ["buy", "twenty."]),                                # 12 ... and the trade
 ("Maybe you never needed the umbrella. Maybe you needed to know who gets blamed.", ["umbrella.", "blamed."]),     # 13 the line that is felt
]
PARAS = [[0], [1, 2], [3], [4], [5], [6, 7], [8], [9], [10, 11], [12]]   # sentence indices spoken in one breath
PAUSE = [0.24, 0.24, 0.22, 0.24, 0.26, 0.26, 0.22, 0.28, 0.45, 0.0]     # silence after each paragraph (s); longer before the last line
TAIL = 3.6                                                               # the last card: the check line, then the pointer, each read once
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5, 6, 7], "rehook": [8], "body2": [9], "lesson": [10, 11, 12]}

# Open and close loops (Keith, 11 Dec 2026, SKILL.md §0): for each sentence, what the viewer was wondering that it answers, and the
# new question it leaves (ending with ?). Only the last line opens nothing, and it closes the hook's question.
LOOPS = [
 ("", "then why did the forecast say rain?"),                                             # 1
 ("what's an umbrella got to do with me?", "how is my money like an umbrella?"),          # 2
 ("do I really?", "why, then?"),                                                           # 3
 ("why did it say rain?", "why would they lean on purpose?"),                              # 4
 ("why would they lean?", "so how far do they lean?"),                                     # 5
 ("how far do they lean?", "does money have forecasters like that?"),                      # 6
 ("does money have them?", "why would analysts lean?"),                                    # 7
 ("why would they lean?", "so can I trust their buy?"),                                    # 8
 ("", "isn't an expert's buy proof?"),                                                     # 9  rehook
 ("isn't it proof?", "so what does that make my buy?"),                                    # 10
 ("so what does it make my buy?", "and my trades?"),                                       # 11
 ("and my trades?", "so why did I trust them?"),                                           # 12
 ("then why did the forecast say rain? (the hook)", ""),                                   # 13
]

# OPEN text = captions: no card; the first words show as captions from frame 0. HOOK_SUB is the small chip under them for the first seconds.
HOOK = None
HOOK_SUB = "the forecast said rain"
WORD = None

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["You never needed the *umbrella*.", "You needed to know who gets blamed."]
LESSON_USE = "Before you follow a call: how often does it ever say sell?"
# The pointer card (Keith, 29 Dec 2026; SKILL.md §0, "The pointer card"), copied exactly as SKILL.md gives it from 30 Dec 2026.
POINTER = ("Run your own numbers", "tap @ahead.learn ↙ then the link")

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
