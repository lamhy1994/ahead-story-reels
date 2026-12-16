# The Green Zero  (episode 77, turn format, SKILL.md §0; theme luck, Keith's topic focus of 15 Dec 2026: something odd from ordinary life -> a jump to trading -> the logic that joins them -> an ending that is felt)
# Mechanism both halves share: a small edge built into every play, which one spin hides and many spins make certain. A single-zero
# roulette wheel has 37 pockets; red or black, an even bet on each colour cancels out, and the one green zero takes both, so betting
# both colours never wins (house edge 1/37, 2.7%: DataGenetics 2015, HowStuffWorks, Caesars 2026; Monte-Carlo SBM's rules). A trade
# placed without knowing the direction is the same bet: the ups and downs cancel out like red and black, and the fee in and the fee
# out are the zero. With a 1% target, a 1% stop and a 0.1% fee each way, the zero is nine times the casino's (odds.py: the same
# expected loss as a wheel with 9 zeros; a 60% win rate just to break even).
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 ../../hooklab.py pick` printed these for episode 77.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N")
OPEN = {"words": "wrong", "text": "captions", "picture": "place", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("Bet on red and black at the same time, and you still never win.", ["red", "black", "never"]),          # 1  hook (words = wrong): what everybody assumes, turned over
 ("You make that same bet when you trade.", ["same", "trade."]),                                           # 2  the turn: a jump to trading that makes no sense yet
 ("Here's why.", ["why."]),                                                                                 # 3
 ("Only one pocket in 37 is a green zero, and when it hits, both bets lose.", ["green", "both"]),             # 4  the real reason, with its number (37 pockets, one zero)
 ("Now guess up or down, and your wins and losses cancel out, like red and black.", ["guess", "cancel"]),      # 5  the same mechanism in trading
 ("What's left is your zero: the fee in, and the fee out.", ["zero:", "fee"]),                              # 6
 ("But a fee of a tenth of a percent feels like nothing.", ["tenth", "nothing."]),                          # 7  rehook: the thing that feels small and is not
 ("Play for a 1% move, and that's a wheel with nine zeros.", ["1%", "nine"]),                           # 8  the number that teaches (odds.py: 9 zeros, 60% to break even)
 ("You'd never bet on a wheel with nine zeros. But you'd take that trade.", ["never", "trade."]),          # 9  the ending: the same number on both sides
 ("Maybe it was never bad luck. Maybe you just never counted the zeros.", ["luck.", "zeros."]),            # 10 the line that is felt
]
PARAS = [[0], [1, 2], [3], [4, 5], [6, 7], [8], [9]]                 # sentence indices spoken in one breath
PAUSE = [0.24, 0.26, 0.24, 0.26, 0.28, 0.45, 0.0]                    # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                            # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5], "rehook": [6], "body2": [7], "lesson": [8, 9]}

# Open and close loops (Keith, 11 Dec 2026, SKILL.md §0): for each sentence, what the viewer was wondering that it answers, and the
# new question it leaves (ending with ?). Only the last line opens nothing, and it closes the hook's question.
LOOPS = [
 ("", "how can betting on both colours never win?"),                                       # 1
 ("what has roulette got to do with me?", "what bet do I make when I trade?"),             # 2
 ("do I really?", "why, then?"),                                                            # 3
 ("why can't both colours win?", "so what is my zero?"),                                   # 4
 ("how is a trade like red and black?", "then what's left over?"),                         # 5
 ("what's left over?", "is a fee really that big?"),                                       # 6
 ("is a fee that big?", "so how big is my zero, really?"),                                 # 7  rehook
 ("how big is it?", "nine zeros? who would play that?"),                                   # 8
 ("who would play that?", "then why did I never see it?"),                                 # 9
 ("how can betting on both never win? (the hook: the zeros)", ""),                         # 10
]

# No banner (OPEN text = captions): the first words show as captions from frame 0; HOOK_SUB is a small chip at y 472.
HOOK = None
HOOK_SUB = "the green zero"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["It was never bad luck.", "You never counted the *zeros*."]
LESSON_USE = "Before you trade: put both fees next to the move you want."

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
