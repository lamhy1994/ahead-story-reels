# The Broken Shuffle  (episode 34, turn format, evergreen: SKILL.md §0)
# Mechanism both halves share: chance. Real randomness comes in clumps, and we read a clump as a message. On shuffle, one singer twice
# in a row feels like a broken shuffle; on a chart, five green candles in a row feel like a trend. A fair shuffle of 50 songs by 10 singers
# puts one singer back to back 98 times in 100, and 100 coin flips hold five heads in a row 81 times in 100 (odds.py, exact and simulated).
# Spotify, 28 Feb 2014: users asked "Why isn't your shuffling random?", so it replaced its "perfectly random" shuffle with one that spreads each artist out.
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 ../../hooklab.py pick` printed FORMAT, OPEN and CTA_ARM for episode 34.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N"); the last card carries the closing line
OPEN = {"words": "scene", "text": "captions", "picture": "action", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("You hit shuffle, and the same singer plays twice in a row.", ["shuffle,", "same", "twice"]),          # 1  hook: a cold open in the moment (words = scene), said to you
 ("You make the same mistake when you trade.", ["mistake", "trade."]),                                    # 2  the turn: a jump to trading that makes no sense yet
 ("Here's why.", ["why."]),                                                                               # 3
 ("Shuffle isn't broken. Real random comes in clumps.", ["isn't", "clumps."]),                            # 4  the reason behind the odd thing
 ("Out of a hundred fair shuffles, ninety-eight have a repeat.", ["ninety-eight", "repeat."]),            # 5  its number (odds.py: 50 songs, 10 singers)
 ("People complained, so Spotify made it less random.", ["complained,", "less", "random."]),              # 6  the twist (Spotify Engineering, 2014)
 ("Now let a coin draw a price chart.", ["coin", "chart."]),                                              # 7  the same mechanism in trading
 ("It trends. It breaks out. It looks real.", ["trends.", "breaks", "real."]),                            # 8
 ("But five green candles in a row feel like proof.", ["five", "green", "proof."]),                       # 9  rehook: the thing that feels like proof and is not
 ("It isn't. A hundred coin flips do that eight times in ten.", ["isn't.", "eight", "ten."]),             # 10 the number that teaches (odds.py)
 ("On shuffle, you'd call it broken. On a chart, you call it a trend.", ["broken.", "trend."]),           # 11 the ending: the same clump on both sides
 ("Maybe it was never a pattern. Maybe you just heard the same song twice.", ["never", "pattern.", "twice."]),  # 12 the line that is felt
]
PARAS = [[0], [1, 2], [3], [4], [5], [6, 7], [8], [9], [10], [11]]     # sentence indices spoken in one breath
PAUSE = [0.22, 0.26, 0.22, 0.26, 0.24, 0.26, 0.22, 0.28, 0.45, 0.0]   # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                            # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5, 6, 7], "rehook": [8], "body2": [9], "lesson": [10, 11]}

# OPEN text = captions: no headline box; HOOK_SUB is the small chip at the start (subject).
HOOK = []
HOOK_SUB = "your playlist · on shuffle"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["It was never a *pattern*.", "Just the same song twice."]
LESSON_USE = "Before you trust a pattern: could a coin draw it?"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
