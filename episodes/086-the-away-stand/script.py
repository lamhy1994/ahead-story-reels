# The Away Stand  (episode 86, turn format, SKILL.md §0; theme luck, Keith's topic focus of 15 Dec 2026: something odd from ordinary life -> a jump to trading -> the logic that joins them -> an ending that is felt)
# Mechanism both halves share: wanting a result makes it feel likely (desirability bias), in a contest that has exactly two sides. An hour
# before kick-off both stands are sure of opposite results: fans pick their own team to win at least six games in ten and it wins five, even
# when they are paid for accuracy, and they are as optimistic after four months as after four weeks (Massey, Simmons & Armor, Psychological
# Science 2011: 386 NFL fans, the 17 weeks of the 2008 season). Open a trade and you are its fan: up looks likely because up is what you want.
# And a futures trade has an away stand of exactly its own size: "The aggregate of all long open interest is equal to the aggregate of all
# short open interest" (CFTC, Commitments of Traders explanatory notes; CME Group: "Each open transaction has a buyer and seller").
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 ../../hooklab.py pick 86` printed these for episode 86 (claimed on 21 Dec by the 21:50 run, which stopped before making it).
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N")
OPEN = {"words": "clock", "text": "word", "picture": "action", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("An hour before kick-off, your stand and the away stand both know they'll win.", ["hour", "both", "win."]),    # 1  hook (words = clock): the time first, then the odd thing
 ("You do the same thing every time you open a trade.", ["same", "trade."]),                                    # 2  the turn: a jump to trading that makes no sense yet
 ("Here's why.", ["why."]),                                                                                     # 3
 ("Fans pick their own team to win six games in ten.", ["own", "six"]),                                         # 4  the real reason, with its number (Massey 2011: "at least 60%")
 ("It wins five.", ["five."]),                                                                                  # 5  ("exactly 50%")
 ("Even paid to be right, they're just as sure after four months.", ["paid", "four"]),                          # 6  (accuracy incentives; "as strong after 4 months as ... after 4 weeks")
 ("Open a trade, and you become its fan.", ["fan."]),                                                           # 7  the same mechanism in trading
 ("So up looks likely, because up is what you want.", ["likely,", "want."]),                                    # 8
 ("But every trade has an away stand.", ["away"]),                                                              # 9  rehook: the biggest question (who?)
 ("In futures, every long is matched by a short.", ["long", "short."]),                                         # 10 (CFTC: aggregate long open interest = aggregate short)
 ("Your side is never bigger than theirs. Exactly the same size.", ["never", "same"]),                          # 11 the number that teaches: one for one
 ("Your stand says six in ten. So does theirs.", ["six", "theirs."]),                                           # 12 the ending: the same number on both sides, back in the stadium
 ("Maybe your trade isn't likely. Maybe it's just yours.", ["likely.", "yours."]),                              # 13 the line that is felt
]
PARAS = [[0], [1, 2], [3, 4], [5], [6], [7], [8], [9], [10], [11], [12]]       # sentence indices spoken in one breath
PAUSE = [0.24, 0.26, 0.24, 0.26, 0.22, 0.26, 0.24, 0.24, 0.26, 0.45, 0.0]      # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                                     # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5, 6, 7], "rehook": [8], "body2": [9, 10], "lesson": [11, 12]}

# Open and close loops (Keith, 11 Dec 2026, SKILL.md §0): for each sentence, what the viewer was wondering that it answers, and the
# new question it leaves (ending with ?). Only the last line opens nothing, and it closes the hook's question.
LOOPS = [
 ("", "both stands know they'll win: how can both be sure?"),                                 # 1
 ("what has a football crowd got to do with me?", "what do I do when I open a trade?"),       # 2
 ("do I really?", "why, then?"),                                                              # 3
 ("why is each stand so sure?", "and how often does their team really win?"),                 # 4
 ("how often does it really win?", "then why don't they learn?"),                             # 5
 ("don't they learn?", "so what has that got to do with my trade?"),                          # 6
 ("what has it got to do with my trade?", "a fan of my own trade: so what?"),                  # 7
 ("so what if I'm its fan?", "but is up really likely?"),                                     # 8
 ("is up really likely?", "an away stand: who is on the other side of my trade?"),            # 9  rehook
 ("who is on the other side?", "how big is their side?"),                                     # 10
 ("how big is their side?", "so which side is right?"),                                       # 11
 ("which side is right?", "so is my trade likely at all?"),                                   # 12
 ("both stands sure they'll win: how? (the hook: they want it, and so do you)", ""),          # 13
]

# No banner and no hook card (OPEN text = word): one giant word on the first frame, the first words as captions under it from frame 0.
HOOK = None
HOOK_SUB = ""
WORD = "SURE?"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["Your trade isn't *likely*.", "It's just yours."]
LESSON_USE = "Before you open it: how would it look from the other side?"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
