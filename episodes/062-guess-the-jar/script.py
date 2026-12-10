# Guess the Jar  (episode 62, turn format, SKILL.md §0: something odd from ordinary life -> a jump to trading -> the logic that joins them -> an ending that is felt)
# Mechanism both halves share: many independent guesses, put together, cancel each other's errors (too high and too low), so the combined number
# (the average of the guesses at the jar, a price on a chart) is closer than almost every single guess inside it. To win, one guess has to beat all of them.
# At a fair you're sure your guess wins the jelly bean jar. When about 800 people guessed an ox's weight at a fair, their average was right to the pound
# (Galton, Nature 1907; Wallis, Statistical Science 2014: 787 guesses, mean 1,197 lb, the ox 1,197 lb). A price works like that jar: everyone's guesses
# in one number, so every trade bets that your guess beats everyone's. In Taiwan, fewer than 1 in 100 day traders could do that reliably after fees
# (Barber, Lee, Liu & Odean, Journal of Financial Markets 2014, 1992-2006).
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 ../../hooklab.py pick` printed these for episode 62.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N")
OPEN = {"words": "scene", "text": "captions", "picture": "place", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("Fair day, and you're sure you'll win the jelly bean jar.", ["sure", "jar."]),                             # 1  hook (words = scene): you, at the jar, already sure
 ("You make this bet every time you trade.", ["bet", "trade."]),                                              # 2  the turn: a jump to trading that makes no sense yet
 ("Here's why.", ["why."]),                                                                                   # 3
 ("At one fair, nearly 800 people guessed an [ox's](/ˈɒksɪz/) weight.", ["800", "weight."]),                  # 4  the real reason behind the odd thing (Galton 1907: 787 usable guesses)
 ("Most were off. But their average was right to the pound.", ["off.", "average", "pound."]),                 # 5  mean 1,197 lb, the ox 1,197 lb (Wallis 2014; Galton printed 1,198)
 ("The highs and lows cancelled out.", ["highs", "cancelled"]),                                               # 6  why: independent errors cancel
 ("A price is that jar: everyone's guesses, in one number.", ["price", "one"]),                               # 7  the same mechanism in trading
 ("So every trade bets your guess against everyone's.", ["guess", "against"]),                                # 8
 ("Then you win once, and it feels like proof.", ["win", "proof."]),                                          # 9  rehook: the thing that feels like proof and is not
 ("It isn't.", ["isn't."]),                                                                                   # 10
 ("Researchers tracked Taiwan's day traders for 15 years.", ["Taiwan's", "15"]),                    # 11 Barber, Lee, Liu & Odean 2014: 1992-2006
 ("Fewer than one in a hundred beat the market reliably, after fees.", ["one", "hundred", "fees."]),          # 12 the number that teaches: "Less than 1% ... predictably and reliably ... net of fees"
 ("You'd never bet rent on a jar guess. Every trade is one.", ["rent", "Every"]),                             # 13 the ending: the same thing on both sides
 ("Maybe you're not bad at guessing. Maybe the jar is just that good.", ["bad", "good."]),                    # 14 the line that is felt
]
PARAS = [[0], [1, 2], [3], [4, 5], [6, 7], [8, 9], [10, 11], [12], [13]]  # sentence indices spoken in one breath
PAUSE = [0.24, 0.28, 0.20, 0.26, 0.26, 0.24, 0.30, 0.45, 0.0]            # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                                # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5, 6, 7], "rehook": [8], "body2": [9, 10, 11], "lesson": [12, 13]}

# OPEN text = captions: no headline box; the first sentence shows as captions from frame 0 and HOOK_SUB is a small chip (subject).
HOOK = None
HOOK_SUB = "fair day · the jelly bean jar"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["You're not bad at *guessing*.", "The jar is just that good."]
LESSON_USE = "Before your next trade: what do you know that the crowd doesn't?"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
