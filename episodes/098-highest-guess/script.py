# The Highest Guess  (episode 98, turn format, SKILL.md §0; theme luck, Keith's topic focus of 15 Dec 2026: something odd from ordinary life -> a jump to trading -> the logic that joins them -> an ending that is felt)
# Mechanism both halves share: chance plus selection. When many people guess a value with random errors, the one who pays the most is the one
# whose guess ran furthest above the truth, so winning means you probably paid too much; the wider the guesses, the bigger the overpay.
# The auction: jars (and bags) of coins or paper clips, each worth $8.00, auctioned by sealed bid to 419 MBA students in 12 classes: 'the average
# value estimate was $5.13 ($2.87 below the true value)'; 'The mean AWB for the 48 auctions was $10.01'; 'the average auction resulted in a loss
# of $2.01 to the winning bidder'; the curse grows with uncertainty and the number of bidders (Bazerman & Samuelson, Journal of Conflict Resolution
# 27(4), 1983, pp. 618-634). 'the winner of an auction is the outlier. They're the ones who offered to pay the most.' (NPR Planet Money, 2025).
# The market: 'prices will reflect the optimistic view whenever investors with the lowest valuations do not trade'; US stocks 1983-2000 in the
# highest fifth of analysts' forecast dispersion earned 9.48% a year less than the lowest fifth, equal-weighted (Diether, Malloy & Scherbina,
# Journal of Finance 57(5), 2002; the same figure in 'What Drives the Dispersion Anomaly?', AUT 2017).
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 ../../hooklab.py pick` printed these for episode 98.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N")
OPEN = {"words": "wrong", "text": "word", "picture": "action", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("You just won the auction, and it's not your lucky day.", ["won", "auction,", "lucky"]),          # 1  hook (words = wrong): winning feels lucky; it isn't
 ("You do this in trading, every time you buy a coin everyone's arguing about.", ["trading,", "coin", "arguing"]),   # 2  the turn: a jump to trading that makes no sense yet
 ("Here's why.", ["why."]),                                                                           # 3
 ("Economists auctioned off jars worth eight dollars each.", ["jars", "eight"]),                      # 4  the real reason (Bazerman & Samuelson 1983)
 ("The average guess was only five.", ["average", "five."]),                                          # 5  $5.13
 ("But the winning bids averaged ten.", ["winning", "ten."]),                                         # 6  rehook: $10.01: everyone guessed low, the winner still overpaid
 ("An auction doesn't pick the best guess. It picks the highest.", ["best", "highest."]),             # 7  the mechanism (NPR: 'the winner of an auction is the outlier')
 ("With a coin, whoever rates it highest buys it.", ["coin,", "highest", "buys"]),                    # 8  the same mechanism in trading
 ("The rest just stay out.", ["rest", "out."]),                                                       # 9  (Miller 1977; Diether et al. 2002)
 ("And the more people disagree, the worse it gets.", ["disagree,", "worse"]),                       # 10
 ("In American shares, the most disputed did nine and a half percent a year worse.", ["disputed", "nine", "worse."]),   # 11 the number that teaches (9.48%)
 ("The jar goes to the highest guess.", ["jar", "highest"]),                                          # 12 the ending: the same thing on both sides
 ("So does your coin.", ["your", "coin."]),                                                           # 13
 ("Maybe you weren't lucky to get it. Maybe you were the highest guess in the room.", ["lucky", "highest", "room."]),   # 14 the line that is felt
]
PARAS = [[0], [1, 2], [3, 4], [5], [6], [7, 8], [9], [10], [11, 12], [13]]     # sentence indices spoken in one breath
PAUSE = [0.24, 0.26, 0.24, 0.26, 0.26, 0.24, 0.22, 0.26, 0.45, 0.0]           # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                                     # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4], "rehook": [5], "body2": [6, 7, 8, 9, 10], "lesson": [11, 12, 13]}

# Open and close loops (Keith, 11 Dec 2026, SKILL.md §0): for each sentence, what the viewer was wondering that it answers, and the
# new question it leaves (ending with ?). Only the last line opens nothing, and it closes the hook's question.
LOOPS = [
 ("", "why isn't winning the auction lucky?"),                                                        # 1
 ("what has an auction got to do with me?", "how is buying a coin an auction?"),                      # 2
 ("is it really the same thing?", "why, then?"),                                                      # 3
 ("why?", "so what did people think the jars were worth?"),                                           # 4
 ("what did they guess?", "so whoever won got a bargain?"),                                           # 5
 ("did the winner get a bargain?", "how can everyone guess low and the winner still pay too much?"),  # 6  rehook
 ("how did the winner overpay?", "and what has that got to do with a coin?"),                         # 7
 ("what about a coin?", "and the people who rate it lower?"),                                         # 8
 ("what do the others do?", "so what does that do to the price I pay?"),                              # 9
 ("does it matter who stays out?", "how much worse can it get?"),                                     # 10
 ("how much worse?", "so who am I when I buy?"),                                                      # 11
 ("who ends up with the jar?", "and who ends up with the coin?"),                                     # 12
 ("who ends up with the coin?", "so was I lucky to get it?"),                                         # 13
 ("why isn't winning lucky? (the hook: you won because you guessed highest)", ""),                    # 14
]

# OPEN text = word (21 Dec 2026): one giant word in capitals on the first frame, gone when the first sentence ends.
HOOK = None
HOOK_SUB = None
WORD = "LUCKY?"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["You weren't *lucky* to get it.", "You were the highest guess."]
LESSON_USE = "Before you buy what everyone's arguing about, ask: what does the lowest guess know?"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
