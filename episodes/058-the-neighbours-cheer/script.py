# The Neighbour's Cheer  (episode 58, turn format, SKILL.md §0: something odd from ordinary life -> a jump to trading -> the logic that joins them -> an ending that is felt)
# Mechanism both halves share: delay. The same event reaches people at different times, and whoever sees it first reacts first.
# A stream is the match chopped up, sent across the internet and rebuilt, so it runs about 20 s behind live TV and the neighbour cheers first;
# market news reaches the fastest traders first, their buying is the jump you see on your feed, and good news on live TV was in a stock's
# price within one minute (Busse & Green 2002). The jump on your feed is the neighbour's cheer.
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 ../../hooklab.py pick` printed these for episode 58 (words = clock: the level added on 9 Dec 2026).
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N")
OPEN = {"words": "clock", "text": "captions", "picture": "action", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("Seconds before the goal on your screen, your neighbour is already cheering.", ["Seconds", "neighbour", "cheering."]),        # 1  hook: the odd thing everybody knows (words = clock)
 ("You're that late every time you trade the news.", ["late", "trade", "news."]),                                              # 2  the turn: a jump to trading that makes no sense yet
 ("Here's why.", ["why."]),                                                                                                     # 3
 ("Your stream is the match chopped up and sent across the internet.", ["chopped", "internet."]),                              # 4  the real reason behind the odd thing
 ("So it runs about twenty seconds behind live TV.", ["twenty", "behind"]),                                                     # 5  ... with one number (BBC via the Telegraph; What Hi-Fi)
 ("Now, market news travels the same way.", ["market", "same"]),                                                                # 6  the same mechanism in trading
 ("The first to see it buy first, and their buying moves the price.", ["first", "buying", "price."]),                          # 7
 ("But a coin jumping on your feed feels like the start.", ["jumping", "start."]),                                              # 8  rehook: the thing that feels like proof
 ("It isn't. That jump is the neighbour's cheer.", ["isn't.", "jump", "cheer."]),                                               # 9
 ("Good news on live TV was in a stock's price within a minute.", ["live", "minute."]),                                          # 10 the number that teaches (Busse & Green 2002)
 ("Twenty seconds late at home, you know it. Twenty minutes late on your phone, you don't.", ["seconds", "minutes", "don't."]), # 11 the ending: the same number on both sides
 ("Maybe you're not unlucky. Maybe you've been watching the replay.", ["unlucky.", "replay."]),                                 # 12 the line that is felt
]
PARAS = [[0], [1, 2], [3, 4], [5, 6], [7], [8], [9], [10], [11]]     # sentence indices spoken in one breath
PAUSE = [0.22, 0.28, 0.24, 0.26, 0.24, 0.22, 0.30, 0.45, 0.0]         # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                            # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5, 6], "rehook": [7], "body2": [8, 9], "lesson": [10, 11]}

# OPEN text = captions: no headline box; HOOK_SUB is the small chip at the start (where we are).
HOOK = []
HOOK_SUB = "match day · watching on a stream"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["You're not unlucky.", "You're watching the *replay*."]
LESSON_USE = "Before you trade a headline: how old is it?"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
