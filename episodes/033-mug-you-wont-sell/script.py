# The Mug You Won't Sell  (episode 33, turn format: SKILL.md §0; something odd from ordinary life -> a jump to trading -> the logic that joins them -> an ending that is felt)
# Mechanism both halves share: ownership (the endowment effect). Owning a thing raises its value in the owner's head, so the price anyone else
# will pay feels like an insult. At a garage sale it is your old mug; in trading it is an open trade you would never open today.
# The reason: Kahneman, Knetsch and Thaler 1990, experiment 6 (median $7.12 for owners, $2.87 for buyers, $3.12 for choosers).
# The number that teaches: Knetsch 1989 (one class handed mugs, another chocolate bars: 89% and 90% kept what they were handed; a free choice split 56/44).
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 ../../hooklab.py pick` printed FORMAT, OPEN and CTA_ARM for episode 33.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N"); the last card carries the closing line
OPEN = {"words": "scene", "text": "captions", "picture": "action", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("At your garage sale, every offer feels like an insult.", ["garage", "every", "insult."]),                  # 1  hook: a cold open in the moment (words = scene), said to you
 ("That's also why you're still holding your worst trade.", ["holding", "worst", "trade."]),                   # 2  the turn: a jump to trading that makes no sense yet
 ("Here's why.", ["why."]),                                                                                   # 3
 ("In one study, some students were handed a mug.", ["students", "mug."]),                                    # 4  the reason behind the odd thing (KKT 1990)
 ("Owners asked about seven dollars to sell it.", ["Owners", "seven"]),                                       # 5  its number
 ("To everyone else, the same mug was worth about three.", ["everyone", "same", "three."]),                   # 6
 ("A trade works the same way.", ["trade", "same"]),                                                          # 7  the same mechanism in trading
 ("So once it's yours, the market's price feels like an insult.", ["yours,", "market's", "insult."]),        # 8
 ("But holding feels like believing in it. It isn't.", ["believing", "isn't."]),                             # 9  rehook: the thing that feels like proof and is not
 ("One class was handed mugs, another chocolate bars.", ["mugs,", "chocolate"]),                              # 10 the number that teaches (Knetsch 1989)
 ("Nine in ten kept whatever they got.", ["Nine", "whatever"]),                                               # 11
 ("You'd never pay seven dollars for that mug, or open that trade today.", ["seven", "open", "today."]),     # 12 the ending: the same price on both sides
 ("You just won't let either go.", ["either", "go."]),                                                       # 13
 ("Maybe it was never worth more. Maybe it was just yours.", ["never", "yours."]),                           # 14 the line that is felt
]
PARAS = [[0], [1], [2, 3], [4, 5], [6, 7], [8], [9, 10], [11, 12], [13]]     # sentence indices spoken in one breath
PAUSE = [0.22, 0.28, 0.22, 0.24, 0.26, 0.28, 0.30, 0.45, 0.0]               # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                                  # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5, 6, 7], "rehook": [8], "body2": [9, 10], "lesson": [11, 12, 13]}

# OPEN text = captions: no headline box; HOOK_SUB is the small chip at the start (subject).
HOOK = []
HOOK_SUB = "your garage sale · saturday"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["It was never worth more.", "It was just *yours*."]
LESSON_USE = "Before you hold: would you open it today?"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
