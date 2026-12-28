# The Biggest Swing (episode 105, turn format, SKILL.md §0; theme luck)
# The everyday half: midnight at a roulette table, a stranger puts every chip on one number, the ball drops in and he wins thirty-five
# times his bet. On a single-zero wheel every standard bet loses the same on average, one chip in 37 (Scores and Stats, 4 Nov 2026;
# Brightside, 20 Nov 2026; the gambling-stats bookdown; worked out exactly in odds.py): his bet was not better, it only swung harder.
# So at a table where four players bet red and four bet single numbers, the night's biggest winner bets single numbers about nine nights
# in ten, and so does its biggest loser (odds.py).
# The trading half: a list of traders sorted by profit. A hundred example traders with coin-flip trades (the same odds), half at 2x and
# half at 20x: a 20x trader tops the list almost every time, and three in four of the 20x traders lost more than half (odds.py).
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 ../../hooklab.py pick` printed these for episode 105.
FORMAT = "turn"
OPEN = {"words": "scene", "text": "captions", "picture": "action", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("Midnight, and a stranger puts every chip on one number.", ["stranger", "every", "number."]),                    # 1  hook (scene): a moment, present tense
 ("The ball drops in. He wins thirty-five times his bet.", ["drops", "thirty-five"]),                               # 2  the size lands
 ("That's how you pick traders to copy.", ["traders", "copy."]),                                                     # 3  the turn: makes no sense yet
 ("Here's why.", ["why."]),                                                                                          # 4
 ("Every bet here loses the same on average: one chip in thirty-seven.", ["same", "thirty-seven."]),                # 5  the reason, with one number
 ("His bet just swung harder.", ["swung", "harder."]),                                                                   # 6
 ("The biggest winner here bets single numbers, nine nights in ten.", ["biggest", "nine"]),                       # 7
 ("So does the biggest loser.", ["loser."]),                                                                      # 8
 ("Now sort traders by profit: the top looks like proof.", ["profit:", "proof."]),                                   # 9  rehook: the thing that feels like proof
 ("A hundred traders, same coin-flip odds, half at twenty times leverage.", ["hundred", "twenty"]),                   # 10
 ("A twenty-times trader tops the list almost every time.", ["tops", "every"]),                                      # 11
 ("Three in four of them lost more than half.", ["Three", "half."]),                                                  # 12 the number that teaches
 ("You'd never copy one lucky spin. Yet you copy one lucky month.", ["spin.", "month."]),                            # 13 the same number on both sides
 ("Maybe your top trader isn't the best. Maybe he just swung hardest.", ["best.", "hardest."]),                       # 14 the line that is felt
]
PARAS = [[0], [1], [2, 3], [4, 5], [6, 7], [8], [9, 10], [11], [12], [13]]     # sentence indices spoken in one breath
PAUSE = [0.24, 0.26, 0.24, 0.26, 0.28, 0.24, 0.24, 0.3, 0.42, 0.0]             # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                                      # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5, 6, 7], "rehook": [8], "body2": [9, 10, 11], "lesson": [12, 13]}

# Open and close loops (Keith, 11 Dec 2026, SKILL.md §0): what each line answers, and the new question it leaves.
LOOPS = [
 ("", "does his number come up?"),                                                         # 1
 ("does his number come up?", "what has a lucky spin got to do with me?"),                  # 2
 ("what has it got to do with me?", "how is that how I pick traders?"),                     # 3
 ("how is it?", "why, then?"),                                                              # 4
 ("was his bet smarter?", "then why did he win so much?"),                                  # 5
 ("why did he win so much?", "so who ends the night on top?"),                              # 6
 ("who ends the night on top?", "and who loses the most?"),                                 # 7
 ("who loses the most?", "what has this table got to do with traders?"),                    # 8
 ("what about traders?", "is the top of the list really proof?"),                           # 9  rehook
 ("is it proof?", "so who comes out on top?"),                                              # 10
 ("who comes out on top?", "and what happened to the rest of them?"),                       # 11
 ("what happened to the rest?", "so what am I really copying?"),                            # 12
 ("what am I really copying?", "so was the man on top any good?"),                          # 13
 ("was the stranger any good? (the hook)", ""),                                              # 14
]

# OPEN text = captions: no card; the first words show as captions from frame 0, HOOK_SUB as a small chip.
WORD = None
HOOK = None
HOOK_SUB = "a roulette table · midnight"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["The top trader isn't the *best*.", "He just swung hardest."]
LESSON_USE = "Before you copy: check the leverage, not just the profit."

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
