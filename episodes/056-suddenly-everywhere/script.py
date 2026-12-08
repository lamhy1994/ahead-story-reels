# Suddenly Everywhere  (episode 56, turn format, SKILL.md §0: something odd from ordinary life -> a jump to trading -> the logic that joins them -> an ending that is felt)
# The mechanism both halves share (mapping test): selection by attention. What you see is chosen by what you already have: buy a yellow car and your attention
# starts letting yellow cars through (they were always there); open a trade and you start letting in, and following, the people who agree (selective exposure).
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 ../../hooklab.py pick` printed these three lines for episode 56.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N"); the last card carries the closing line
OPEN = {"words": "whatif", "text": "banner", "picture": "action", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("If you buy a yellow car, suddenly yellow cars are everywhere.", ["yellow", "everywhere."]),                        # 1  hook (words = whatif): starts "If you", 11 words
 ("The same thing happens when you trade.", ["same", "trade."]),                                                      # 2  the turn: a jump to trading that makes no sense yet
 ("Here's why.", ["why."]),                                                                                           # 3
 ("Those cars were always there.", ["always"]),                                                                       # 4  the reason behind the odd thing (the frequency illusion)
 ("Your brain just lets in what you're looking for.", ["lets", "looking"]),                                         # 5  selective attention
 ("In one test, half the people counting passes never saw a gorilla.", ["half", "gorilla."]),                        # 6  its number: Simons & Chabris 1999 (Smithsonian; APA Monitor 2001)
 ("Open a trade, and you're looking for proof you're right.", ["proof", "right."]),                                  # 7  the same mechanism in trading
 ("So you follow people who agree.", ["follow", "agree."]),                                                           # 8
 ("But a feed full of yes feels like proof.", ["yes", "proof."]),                                                     # 9  rehook: the thing that feels like proof and is not
 ("It isn't. You built it.", ["isn't.", "built"]),                                                                    # 10
 ("In one big study of investors, bulls were five times more likely than bears to follow another bull.", ["five", "bull."]),   # 11 the number that teaches (Cookson, Engelberg & Mullins, RFS 2023)
 ("One yellow car, and the town turned yellow. One trade, and your feed agreed.", ["town", "feed"]),                 # 12 the ending: one on both sides, back in the street
 ("Maybe the world doesn't agree with you. Maybe you just stopped seeing the ones who don't.", ["agree", "don't."]),  # 13 the line that is felt
]
PARAS = [[0], [1, 2], [3, 4], [5], [6, 7], [8, 9], [10], [11], [12]]   # sentence indices spoken in one breath
PAUSE = [0.24, 0.26, 0.22, 0.26, 0.26, 0.28, 0.30, 0.45, 0.0]        # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                           # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5, 6, 7], "rehook": [8], "body2": [9, 10], "lesson": [11, 12]}

# The headline that stays on screen (OPEN text = banner): 2 lines, 10 words at most, *one* amber word. HOOK_SUB is the small tag on its top edge.
HOOK = ["Why the car you buy", "is suddenly *everywhere*"]
HOOK_SUB = "the frequency illusion"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["The world doesn't *agree* with you.", "You stopped seeing who doesn't."]
LESSON_USE = "Before you trust your feed: who in it thinks you're wrong?"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
