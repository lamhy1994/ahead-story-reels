# One Jam  (episode 100, turn format, SKILL.md §0; theme luck, Keith's topic focus of 15 Dec 2026: something odd from ordinary life -> a jump to trading -> the logic that joins them -> an ending that is felt)
# Mechanism both halves share: chance plus stopped sampling (the hot stove effect). One unlucky first try makes you stop, and once you stop the
# bad luck can never be corrected; a lucky first try keeps being tested until it is found out. So the mistakes that get fixed are the hopeful
# ones, and the good things you met on a bad day stay on your never-again list.
# Sources: Denrell & March, 'Adaptation as Information Restriction: The Hot Stove Effect', Organization Science 12(5), 523-538 (2001): learning
# is biased 'against alternatives that initially may appear to be worse than they actually are'; Denrell's own page: 'people tend to avoid
# activities they have had a negative experience of', and by avoiding them a false belief 'cannot be disconfirmed'. Fazio, Eiser & Shook,
# 'Attitude formation through exploration: Valence asymmetries', JPSP 87(3), 293-311 (2004): 'There is no feedback, and thus there can be no
# learning, if one chooses to avoid the object'; in BeanFest (88 students) bad beans were classified right 77% of the time, good beans 61%.
# The numbers said are worked out in odds.py: a road faster 7 days in 10 is slow on day one 3 times in 10; a strategy that wins 6 trades in 10
# (equal-sized wins and losses, independent trades) falls below zero at some point with chance q/p = 2/3 (63% within 20 trades, 66% within 50),
# and 85% of those you quit the first time they fall behind would have ended 50 trades ahead; one that wins 4 in 10 always falls behind.
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 hooklab.py pick` printed these for episode 100.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N")
OPEN = {"words": "command", "text": "captions", "picture": "action", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("Never give up on a new road after one jam.", ["Never", "road", "jam."]),                                   # 1  hook (words = command): true, and the join says why
 ("You make that U-turn in trading.", ["U-turn", "trading."]),                                           # 2  the turn: a jump to trading that makes no sense yet
 ("Here's why.", ["why."]),                                                                                     # 3
 ("A road faster seven days in ten still jams on day one, three times in ten.", ["seven", "one,", "three"]),   # 4  the reason: one day is mostly luck (odds.py: 1 - 0.7)
 ("Turn back, and that road can never prove you wrong.", ["never", "wrong."]),                                # 5  the hot stove: no more tries, no correction (Denrell & March 2001)
 ("But mistakes only get fixed one way.", ["mistakes", "one", "way."]),                                   # 6  rehook
 ("Think a slow road is fast, and you'll find out.", ["slow", "find"]),                                       # 7  the asymmetry: a hopeful mistake keeps being tested
 ("Think a fast one is slow, and you never will.", ["fast", "never"]),                                         # 8  ... a fearful one is never tested again (Fazio, Eiser & Shook 2004)
 ("A strategy that wins six in ten still falls behind at some point, two times in three.", ["six", "behind", "two"]),   # 9  the number that teaches (odds.py: q/p = 2/3)
 ("Quit then, and you throw the good ones away.", ["Quit", "good", "away."]),                                  # 10 odds.py: 85% of those quit would have ended 50 trades ahead
 ("One jam isn't a slow road. One bad run isn't a bad strategy.", ["jam", "run", "strategy."]),               # 11 the ending: the same number on both sides
 ("Maybe it wasn't a bad road. Maybe you just met it on a bad day.", ["wasn't", "met", "day."]),             # 12 the line that is felt
]
PARAS = [[0], [1, 2], [3], [4], [5], [6, 7], [8], [9], [10], [11]]         # sentence indices spoken in one breath
PAUSE = [0.24, 0.26, 0.22, 0.28, 0.30, 0.24, 0.22, 0.26, 0.45, 0.0]       # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                                 # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4], "rehook": [5], "body2": [6, 7, 8, 9], "lesson": [10, 11]}

# Open and close loops (Keith, 11 Dec 2026, SKILL.md §0): for each sentence, what the viewer was wondering that it answers, and the
# new question it leaves (ending with ?). Only the last line opens nothing, and it closes the hook's question.
LOOPS = [
 ("", "why not give up on a road that jammed?"),                                                  # 1
 ("what has a road got to do with me?", "what U-turn do I make in trading?"),                     # 2
 ("do I really?", "why, then?"),                                                                  # 3
 ("why not give up after one jam?", "so what happens to the ones who turn back?"),                # 4
 ("what happens when I turn back?", "then how do I ever learn which road is good?"),              # 5
 ("how do I ever learn?", "which way do my mistakes get fixed?"),                                 # 6  rehook
 ("which way?", "and the other way round?"),                                                      # 7
 ("and the other way round?", "so what does this do to my trading?"),                             # 8
 ("what's the trading version?", "so what happens if I quit it then?"),                           # 9
 ("what if I quit then?", "so how should I judge a road, or a strategy?"),                        # 10
 ("how should I judge them?", "so was that road really bad?"),                                    # 11
 ("why not give up after one jam? (the hook: it may have been a bad day, not a bad road)", ""),   # 12
]

# OPEN text = captions: no card; the first words show as captions from frame 0. HOOK_SUB is the small chip under them for the first seconds.
HOOK = None
HOOK_SUB = "day one · the new road"
WORD = None

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["Never a bad *road*.", "You met it on a bad day."]
LESSON_USE = "Before you drop a strategy, count its trades."

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
