# The Last One Standing  (episode 29, turn format, SKILL.md §0: something odd from ordinary life -> a jump to trading -> the logic that joins them -> an ending that is felt)
# Mechanism both halves share: chance and selection. In a crowd that guesses, every toss sends the wrong half to their seats, so a crowd of a thousand
# always leaves somebody who called about ten in a row by luck alone; a crowd of traders works the same way, and the ones you notice are the ones still standing.
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 ../../hooklab.py pick` printed FORMAT, OPEN and CTA_ARM for episode 29.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N"); the last card carries the closing line
OPEN = {"words": "question", "text": "captions", "picture": "action", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("Ten coin tosses in a row: how does one person do it?", ["Ten", "one"]),                                        # 1  hook: the question someone in the crowd would ask (the heads-or-tails game)
 ("You follow people like that when you trade.", ["follow", "trade."]),                                           # 2  the turn: a jump to trading that makes no sense yet
 ("Here's why.", ["why."]),                                                                                       # 3
 ("A thousand people started.", ["thousand"]),                                                                    # 4  the reason behind the odd thing, with its number (odds.py; Buffett 1984; NRICH)
 ("Every toss, the wrong half sits down.", ["wrong", "half"]),                                                    # 5
 ("After ten tosses, about one is still standing.", ["ten", "one"]),                                              # 6
 ("That's not a gift. That's a big crowd.", ["gift.", "crowd."]),                                                 # 7  the line a viewer nods at
 ("So trading is the same game, only bigger.", ["same", "bigger."]),                                              # 8  the same mechanism in trading, one step a sentence
 ("And you only see who's still standing.", ["see", "standing."]),                                                # 9
 ("But ten wins in a row feels like skill.", ["ten", "skill."]),                                                  # 10 rehook: the thing that feels like proof and is not
 ("It isn't proof. Out of a million people just guessing, about a thousand would do it.", ["proof.", "million", "thousand"]),   # 11 the number that teaches (odds.py: 976.6)
 ("Ten tosses, you'd call it luck. Ten trades, you'd call it skill.", ["luck.", "skill."]),                       # 12 the ending: the same number on both sides
 ("Maybe you didn't find a genius. Maybe you found the last one standing.", ["genius.", "last", "standing."]),    # 13 the line that is felt
]
PARAS = [[0], [1], [2, 3], [4, 5], [6], [7, 8], [9], [10], [11], [12]]     # sentence indices spoken in one breath
PAUSE = [0.22, 0.28, 0.20, 0.26, 0.28, 0.26, 0.24, 0.30, 0.45, 0.0]       # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                                 # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5, 6, 7, 8], "rehook": [9], "body2": [10], "lesson": [11, 12]}

# OPEN text = captions: no headline box. The first sentence shows as captions from frame 0; HOOK_SUB is the small chip under them.
HOOK_SUB = "the heads-or-tails game"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["You didn't find a genius.", "You found the *last one standing*."]
LESSON_USE = "Before you follow a streak: how many others tried?"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
