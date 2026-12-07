# Too Small to Count  (episode 52, turn format, evergreen: SKILL.md §0)
# Mechanism both halves share (relative thinking): we judge an amount by the price it sits next to, not by what it costs us.
# Five dollars looks big next to a $15 speaker and tiny next to a TV; a trading fee looks tiny next to the size of the trade
# and big next to what you hoped to make. Tversky & Kahneman, Science 1981 (problem 10) and Kahneman & Tversky, American
# Psychologist 1984 (problem 7): "68% of the respondents (N = 88) were willing to drive to the other branch to save $5 on a
# $15 calculator", "but only 29% of 93 respondents were willing to make the same trip to save $5 on a $125 calculator";
# Priolo et al., Journal of Consumer Research 2026 (5,589 people, 21 countries, a Bluetooth speaker in place of the
# calculator): the effect held in 17 of 21 countries, smaller than in the original. The fee half is our own example (odds.py):
# a $1,000 trade, 0.1% of the order value in and again out, aiming for $5: fees $2.005, 40.1% of the $5.
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 hooklab.py pick` printed FORMAT, OPEN and CTA_ARM for episode 52.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N"); the last card carries the closing line
OPEN = {"words": "you", "text": "banner", "picture": "place", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("You'd cross town to save five dollars on a speaker, not a TV.", ["cross", "five", "TV."]),                 # 1  hook (words = you): the odd thing, said to you
 ("You do the same thing when you trade.", ["same", "trade."]),                                                # 2  the turn: a jump to trading that makes no sense yet
 ("Here's why.", ["why."]),                                                                                    # 3
 ("Five dollars looks big next to fifteen, tiny next to a TV.", ["big", "tiny"]),                              # 4  the reason behind the odd thing (relative thinking)
 ("In a classic study, over twice as many would make the trip for the cheap one.", ["twice", "cheap"]),       # 5  its number: 68% against 29% (Tversky & Kahneman 1981)
 ("Say your trading fee is a tenth of a percent.", ["fee", "tenth"]),                                          # 6  the same mechanism in trading (example fee)
 ("Trade a thousand dollars, and it's one dollar.", ["thousand", "one"]),                                      # 7
 ("Next to a thousand, it feels too small to count.", ["small", "count."]),                                    # 8  rehook: the thing that feels like proof and is not
 ("But you pay it twice, just to make five.", ["twice,", "five."]),                                             # 9
 ("So two of every five dollars you make go to fees.", ["two", "fees."]),                                      # 10 the number that teaches (odds.py: $2.005 of $5)
 ("You'd cross town for five dollars, and hand two of every five to fees.", ["cross", "two"]),                 # 11 the ending: the same five on both sides, back in town
 ("Maybe you weren't trading badly. Maybe you never counted the fee.", ["badly.", "counted"]),                 # 12 the line that is felt
]
PARAS = [[0], [1, 2], [3, 4], [5, 6], [7], [8, 9], [10], [11]]       # sentence indices spoken in one breath
PAUSE = [0.24, 0.26, 0.26, 0.24, 0.28, 0.30, 0.45, 0.0]             # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                          # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5, 6], "rehook": [7], "body2": [8, 9], "lesson": [10, 11]}

# The headline that stays on screen (OPEN text = banner): 2 lines, 10 words at most, *one* amber word. HOOK_SUB is the small tag on its top edge.
HOOK = ["Cross town to save $5?", "Not on a *TV*."]
HOOK_SUB = "relative thinking"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["You weren't trading *badly*.", "You never counted the fee."]
LESSON_USE = "Before you trade: put the fee next to what you hope to make."

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
