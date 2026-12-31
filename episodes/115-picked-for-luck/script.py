# Picked for Luck  (episode 115, turn format, theme luck; SKILL.md §0)
# Everyday half: the busiest wedding day in Las Vegas history was 7-7-07 ("still the busiest wedding date in city history": FOX5 Las Vegas,
# 28 May and 2 Jun 2026; "more couples got hitched than on any other single day in US history", The Knot via Casino.org, 15 Feb 2022).
# Couples picked it for luck: "Three sevens is usually a jackpot on a slot machine" (NBC News, Jul 2007; Review-Journal: "seven was their
# lucky number"). In the Netherlands, marriages on special dates (same or sequential numbers, e.g. 9.9.99, 11.11.11; Valentine's Day)
# ended more often: hazard odds of divorce 18-36% higher; by the ninth anniversary 19% of same-number-date marriages had ended against 16%
# (Kabatek & Ribar, Journal of Population Economics 31, 1067-1095, 2018; IZA newsroom; 1.1 million Dutch marriages, 1999-2013). The
# authors: "We do not see these special dates as causal ... a marker" for the couple (less alike, less schooling, more remarriages).
# Trading half: putting your order at a lucky price. On the Taiwan Futures Exchange (index futures, Jan 2003-Sep 2008, about 108 million
# limit orders) individual investors put 9.8% of their limit orders at prices ending in 8 and 6.3% at 4; domestic and foreign institutions
# showed no such lean (10.3/10.0%, 9.7/9.4%). The most superstitious fifth lost 105,341 TWD (roughly 3,200 USD) a year more than the least,
# "mainly because of their bad market timing and stale orders", and "institutional investors, both domestic and foreign, make money from
# the most superstitious traders" (Bhattacharya, Kuo, Lin & Zhao, Management Science 64(8), 3772-3791, 2018; HKUST Business School,
# 21 Sep 2018; AI-CIO: TWD 105,341 a year).
# Mechanism both share: a lucky number changes nothing about the odds; letting luck pick it is a sign of deciding by feel, and that shows
# up later (special-date marriages ended more often; lucky-price traders left orders unwatched, timed badly and lost to firms that ignored
# the number).
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 hooklab.py pick` printed these for episode 115.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N")
OPEN = {"words": "record", "text": "captions", "picture": "action", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("Vegas had its busiest wedding day ever on seven, seven, oh seven.", ["busiest", "ever"]),                         # 1  hook (words = record): FOX5 2026, The Knot
 ("You do the same thing when you trade.", ["same", "trade."]),                                                 # 2  the turn: a jump to trading that makes no sense yet
 ("Here's why.", ["why."]),                                                                                           # 3
 ("Couples picked it for luck: three sevens, like a jackpot.", ["luck:", "jackpot."]),                                 # 4  the real reason (NBC News, Review-Journal)
 ("But in Dutch records, marriages on special dates ended more often.", ["special", "often."]),                         # 5  Kabatek & Ribar 2018: 19% vs 16% by year nine (on screen)
 ("In Taiwan, more orders end in a lucky eight than an unlucky four.", ["eight", "four."]),            # 6  the same thing in trading: 9.8% vs 6.3% (on screen)
 ("But big firms ignored eights, and made money from those who didn't.", ["ignored", "money"]),                  # 7  rehook: institutions show no lean and profit from the most superstitious
 ("So their orders sat unwatched, and they bought on the wrong days.", ["unwatched,", "wrong"]),                          # 8  stale orders, bad market timing
 ("The most superstitious lost over three thousand dollars a year more.", ["three", "thousand"]),                       # 9  the number that teaches: 105,341 TWD, about 3,200 USD, top vs bottom fifth
 ("You'd smile at a couple picking a date for its sevens. Then you pick a price for its eights.", ["sevens.", "eights."]),  # 10 the same number on both sides: back at the chapel, then your order
 ("Maybe the number never hurt you. Maybe letting luck pick it did.", ["never", "luck"]),                               # 11 the line that is felt
]
PARAS = [[0], [1, 2], [3], [4], [5], [6], [7], [8], [9], [10]]           # sentence indices spoken in one breath
PAUSE = [0.24, 0.24, 0.22, 0.24, 0.26, 0.24, 0.22, 0.26, 0.42, 0.0]      # silence after each paragraph (s); longer before the last line
TAIL = 3.6                                                               # the last card: the check line, then the pointer, each read once
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5], "rehook": [6], "body2": [7, 8], "lesson": [9, 10]}

# Open and close loops (Keith, 11 Dec 2026, SKILL.md §0): for each sentence, what the viewer was wondering that it answers, and the
# new question it leaves (ending with ?). Only the last line opens nothing, and it closes the hook's question.
LOOPS = [
 ("", "why that day of all days?"),                                                      # 1
 ("what has a wedding got to do with me?", "what same thing?"),                           # 2
 ("is it really the same?", "why, then?"),                                               # 3
 ("why that day of all days?", "and did the luck work?"),                                # 4
 ("did the luck work?", "so what is the same thing in a trade?"),                        # 5
 ("what is the same thing in a trade?", "so do the eights help them?"),                  # 6
 ("", "how do the big firms make money from them?"),                                     # 7  rehook
 ("how do they make money from them?", "how much does it cost?"),                        # 8
 ("how much does it cost?", "and would I do that?"),                                     # 9
 ("would I do that?", "so is the number the problem?"),                                  # 10
 ("why that day of all days? (the hook)", ""),                                           # 11
]

# OPEN text = captions: no card; the first words show as captions from frame 0. HOOK_SUB is the small chip under them for the first seconds.
HOOK = None
HOOK_SUB = "las vegas · 7 july 2007"
WORD = None

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["The number never hurt you.", "Letting *luck* pick it did."]
LESSON_USE = "Before you place it: why that price, and will you watch it?"
# The pointer card (Keith, 29 Dec 2026; SKILL.md §0, "The pointer card"), copied exactly as SKILL.md gives it from 30 Dec 2026.
POINTER = ("Run your own numbers", "tap @ahead.learn ↙ then the link")

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
