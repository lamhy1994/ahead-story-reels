# Shopping Hungry  (episode 36, turn format, evergreen: SKILL.md §0)
# Mechanism both halves share: a need you feel spills over into taking more. Hunger makes you acquire more, even things you can't eat
# (Xu, Schwarz and Wyer 2015, PNAS: hungry students took 3.93 binder clips against 2.31 for students who had just eaten, without liking
# them more; hungrier department-store shoppers bought more nonfood products). A losing morning makes traders take more risk in the
# afternoon to win it back (Coval and Shumway 2005: Chicago Board of Trade proprietary traders "regularly assuming above-average
# afternoon risk to recover from morning losses"). The odds of the next trade don't change; only its size does (odds.py).
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 ../../hooklab.py pick` printed FORMAT, OPEN and CTA_ARM for episode 36.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N"); the last card carries the closing line
OPEN = {"words": "you", "text": "captions", "picture": "place", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("Go in hungry for milk, and you come out with stuff you can't eat.", ["hungry", "milk,", "can't"]),       # 1  hook: the everyday oddity, said to you (words = you)
 ("You do the same after a losing trade.", ["same", "losing"]),                                             # 2  the turn: a jump to trading that makes no sense yet
 ("Here's why.", ["why."]),                                                                                 # 3
 ("In one study, hungry people took seventy percent more binder clips.", ["seventy", "clips."]),           # 4  the reason behind the odd thing, with its number (Xu et al. 2015, study 4)
 ("They didn't like the clips more. They just wanted more.", ["like", "wanted"]),                           # 5  liking unchanged: hunger switches on getting
 ("A loss leaves the same hunger.", ["loss", "hunger."]),                                                   # 6  the same mechanism in trading
 ("So your next trade comes sooner, and bigger.", ["sooner,", "bigger."]),                                  # 7  said to you as a habit
 ("Chicago's pros did it too: a losing morning, a riskier afternoon.", ["pros", "riskier"]),               # 8  the named study (Coval and Shumway 2005)
 ("But a bigger trade feels like the fastest way back.", ["fastest", "back."]),                             # 9  rehook: the thing that feels like proof and is not
 ("It isn't. Same odds, twice the size.", ["isn't.", "twice"]),                                             # 10 the number that teaches
 ("Down a hundred, you risk two hundred. Miss: down three hundred.", ["hundred,", "two", "three"]),         # 11 (odds.py)
 ("Hungry, you grab clips. After a loss, you grab trades.", ["clips.", "trades."]),                         # 12 the ending: the same grab on both sides
 ("Maybe you didn't want that trade. Maybe you were just hungry.", ["want", "hungry."]),                    # 13 the line that is felt
]
PARAS = [[0], [1, 2], [3], [4], [5, 6], [7], [8], [9, 10], [11], [12]]   # sentence indices spoken in one breath
PAUSE = [0.22, 0.26, 0.22, 0.24, 0.22, 0.24, 0.22, 0.26, 0.45, 0.0]    # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                            # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5, 6, 7], "rehook": [8], "body2": [9, 10], "lesson": [11, 12]}

# OPEN text = captions: no headline box; HOOK_SUB is the small chip at the start (subject).
HOOK = []
HOOK_SUB = "the supermarket · shopping hungry"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["You didn't want that trade.", "You were just *hungry*."]
LESSON_USE = "Before your next trade: are you trying to win one back?"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
