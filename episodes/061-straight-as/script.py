# Straight A's  (episode 61, turn format, SKILL.md §0: something odd from ordinary life -> a jump to trading -> the logic that joins them -> an ending that is felt)
# Mechanism both halves share: memory keeps the good results and edits the bad ones up (positively biased memory, a selection made by memory itself).
# At a class reunion everyone was a straight-A student: when 3,220 remembered high school grades were checked, A's were recalled right 89% of the time,
# D's 29%, and most errors inflated the grade (Bahrick, Hall & Berger, Psychological Science 1996). You remember your trades the same way: the wins stay,
# the losses fade; investors remembered average returns of about 30% where their statements showed about 22%, and the bigger the gap, the more
# they traded (Walters & Fernbach, PNAS 2021). So the trader in your head is better than the one in your account, and that's the one who trades.
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 ../../hooklab.py pick` printed these for episode 61.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N")
OPEN = {"words": "scene", "text": "captions", "picture": "action", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("Class reunion, and everyone at your table got straight [A's](/ˈeɪz/).", ["reunion,", "A's."]),  # 1  hook (words = scene): the odd thing everybody knows
 ("You remember your trades the same way.", ["trades", "same"]),                                                         # 2  the turn: a jump to trading that makes no sense yet
 ("Here's why.", ["why."]),                                                                                              # 3
 ("Researchers checked thousands of remembered grades against the real ones.", ["checked", "real"]),                      # 4  the real reason behind the odd thing (Bahrick, Hall & Berger 1996: 3,220 grades)
 ("The [A's](/ˈeɪz/) came back right nine times in ten.", ["A's", "nine"]),                                              # 5  A's recalled right 89% of the time
 ("The [D's](/dˈiːz/), three in ten. And most mistakes moved a grade up.", ["D's,", "three", "up."]),                    # 6  D's 29%; most errors inflated the grade
 ("Your trades get the same edit.", ["edit."]),                                                                          # 7  the same mechanism in trading
 ("The winning trades stay sharp. The losing ones fade.", ["winning", "fade."]),                                        # 8  (Walters & Fernbach 2021: more likely to recall winners than losers)
 ("But remembering winning feels like proof you're good.", ["proof"]),                                                   # 9  rehook: the thing that feels like proof and is not
 ("In one study, investors remembered their trades making 30%.", ["remembered", "30%."]),                                # 10 the number that teaches (Walters & Fernbach 2021, study 2: 29.6% remembered)
 ("Their statements said 22%.", ["statements", "22%."]),                                                                 # 11 (21.6% on their statements)
 ("And the bigger the gap, the more they traded.", ["gap,", "traded."]),                                                 # 12 (larger memory biases went with more trading)
 ("A remembered [A](/ˈeɪ/) is harmless. A remembered win places your next trade.", ["harmless.", "next"]),               # 13 the ending: the same thing on both sides
 ("Maybe you didn't get better at trading. Maybe you just forgot the [D's](/dˈiːz/).", ["better", "forgot"]),            # 14 the line that is felt
]
PARAS = [[0], [1, 2], [3], [4, 5], [6, 7], [8], [9, 10, 11], [12], [13]]  # sentence indices spoken in one breath
PAUSE = [0.24, 0.28, 0.20, 0.26, 0.26, 0.24, 0.30, 0.45, 0.0]            # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                                # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5, 6, 7], "rehook": [8], "body2": [9, 10, 11], "lesson": [12, 13]}

# OPEN text = captions: no headline box; the first sentence shows as captions from frame 0 and HOOK_SUB is a small chip (subject).
HOOK = None
HOOK_SUB = "class reunion · memory"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["You didn't get *better*.", "You just forgot the D's."]
LESSON_USE = "Before your next trade: check your statement, not your memory."

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
