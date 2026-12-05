# The Five-Cent Bag  (episode 46, turn format, evergreen: SKILL.md §0)
# Mechanism both halves share: a loss you must take weighs more than a gain of the same size (loss aversion around where you started).
# At the till, five cents paid for a bag is a loss and five cents earned for your own bag is a gain: in Montgomery County (Maryland),
# a 5-cent tax on disposable bags (1 Jan 2012) cut the share of shoppers taking one from 82% to 40%, while a 5-cent bonus for a reusable
# bag "had almost no impact" (82% against 84% at stores without it); "consistent with a model of loss aversion" (Homonoff, AEJ: Economic
# Policy 10(4), 2018; also Wessel, Brookings, 8 Jan 2014). With a trade, selling below what you paid is the moment the loss becomes real,
# so you sell winners and keep losers (the disposition effect, Shefrin & Statman, Journal of Finance 1985: "loss aversion and aversion to
# accepting a sure loss" is one of its four parts): in 10,000 accounts at a discount broker, 1987-1993, a stock that was up was "more than
# 50 percent more likely" to be sold than one that was down, and "for winners that are sold, the average excess return over the following
# year is 3.4 percent more than it is for losers that are not sold" (Odean, Journal of Finance 53(5), 1998).
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 hooklab.py pick` printed FORMAT, OPEN and CTA_ARM for episode 46.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N"); the last card carries the closing line
OPEN = {"words": "question", "text": "banner", "picture": "place", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("Why would you juggle your shopping, just to dodge a five-cent bag?", ["juggle", "five-cent"]),          # 1  hook (words = question), said to you
 ("You trade the same way.", ["trade"]),                                                                      # 2  the turn: a jump to trading that makes no sense yet
 ("Here's why.", ["why."]),                                                                                   # 3
 ("One county charged five cents a bag, and bag use fell by about half.", ["charged", "half."]),             # 4  the reason behind the odd thing (Homonoff 2018: 82% -> 40%)
 ("A five-cent reward for your own bag did almost nothing.", ["reward", "nothing."]),                        # 5  (82% against 84%)
 ("A charge feels like a loss.", ["loss."]),                                                                  # 6  the mechanism (loss aversion)
 ("With a trade, the loss feels real only when you sell.", ["real", "sell."]),                               # 7  the same mechanism in trading
 ("So you sell winners fast, and hold losers.", ["winners", "losers."]),                                     # 8
 ("But holding feels like patience.", ["patience."]),                                                         # 9  rehook: the thing that feels like proof and is not
 ("It isn't.", ["isn't."]),                                                                                   # 10
 ("In one study, the winners people sold beat the losers they kept, by 3.4% the next year.", ["sold", "kept,", "3.4%"]),   # 11 the number that teaches (Odean 1998)
 ("You'll juggle groceries to dodge five cents.", ["juggle", "five"]),                                       # 12 the ending: back at the till, the same on both sides
 ("But you'll hold a loser all year to dodge one red number.", ["year", "red"]),                             # 13
 ("Maybe it was never patience. Maybe you just wouldn't pay for the bag.", ["patience.", "bag."]),           # 14 the line that is felt
]
PARAS = [[0], [1, 2], [3, 4], [5], [6, 7], [8, 9], [10], [11, 12], [13]]   # sentence indices spoken in one breath
PAUSE = [0.24, 0.26, 0.24, 0.22, 0.26, 0.24, 0.3, 0.45, 0.0]               # silence after each paragraph (s); longer before the last line
TAIL = 2.6                                                                 # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5, 6, 7], "rehook": [8], "body2": [9, 10], "lesson": [11, 12, 13]}

# The headline that stays on screen (OPEN text = banner): 2 lines, 10 words at most, *one* amber word. HOOK_SUB is the small tag on its top edge.
HOOK = ["Why you'd juggle it all", "to dodge a *5-cent* bag"]
HOOK_SUB = "the bag-charge problem"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["It was never *patience*.", "You just wouldn't pay for the bag."]
LESSON_USE = "Before you hold: is it a reason, or the price you paid?"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
