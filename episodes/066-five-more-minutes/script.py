# Five More Minutes  (episode 66, turn format, SKILL.md §0: something odd from ordinary life -> a jump to trading -> the logic that joins them -> an ending that is felt)
# Mechanism both halves share: present bias. A cost that lands now feels bigger than a bigger cost later, so you push it back a little at a time:
# the you who sets the alarm at night and the you who hears it in the morning want different things (Schelling: "as if two selves were alternately
# in command", the alarm clock his first example), and in 3 million nights of a sleep app more than half ended in a snooze (Robbins et al. 2025).
# A stop-loss is set calmly and reached when the loss is now, so you move it; and because the price usually comes back, the habit sticks. For a
# price with no trend, a target 5% up and a stop moved from 5% to 25% down (four snoozes) is reached first 25 times in 30: five trades in six win,
# and the sixth loses as much as the five made (odds.py: gambler's ruin, exact; simulated).
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 ../../hooklab.py pick` printed these for episode 66.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N")
OPEN = {"words": "question", "text": "banner", "picture": "place", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("Why do you set an alarm you know you'll snooze?", ["alarm", "snooze?"]),                                          # 1  hook (words = question): the odd thing everybody does
 ("You do the same thing with your stop-loss.", ["same", "stop-loss."]),                                              # 2  the turn: a jump to trading that makes no sense yet
 ("Here's why.", ["why."]),                                                                                           # 3
 ("The you who sets the alarm at night isn't the you who hears it.", ["night", "hears"]),                             # 4  the real reason (present bias; Schelling's two selves)
 ("The one in bed wins: over half of three million nights ended in a snooze.", ["bed", "half", "snooze."]),          # 5  ... with one number (Robbins et al. 2025)
 ("You set your stop calmly. When the price gets there, the loss is now.", ["calmly.", "now."]),                      # 6  the same mechanism in trading
 ("So you move it, just a little.", ["move", "little."]),                                                             # 7
 ("And most times, the price comes back.", ["most", "back."]),                                                        # 8  rehook: the thing that feels like proof and is not
 ("Snooze it four times, and you'll win about five trades in six.", ["four", "five", "six."]),                        # 9  the number that teaches (odds.py)
 ("But the sixth loses 25%. All five wins, gone.", ["sixth", "25%.", "gone."]),                                       # 10
 ("Five more minutes never feels like much. Neither does five more percent.", ["minutes", "percent."]),              # 11 the ending: the same number on both sides
 ("Maybe you never had a stop-loss. Maybe you had a snooze button.", ["stop-loss.", "snooze"]),                       # 12 the line that is felt
]
PARAS = [[0], [1, 2], [3], [4], [5], [6], [7], [8], [9], [10], [11]]     # sentence indices spoken in one breath
PAUSE = [0.24, 0.26, 0.22, 0.26, 0.26, 0.2, 0.28, 0.22, 0.28, 0.45, 0.0]  # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                               # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5, 6], "rehook": [7], "body2": [8, 9], "lesson": [10, 11]}

# Open and close loops (Keith, 11 Dec 2026, SKILL.md §0): for each sentence, what the viewer was wondering that it answers, and the
# new question it leaves (ending with ?). Only the last line opens nothing, and it closes the hook's question.
LOOPS = [
 ("", "why would I set an alarm I know I'll snooze?"),                                       # 1
 ("what has an alarm got to do with me?", "what do I do with my stop-loss?"),                 # 2
 ("do I really?", "why, then?"),                                                              # 3
 ("why do I snooze?", "so which one of me wins?"),                                            # 4
 ("which one wins?", "and what has that got to do with my stop?"),                            # 5
 ("what has it got to do with my stop?", "so what do I do when the loss is now?"),            # 6
 ("what do I do?", "and does that work?"),                                                    # 7
 ("does it work?", "so moving it is fine?"),                                                  # 8  rehook
 ("is moving it fine?", "so where's the catch?"),                                             # 9
 ("what's the catch?", "then why does it never feel like a big deal?"),                       # 10
 ("why doesn't it feel big?", "so what was my stop-loss, really?"),                           # 11
 ("why do I set an alarm I know I'll snooze? (the hook: it was a snooze button all along)", ""),   # 12
]

# The headline that stays on screen (OPEN text = banner): 2 lines, 10 words at most, *one* amber word. HOOK_SUB is the small tag on its top edge.
HOOK = ["Why you set an alarm", "you know you'll *snooze*"]
HOOK_SUB = "the snooze-button problem"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["You never had a *stop-loss*.", "You had a snooze button."]
LESSON_USE = "Before you move a stop: would the you who set it agree?"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
