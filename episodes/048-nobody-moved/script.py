# Nobody Moved  (episode 48, turn format, evergreen: SKILL.md §0)
# Mechanism both halves share: when a warning sign is unclear, each of us reads the answer off the people around us; they are all doing
# the same, so everyone sees only calm faces, and a group sits still far longer than any one of them would alone ("pluralistic ignorance").
# The room: smoke puffed into a waiting room through a wall vent while people filled in a questionnaire. Alone, 18 of 24 (75%) reported it;
# next to two calm strangers (the researchers' actors, told to shrug and ignore it), 1 of 10; "The other nine stayed in the waiting room as
# it filled up with smoke." With three real strangers, "we would expect over 98% of the three-person groups to include at least one
# reporter. In fact, in only 38% of the eight groups in this condition did even one person report" (Latane & Darley, American Scientist
# 57(2), 1969, pp. 250-252, their own account of the 1968 JPSP study; also Stangor, Principles of Social Psychology, and Wikipedia,
# "Bystander effect": 3 of the 8 groups). 98% is 1 - (1 - 0.75)^3 (odds.py).
# Trading: said to you as a habit, no study claimed: your trade drops, the group chat stays calm, so you stay calm too.
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 hooklab.py pick` printed FORMAT, OPEN and CTA_ARM for episode 48.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N"); the last card carries the closing line
OPEN = {"words": "whatif", "text": "captions", "picture": "action", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("What if smoke filled the room, and nobody moved? Would you?", ["smoke", "nobody", "you?"]),          # 1  hook (words = whatif: starts with "What if"), said to you
 ("Your answer is how you trade.", ["answer", "trade."]),                                                # 2  the turn: a jump to trading that makes no sense yet
 ("Here's why.", ["why."]),                                                                               # 3
 ("In one study, smoke puffed into a waiting room.", ["study,", "smoke"]),                               # 4  the reason behind the odd thing (Latane & Darley 1968)
 ("Alone, three people in four reported it.", ["Alone,", "three", "four"]),                              # 5  (18 of 24)
 ("With two calm strangers, one in ten did.", ["calm", "one", "ten"]),                                    # 6  (1 of 10: two actors who shrugged)
 ("The rest sat in the smoke.", ["sat", "smoke."]),                                                      # 7  ("The other nine stayed ... as it filled up with smoke")
 ("Your trade drops. The group chat stays calm, so you do too.", ["drops.", "calm,", "too."]),           # 8  the same mechanism in trading, said to you
 ("But a calm crowd feels like proof.", ["calm", "proof."]),                                             # 9  rehook: the thing that feels like proof and is not
 ("It isn't. Everyone is reading everyone else.", ["isn't.", "reading"]),                                # 10 the mechanism: pluralistic ignorance
 ("Three strangers together should have reported it almost every time.", ["Three", "almost"]),          # 11 the number that teaches (98%: 1 - 0.25^3)
 ("But most groups never did.", ["never"]),                                                              # 12 (5 of 8 groups: nobody reported it)
 ("Two calm faces kept people in the smoke.", ["Two", "smoke."]),                                        # 13 the ending: the same number on both sides
 ("Two calm messages keep you in your trade.", ["Two", "trade."]),                                       # 14
 ("Maybe you weren't calm. Maybe you were waiting for someone to move first.", ["calm.", "first."]),    # 15 the line that is felt
]
PARAS = [[0], [1, 2], [3], [4, 5], [6], [7], [8, 9], [10, 11], [12, 13], [14]]   # sentence indices spoken in one breath
PAUSE = [0.24, 0.26, 0.22, 0.24, 0.24, 0.28, 0.24, 0.3, 0.45, 0.0]             # silence after each paragraph (s); longer before the last line
TAIL = 2.7                                                                       # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5, 6, 7], "rehook": [8], "body2": [9, 10, 11], "lesson": [12, 13, 14]}

# OPEN text = captions: no headline box; HOOK_SUB is the small chip at y 472 for the first seconds.
HOOK_SUB = "the smoke-filled room"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["You weren't *calm*.", "You were waiting for someone to move."]
LESSON_USE = "Before you trust a calm chat: what would you do alone?"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
