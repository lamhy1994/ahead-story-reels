# Signs Point to Yes  (episode 118, turn format, theme luck; SKILL.md §0)
# Everyday half: the Magic 8 Ball. Its die has twenty answers: ten say yes, five say no, five say ask again (Wikipedia: "10 affirmative answers,
# 5 neutral, and 5 negative"; Mental Floss, 24 Aug 2015: "10 positive, five negative, and five indifferent"; Toytales; UCSD Math 180A, lecture 10).
# Asked again whenever it says so, it ends on yes two times in three (10 / 15, odds.py).
# Trading half: asking one more chart, video or group chat until one says yes, then taking the trade. If none of them knows a thing (each answer a
# coin flip), a search of up to five ends on a yes 31 times in 32, about 97 in 100 (odds.py, exact and simulated); the ball shaken up to five times
# for a yes gives the same 31 in 32, since half its faces say yes.
# Mechanism both share: chance over many tries. If you keep asking until you hear yes, a yes is close to certain whatever the truth, so it tells you
# nothing.
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 hooklab.py pick` printed these for episode 118.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N")
OPEN = {"words": "secret", "text": "captions", "picture": "place", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("The Magic 8 Ball hides a secret in its twenty answers.", ["secret", "twenty"]),                                     # 1  hook (secret): where it hides, not what
 ("You shake one every time you trade.", ["shake", "trade."]),                                                        # 2  the turn
 ("Here's how.", ["how."]),                                                                                           # 3
 ("Ten of them say yes, and only five say no.", ["Ten", "five"]),                                                      # 4  the reason: one number
 ("The other five say ask again.", ["ask", "again."]),                                                                 # 5
 ("So it ends on yes two times in three.", ["yes", "two", "three."]),                                                  # 6
 ("Before a trade, you ask a chart, a video, a group chat.", ["chart,", "video,", "chat."]),                           # 7  the same in trading
 ("One says no, so you ask the next.", ["no,", "next."]),                                                              # 8
 ("You stop at the first yes, and it feels like [proof](/pɹˈuːf/).", ["first", "proof."]),                             # 9  rehook
 ("But say none of them knows a thing.", ["none", "thing."]),                                                          # 10
 ("Ask up to five, and you still hear yes ninety-seven times in a hundred.", ["five,", "ninety-seven"]),               # 11 the number that teaches
 ("You wouldn't trust a ball you had to shake five times. But you trust the fifth chart.", ["five", "fifth"]),          # 12 the same number on both sides
 ("Maybe nothing told you yes. Maybe you just kept asking.", ["Maybe", "asking."]),                                    # 13 the line that is felt
]
PARAS = [[0], [1, 2], [3, 4], [5], [6], [7], [8], [9], [10], [11], [12]]       # sentence indices spoken in one breath
PAUSE = [0.24, 0.24, 0.24, 0.24, 0.22, 0.22, 0.26, 0.22, 0.26, 0.42, 0.0]      # silence after each paragraph (s); longer before the last line
TAIL = 3.6                                                                     # the last card: the check line, then the pointer, each read once
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5, 6, 7], "rehook": [8], "body2": [9, 10], "lesson": [11, 12]}

# Open and close loops (Keith, 11 Dec 2026, SKILL.md §0): for each sentence, what the viewer was wondering that it answers, and the
# new question it leaves (ending with ?). Only the last line opens nothing, and it closes the hook's question.
LOOPS = [
 ("", "what secret does a toy hide?"),                                                              # 1
 ("what has a toy got to do with me?", "I shake one? how?"),                                        # 2
 ("is there really a link?", "so how?"),                                                            # 3
 ("what is the secret?", "and the other five?"),                                                    # 4
 ("what do the other five say?", "so what happens when I ask again?"),                              # 5
 ("what happens when I ask again?", "so when do I shake one?"),                                     # 6
 ("when do I shake one?", "and what do they say?"),                                                 # 7
 ("what do they say?", "so when do I stop asking?"),                                                # 8
 ("when do I stop?", "is that yes really proof?"),                                                  # 9  rehook
 ("is it proof?", "then how often would I hear yes anyway?"),                                       # 10
 ("how often would I hear yes anyway?", "so what is my yes worth?"),                                # 11
 ("what is my yes worth?", "then what told me yes?"),                                               # 12
 ("what secret does the toy hide? (the hook)", ""),                                                 # 13
]

# OPEN text = captions: no card; the first words show as captions from frame 0. HOOK_SUB is the small chip under them for the first seconds.
HOOK = None
HOOK_SUB = "the fortune toy · 20 answers inside"
WORD = None

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["Nothing told you *yes*.", "You just kept asking."]
LESSON_USE = "Before you ask: what answer would make you skip it?"
# The pointer card (Keith, 29 Dec 2026; SKILL.md §0, "The pointer card"), copied exactly as SKILL.md gives it from 30 Dec 2026.
POINTER = ("Run your own numbers", "tap @ahead.learn ↙ then the link")

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
