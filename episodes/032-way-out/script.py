# The Way Out  (episode 32, turn format, news-fed: SKILL.md §0, "A second channel for material")
# Mechanism both halves share: crowding at the exit. A way out is sized for people arriving a few at a time, so it looks fine until many
# want out in the same minute: then the cost of leaving explodes. At a car-park gate the cost is time; in a market it is the price.
# The news half: XMR1 fell from about $500 to about $1 in roughly half an hour on 20 Nov 2026 while one account sold about 364,000 tokens
# to 388 buyers for $13.5 million (CoinDesk; Decrypt, citing Bitquery). At the price on screen those tokens were worth about $180 million (odds.py).
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 ../../hooklab.py pick` printed FORMAT, OPEN and CTA_ARM for episode 32.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N"); the last card carries the closing line
OPEN = {"words": "scene", "text": "captions", "picture": "action", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("The concert ends, you reach your car first, and nobody moves.", ["first,", "nobody", "moves."]),                    # 1  hook: a cold open in the moment (words = scene), said to you
 ("That's how a crypto token lost ninety-nine percent in half an hour.", ["crypto", "ninety-nine", "half"]),                  # 2  the turn: a jump to money that makes no sense yet
 ("Here's why.", ["why."]),                                                                                            # 3
 ("Cars came in over an hour. Everyone leaves at once.", ["hour.", "once."]),                     # 4  the reason behind the odd thing (FHWA)
 ("Six hundred cars, ten a minute: the last waits an hour.", ["ten", "last", "hour."]),                             # 5  its number (odds.py)
 ("Prices fill up the same way, one buyer at a time.", ["Prices", "one", "buyer"]),                                    # 6  the same mechanism in trading
 ("In November, one account started selling a token called [XMR1](/ˌɛksˌɛmˈɑɹ wˈʌn/).", ["selling", "XMR1."]),       # 7  the dated case (CoinDesk, Decrypt)
 ("Then it fell from about five hundred dollars to one.", ["five", "hundred", "one."]),                                      # 8
 ("But the price on screen feels like proof. It isn't.", ["price", "proof.", "isn't."]),                                # 9  rehook: the thing that feels like proof and is not
 ("The screen showed a hundred and eighty million. Buyers paid thirteen and a half.", ["eighty", "million.", "thirteen"]),   # 10 the number that teaches
 ("Same gate both ways. Only the crowd changed.", ["gate", "crowd"]),                                                  # 11 the ending: back to the car park
 ("Maybe the price you see was never the way out. Maybe it was the way in.", ["never", "out.", "in."]),                        # 12 the line that is felt
]
PARAS = [[0], [1], [2, 3], [4], [5, 6], [7], [8, 9], [10], [11]]     # sentence indices spoken in one breath
PAUSE = [0.22, 0.28, 0.24, 0.26, 0.22, 0.28, 0.28, 0.45, 0.0]        # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                          # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5, 6, 7], "rehook": [8], "body2": [9], "lesson": [10, 11]}

# OPEN text = captions: no headline box; HOOK_SUB is the small chip at the start (subject).
HOOK = []
HOOK_SUB = "the car park after the show"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["The price was never the way out.", "It was the way *in*."]
LESSON_USE = "Before you trust a price: how much could you sell at it?"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
