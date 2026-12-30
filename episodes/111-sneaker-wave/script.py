# The Sneaker Wave  (episode 111, turn format, theme luck; SKILL.md §0)
# Everyday half: you watch the sea for a few minutes and lay your towel just past the highest wave. The National Weather Service warns that
# there can be 10 to 20 minutes of small waves right before a sneaker wave, which can run at least 150 feet (45 m) up into the dry beach;
# people "see the smaller waves and assume they are not going to run up on the beach any higher than what they are currently observing",
# so the NWS tells you to do what lifeguards do: watch the ocean for at least 20 minutes (weather.gov/safety/sneaker-waves, /ripcurrent-waves;
# LiveScience, NWS forecaster Troy Nicolini: "anywhere from five to 20 minutes" of quiet first).
# Trading half: sizing up after twenty trades because the worst losing streak so far was three in a row.
# Mechanism both share: the biggest you have seen depends on how long you have watched. The more random draws, the more extreme the most extreme
# one: the highest wave of twenty minutes beats the highest of five, and the longest losing streak of 200 trades beats the longest of 20.
# Numbers: odds.py (exact, checked by simulation): for an example strategy that wins six trades in ten (independent trades), the worst streak of
# the first 20 trades is three or fewer about 3 times in 4 (74.9%), and five losses in a row turns up within 200 trades 71.4% of the time
# (within 20 trades 10.0%). Runnable on aheadlearn.app/ig (losing streak: 60%, 200 trades, 5 in a row).
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 hooklab.py pick` printed these for episode 111.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N")
OPEN = {"words": "scene", "text": "captions", "picture": "place", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("You lay your towel down just past the highest wave.", ["towel", "highest"]),                                   # 1  hook (words = scene): present tense, one action, no figure
 ("You size your trades the same way.", ["size", "trades"]),                                                      # 2  the turn: a jump to trading that makes no sense yet
 ("Here's why.", ["why."]),                                                                                        # 3
 ("The sea can stay small for twenty minutes, then send one wave far past the rest.", ["twenty", "far"]),         # 4  the reason, one number (NWS: 10 to 20 minutes of small waves; 150 ft up the beach)
 ("Lifeguards watch that long before they trust it.", ["Lifeguards", "trust"]),                                   # 5  NWS: watch the ocean for at least 20 minutes, as lifeguards do
 ("In trading, the waves are your losing streaks.", ["waves", "streaks."]),                                       # 6  the same mechanism in trading
 ("Twenty trades in, your worst streak is three, so you size up.", ["three,", "size"]),                         # 7  rehook: the thing that feels like proof (odds.py: 3 or fewer in 20 trades 74.9%)
 ("But take a strategy that wins six trades in ten.", ["six"]),                                                   # 8  the number that teaches ...
 ("Over two hundred trades, it loses five in a row seven times in ten.", ["five", "seven"]),                      # 9  ... odds.py: 71.4%
 ("You would never trust the sea after twenty waves.", ["never", "twenty"]),                                     # 10 the same number on both sides ... ("You'd" is heard as "you" in the mix, as in episode 110)
 ("But you trust a strategy after twenty trades.", ["twenty", "trades."]),                                        # 11 ... the trade
 ("Maybe it wasn't a freak wave. Maybe you just hadn't watched long enough.", ["freak", "watched"]),             # 12 the line that is felt
]
PARAS = [[0], [1, 2], [3], [4], [5], [6], [7, 8], [9, 10], [11]]         # sentence indices spoken in one breath
PAUSE = [0.24, 0.24, 0.24, 0.24, 0.26, 0.28, 0.26, 0.45, 0.0]           # silence after each paragraph (s); longer before the last line
TAIL = 3.6                                                               # the last card: the check line, then the pointer, each read once
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5], "rehook": [6], "body2": [7, 8], "lesson": [9, 10, 11]}

# Open and close loops (Keith, 11 Dec 2026, SKILL.md §0): for each sentence, what the viewer was wondering that it answers, and the
# new question it leaves (ending with ?). Only the last line opens nothing, and it closes the hook's question.
LOOPS = [
 ("", "is that far enough?"),                                                             # 1
 ("why tell me about a towel?", "how is a trade like a towel?"),                           # 2
 ("do I really?", "why, then?"),                                                           # 3
 ("is my towel far enough?", "so how long do you have to watch?"),                         # 4
 ("how long do you have to watch?", "so what's my sea?"),                                  # 5
 ("what's my sea?", "so what's my highest wave?"),                                         # 6
 ("what do I do with my highest wave?", "but isn't three the worst it gets?"),             # 7  rehook
 ("isn't three the worst?", "what happens over more trades?"),                             # 8
 ("what happens over more trades?", "so why do I trust twenty?"),                          # 9
 ("why do I trust twenty?", "and in trading?"),                                            # 10
 ("and in trading?", "so was I just unlucky?"),                                            # 11
 ("is that far enough? (the hook)", ""),                                                   # 12
]

# OPEN text = captions: no card; the first words show as captions from frame 0. HOOK_SUB is the small chip under them for the first seconds.
HOOK = None
HOOK_SUB = "sneaker waves · the NWS warning"
WORD = None

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["It wasn't a *freak* wave.", "You hadn't watched long enough."]
LESSON_USE = "Before you size up: what's its worst run over 200 trades?"
# The pointer card (Keith, 29 Dec 2026; SKILL.md §0, "The pointer card"), copied exactly as SKILL.md gives it from 30 Dec 2026.
POINTER = ("Run your own numbers", "tap @ahead.learn ↙ then the link")

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
