# The Silly T-Shirt  (episode 72, turn format, SKILL.md §0: something odd from ordinary life -> a jump to trading -> the logic that joins them -> an ending that is felt)
# Mechanism both halves share: egocentric attention (the spotlight effect). You live your own moment from the inside, so you take it for the
# centre of everyone else's too, and ordinary things feel aimed at you. In a room, most people are busy with their own day: students who walked
# in late in a shirt they'd hate to be seen in guessed half the room would remember it, and about a quarter did (Gilovich, Medvec & Savitsky,
# JPSP 2000, via NBC News 2018 and Psychology Today 2022). In a market, the dip after you buy is not about you: a coin that moves 3% a day with
# no trend dips 1% under where you bought within a day about 3 days in 4, and under everyone who bought at that price (odds.py).
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 ../../hooklab.py pick` printed these for episode 72.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N")
OPEN = {"words": "you", "text": "captions", "picture": "action", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("Walk in late in a silly T-shirt, and you're sure the whole room noticed.", ["late", "T-shirt,", "noticed."]),     # 1  hook (words = you): the everyday oddity, said to you
 ("You do the same thing when you trade.", ["same", "trade."]),                                                     # 2  the turn: a jump to trading that makes no sense yet
 ("Here's why.", ["why."]),                                                                                          # 3
 ("Students who tried it guessed half the room would remember the shirt.", ["guessed", "half"]),                   # 4  the test (Gilovich et al. 2000: wearers guessed about half)
 ("About a quarter did.", ["quarter"]),                                                                              # 5  the number (about a quarter remembered it)
 ("Everyone else was busy being the star of their own day.", ["busy", "star"]),                                     # 6  the real reason: everyone is in their own spotlight
 ("You buy, the price dips, and it feels like the market saw you.", ["dips,", "saw"]),                              # 7  the same mechanism in trading, said to you
 ("But it happens almost every time, so it can't be luck.", ["every", "luck."]),                                     # 8  rehook: the thing that feels like proof and is not
 ("It is. Three days in four, the price drops 1% below where you bought.", ["Three", "four,", "1%"]),              # 9  the number that teaches (odds.py: 73.8%, a coin that moves 3% a day)
 ("That's not about you. It's everyone who bought there.", ["not", "everyone"]),                                   # 10 the dip is under every buyer at that price
 ("Three in four forgot your shirt. Three days in four, the dip comes anyway.", ["forgot", "anyway."]),             # 11 the ending: the same number on both sides
 ("Maybe nobody was watching. Maybe the market never knew you were there.", ["nobody", "never"]),                   # 12 the line that is felt
]
PARAS = [[0], [1, 2], [3, 4], [5], [6], [7], [8, 9], [10], [11]]     # sentence indices spoken in one breath
PAUSE = [0.24, 0.26, 0.24, 0.24, 0.26, 0.28, 0.26, 0.45, 0.0]       # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                            # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5, 6], "rehook": [7], "body2": [8, 9], "lesson": [10, 11]}

# Open and close loops (Keith, 11 Dec 2026, SKILL.md §0): for each sentence, what the viewer was wondering that it answers, and the
# new question it leaves (ending with ?). Only the last line opens nothing, and it closes the hook's question.
LOOPS = [
 ("", "did the whole room really notice?"),                                              # 1
 ("what has a T-shirt got to do with me?", "what same thing?"),                         # 2
 ("do I really?", "why, then?"),                                                         # 3
 ("has anyone tested it?", "and how many really remembered?"),                          # 4
 ("how many really remembered?", "why so few?"),                                         # 5
 ("why so few?", "so where do I do this?"),                                              # 6
 ("where do I do this?", "did the market really see me?"),                              # 7
 ("did it see me?", "is it really just luck?"),                                          # 8  rehook
 ("is it luck?", "then why does it feel like it's me?"),                                 # 9
 ("why does it feel like me?", "so was anyone after me at all?"),                        # 10
 ("was it ever about me?", "then why does it feel so personal?"),                        # 11
 ("did the whole room really notice? (the hook: nobody was watching)", ""),              # 12
]

# No banner (OPEN text = captions): the first words show as captions from frame 0; HOOK_SUB is a small chip at y 472.
HOOK = None
HOOK_SUB = "the spotlight effect"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["Nobody was *watching*.", "The market never knew you were there."]
LESSON_USE = "Before it feels personal: how often does it dip 1% a day?"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
