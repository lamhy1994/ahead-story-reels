# The Medium Cup  (episode 70, turn format, SKILL.md §0: something odd from ordinary life -> a jump to trading -> the logic that joins them -> an ending that is felt)
# Mechanism both halves share: extremeness aversion. On a menu we skip the smallest and the biggest option, so the menu's range, not our thirst,
# decides which size feels medium (Sharpe, Staelin & Huber, Journal of Consumer Research 2008: of 102 people who bought the 16-ounce drink when a
# 12-ounce one was on the menu, 23% moved up to the 21-ounce once the 12 was gone and their cup was the smallest; Simonson & Tversky, Journal of
# Marketing Research 1992: adding a pricey camera took the middle one from 50% to 57%). A leverage slider that runs to 100x makes 25x feel like
# a medium; but at 25x a 4% drop takes the margin (1/25), and a price that moves about 3% a day touches -4% within a week 61% of the time (odds.py).
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 ../../hooklab.py pick` printed these for episode 70.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N")
OPEN = {"words": "scene", "text": "captions", "picture": "action", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("Cinema night: you order the medium, whatever size the medium is.", ["medium,", "whatever", "size"]),                 # 1  hook (words = scene): the moment, present tense
 ("You do the same thing every time you trade.", ["same", "trade."]),                                                    # 2  the turn: a jump to trading that makes no sense yet
 ("Here's why.", ["why."]),                                                                                              # 3
 ("You skip the smallest and the biggest, so the menu picks your size.", ["smallest", "biggest,", "menu"]),             # 4  the real reason (extremeness aversion)
 ("Take away the cup below yours, and nearly one buyer in four sizes up.", ["below", "four", "up."]),                # 5  the number (Sharpe et al. 2008: 23% of 102)
 ("Your leverage slider runs to a hundred.", ["leverage", "hundred."]),                                                   # 6  the same mechanism in trading
 ("So 25 feels like a medium.", ["25", "medium."]),                                                                      # 7
 ("But the price never reads the menu.", ["never", "menu."]),                                                            # 8  rehook: the thing that feels like proof and is not
 ("At 25 times, a 4% drop takes everything you put in.", ["4%", "everything"]),                                          # 9  the number that teaches (1/25)
 ("A coin moving 3% a day does that within a week, six times in ten.", ["week,", "six"]),                               # 10 odds.py: 61%
 ("4% of your drink is a sip. At 25 times, it's the whole cup.", ["sip.", "whole", "cup."]),                            # 11 the ending: the same number on both sides
 ("Maybe you never chose 25. Maybe the menu did.", ["chose", "menu"]),                                                   # 12 the line that is felt
]
PARAS = [[0], [1, 2], [3], [4], [5, 6], [7], [8], [9], [10], [11]]     # sentence indices spoken in one breath
PAUSE = [0.24, 0.26, 0.22, 0.26, 0.22, 0.28, 0.2, 0.28, 0.45, 0.0]       # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                               # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5, 6], "rehook": [7], "body2": [8, 9], "lesson": [10, 11]}

# Open and close loops (Keith, 11 Dec 2026, SKILL.md §0): for each sentence, what the viewer was wondering that it answers, and the
# new question it leaves (ending with ?). Only the last line opens nothing, and it closes the hook's question.
LOOPS = [
 ("", "whatever size? don't I pick it for its size?"),                                        # 1
 ("what has a drink got to do with me?", "what same thing?"),                                 # 2
 ("do I really?", "why, then?"),                                                              # 3
 ("why the medium, whatever its size?", "how much does the menu really decide?"),             # 4
 ("how much does the menu decide?", "so what's my menu when I trade?"),                       # 5
 ("what's my menu when I trade?", "so what do I pick?"),                                      # 6
 ("what do I pick?", "isn't a medium the safe one?"),                                         # 7
 ("isn't the medium safe?", "then what does the price do?"),                                  # 8  rehook
 ("what does a medium really mean?", "how often does 4% happen?"),                            # 9
 ("how often?", "then why did 25 feel so small?"),                                            # 10
 ("why did 25 feel small?", "so who picked 25?"),                                             # 11
 ("why do I order the medium, whatever its size? (the hook: the menu picks it)", ""),          # 12
]

# No banner (OPEN text = captions): the first words show as captions from frame 0; HOOK_SUB is a small chip at y 472.
HOOK = None
HOOK_SUB = "small, medium or large?"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["You never chose *25x*.", "The menu did."]
LESSON_USE = "Before you pick: 100 ÷ leverage = the % drop that ends it."

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
