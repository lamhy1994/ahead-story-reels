# Two Beeps in Three  (episode 101, turn format, SKILL.md §0; theme luck, Keith's topic focus of 15 Dec 2026: something odd from ordinary life -> a jump to trading -> the logic that joins them -> an ending that is felt)
# Mechanism both halves share: chance plus base rates. A test that cannot tell two things apart perfectly, used where one of them is rare,
# mostly finds the common one. A metal detector reads a small gold ring and a can's pull tab alike, and the sand holds far more tabs than
# rings, so most beeps are junk; a trading signal reads a real bottom and an ordinary dip alike often enough, and real bottoms are rare, so
# even a signal that is right nine times in ten is wrong about two times in three when it fires.
# Sources: Fisher F44 owner's manual (target ID bands 30-39 and 40-49: pull-tabs "will register here. Many gold rings will also register
# here"); Fisher CZ-3D manual ("the combination of size, shape and conductivity of a particular ring will almost always add up to a target
# that is electronically identical to either a piece of foil, pull tab or nickel"); Garrett AT Gold owner's manual 2011 ("small, thin pieces
# of metal cannot conduct electrical current as well as thicker pieces of metal"; its jewelry-rejecting mode is "not recommended" for gold).
# The numbers said are worked out in odds.py (Bayes' rule, checked by simulation): one dip in twenty is the real bottom; the signal catches
# nine bottoms in ten and fires on one ordinary dip in ten (right nine times in ten overall); when it fires it is right 32% of the time, so
# wrong about two times in three (68%). An example of how chance works, not a claim about any real signal.
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 hooklab.py pick` printed these for episode 101.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N")
OPEN = {"words": "clock", "text": "captions", "picture": "action", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("Ten minutes on the beach, and every beep is junk.", ["minutes", "beep", "junk."]),                              # 1  hook (words = clock): the odd thing, already happening
 ("Your trading signals dig up the same junk.", ["trading", "signals", "junk."]),                                   # 2  the turn: a jump to trading that makes no sense yet
 ("Here's why.", ["why."]),                                                                                          # 3
 ("To a detector, a gold ring and a pull tab can show the same number.", ["gold", "pull", "same"]),                 # 4  the reason: the detector can't tell them apart (Fisher F44, CZ-3D)
 ("And the sand hides far more tabs than rings.", ["more", "tabs", "rings."]),                                      # 5  ... and junk is common: base rates
 ("On a chart, the real bottom is the ring.", ["chart,", "bottom", "ring."]),                                       # 6  the same mechanism in trading
 ("All the other dips are pull tabs.", ["other", "dips", "tabs."]),                                                 # 7
 ("But your signal is right nine times in ten.", ["right", "nine", "ten."]),                                        # 8  rehook: the thing that feels like proof
 ("If one dip in twenty is the bottom, it's still wrong two times in three.", ["twenty", "wrong", "three."]),       # 9  the number that teaches (odds.py: 68% wrong)
 ("You dig three holes for every ring. But on a chart, you bet big on every beep.", ["three", "ring.", "beep."]),     # 10 the ending: the same number on both sides, back on the beach
 ("Maybe it wasn't bad luck. Maybe you just bought another pull tab.", ["luck.", "pull", "tab."]),                  # 11 the line that is felt
]
PARAS = [[0], [1, 2], [3], [4], [5, 6], [7], [8], [9], [10]]          # sentence indices spoken in one breath
PAUSE = [0.24, 0.26, 0.24, 0.28, 0.26, 0.22, 0.30, 0.45, 0.0]        # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                           # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5, 6], "rehook": [7], "body2": [8], "lesson": [9, 10]}

# Open and close loops (Keith, 11 Dec 2026, SKILL.md §0): for each sentence, what the viewer was wondering that it answers, and the
# new question it leaves (ending with ?). Only the last line opens nothing, and it closes the hook's question.
LOOPS = [
 ("", "why is every beep junk?"),                                                                     # 1
 ("what has a beach got to do with me?", "how do my signals dig up junk?"),                           # 2
 ("do they really?", "why, then?"),                                                                   # 3
 ("why is every beep junk?", "then why isn't half of it gold?"),                                      # 4
 ("why isn't half of it gold?", "so what is my beach?"),                                              # 5
 ("what is my beach?", "and what is the junk?"),                                                      # 6
 ("what is the junk?", "but isn't my signal good?"),                                                  # 7
 ("isn't my signal good?", "then how can it dig up junk?"),                                           # 8  rehook
 ("how can it dig up junk?", "so what do I do with a signal like that?"),                             # 9
 ("what do I do with it?", "so was my last bad trade just bad luck?"),                                # 10
 ("why is every beep junk? (the hook: the gold is rare, so most beeps are pull tabs, on the sand and on the chart)", ""),   # 11
]

# OPEN text = captions: no card; the first words show as captions from frame 0. HOOK_SUB is the small chip under them for the first seconds.
HOOK = None
HOOK_SUB = "ten minutes · the beach"
WORD = None

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["Not bad *luck*.", "Just another pull tab."]
LESSON_USE = "Before you trust a signal, ask how rare the real thing is."

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
