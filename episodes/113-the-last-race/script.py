# The Last Race  (episode 113, turn format, theme luck; SKILL.md §0)
# Everyday half: the last race of the day, and you bet on the outsider. Bettors take more long shots in the last race of a racing day
# (McGlothlin 1956, 9,605 races; "the tendency to bet on long shots increases in the course of the betting day": Kahneman & Tversky,
# Econometrica 1979, p. 287). The usual story is losers chasing their money back. McKenzie et al. (J Behav Decision Making 29, 2016)
# tested it: in Experiment 3 (real horses' names and odds from a real racing day, paid in dollars, N = 224) 65% took the long shot in
# race eight when it was the last race and 50% when two more races were to come; across three experiments the effect did not depend on
# being up or down ("Winning or losing, bettors prefer to 'go out with a bang' at the end of a series of gambles").
# Trading half: tonight (31 Dec) is the last night of the trading year, so a wild trade looks like a finale; but crypto never closes.
# Mechanism both share: the end of a series makes a long shot look better, whether you are up or down; the end is in the calendar, not in
# the odds. Numbers: odds.py (the experiment's figures and the hours in a year).
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 hooklab.py pick` printed these for episode 113.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N")
OPEN = {"words": "scene", "text": "word", "picture": "place", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("Last race of the day, and you bet on the outsider.", ["Last", "outsider."]),                                   # 1  hook (words = scene): a moment, present tense, no figure
 ("Tonight, you'll do it with a trade.", ["Tonight,", "trade."]),                                                 # 2  the turn: a jump to trading that makes no sense yet
 ("Here's why.", ["why."]),                                                                                        # 3
 ("In one experiment, people bet real money, race after race.", ["experiment,", "real"]),                         # 4  the real reason (McKenzie et al. 2016, Exp. 3)
 ("Told race eight was the last, 65 in 100 took the long shot.", ["last,", "65"]),                                # 5  the one number
 ("With two more to come, half did.", ["two", "half"]),                                                           # 6  50%
 ("And not just losers: winners did it too.", ["losers:", "winners"]),                                      # 7  rehook: it feels like chasing losses, and it isn't
 ("The last one feels like a finale.", ["last", "finale."]),                                                      # 8  'go out with a bang'
 ("Tonight is the last race of your trading year.", ["Tonight", "year."]),                                    # 9  the same mechanism in trading
 ("So the wild trade you'd skip in March looks right.", ["wild", "March"]),                                       # 10
 ("But crypto has no last race. It trades all 365 days.", ["no", "365"]),                                         # 11 the number that teaches: no closing bell
 ("Two more races, and half pass.", ["Two", "half"]),                                                             # 12 the same number on both sides: the everyday scene ...
 ("In two days, you'd pass on that trade.", ["two", "pass"]),                                                     # 13 ... and the trade (2 January)
 ("Maybe you didn't find a better trade. Maybe it just feels like the last one.", ["better", "last"]),                    # 14 the line that is felt
]
PARAS = [[0], [1, 2], [3, 4], [5], [6], [7, 8], [9], [10], [11, 12], [13]]   # sentence indices spoken in one breath
PAUSE = [0.24, 0.22, 0.22, 0.26, 0.26, 0.22, 0.24, 0.28, 0.45, 0.0]           # silence after each paragraph (s); longer before the last line
TAIL = 3.6                                                                     # the last card: the check line, then the pointer, each read once
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5], "rehook": [6], "body2": [7, 8, 9, 10], "lesson": [11, 12, 13]}

# Open and close loops (Keith, 11 Dec 2026, SKILL.md §0): for each sentence, what the viewer was wondering that it answers, and the
# new question it leaves (ending with ?). Only the last line opens nothing, and it closes the hook's question.
LOOPS = [
 ("", "why the outsider, of all horses?"),                                              # 1
 ("what's a horse race got to do with me?", "why tonight, and why a trade?"),           # 2
 ("would I really?", "why, then?"),                                                     # 3
 ("why?", "what did they find?"),                                                       # 4
 ("what did they find?", "more than when?"),                                            # 5
 ("more than when?", "so is it losers chasing their money back?"),                      # 6
 ("is it losers chasing it back?", "then why would winners do it?"),                    # 7  rehook
 ("why would winners do it?", "what's a finale got to do with tonight?"),               # 8
 ("why tonight?", "so what does that do to my trades?"),                                # 9
 ("what does it do to my trades?", "but is tonight really the end?"),                   # 10
 ("is tonight really the end?", "so how does that trade look without the clock?"),     # 11
 ("how would it look without the clock?", "and my trade?"),                             # 12
 ("and my trade?", "so why does it look right tonight?"),                               # 13
 ("why the outsider? (the hook)", ""),                                                  # 14
]

# OPEN text = word: one giant word on the first frame (the cover), gone when the first sentence ends; the first words run as captions under it.
HOOK = ["The *last* race", "of the day"]
HOOK_SUB = "the last race of the day"
WORD = "LAST?"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["You didn't find a better *trade*.", "It feels like the last one."]
LESSON_USE = "Before a year-end trade: would you take it on January 2?"
# The pointer card (Keith, 29 Dec 2026; SKILL.md §0, "The pointer card"), copied exactly as SKILL.md gives it from 30 Dec 2026.
POINTER = ("Run your own numbers", "tap @ahead.learn ↙ then the link")

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
