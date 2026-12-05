# The Picture on the Box  (episode 47, turn format, evergreen: SKILL.md §0)
# Mechanism both halves share: a plan counts only the steps that go right (the best case, the picture on the box), so it leaves out
# the setbacks that chance puts into almost every real path; the real time is the best case plus the setbacks.
# Home jobs: students planned 33.9 days for their honours thesis and took 55.5; even their worst-case guess ("if everything went as
# poorly as it possibly could") averaged 48.6 days; 29.7% finished in the time they predicted; "people focus on plan-based scenarios
# rather than on relevant past experiences while generating their predictions" (Buehler, Griffin & Ross, Journal of Personality and
# Social Psychology 67(3), 1994, pp. 366-369; also Wikipedia, "Planning fallacy"; the term: Kahneman & Tversky 1979). The same paper's
# Study 2: jobs around the home (fix a bike, clean the flat) took 9.2 days against 5.0 planned (not said in the video: one source).
# Trading: after a loss you plan the way back from the same picture: three good trades, and you're even. For a strategy that wins
# 6 trades in 10 (wins and losses the same size, independent trades), three wins in a row comes 0.6^3 = 21.6% of the time, about
# 1 in 5, and from three trades down the way back takes 15 trades on average (Wald: 3 / (0.6 - 0.4)); odds.py, exact and simulated.
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 hooklab.py pick` printed FORMAT, OPEN and CTA_ARM for episode 47.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N"); the last card carries the closing line
OPEN = {"words": "whatif", "text": "captions", "picture": "action", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("How long would one flat-pack shelf take you? An hour?", ["flat-pack", "hour?"]),                       # 1  hook (words = whatif: starts with "How long"), said to you
 ("You plan your trades the same way.", ["trades", "same"]),                                              # 2  the turn: a jump to trading that makes no sense yet
 ("Here's why.", ["why."]),                                                                               # 3
 ("In one study, students planned thirty-four days for their thesis.", ["students", "thirty-four"]),      # 4  the reason behind the odd thing (Buehler et al. 1994: 33.9 days)
 ("It took fifty-six. Even their worst-case guess was too short, on average.", ["fifty-six.", "worst-case"]),   # 5  (55.5 days; worst case 48.6)
 ("We plan from the picture on the box.", ["picture", "box."]),                                           # 6  the mechanism: the best case, not past experience
 ("After a loss, you plan from that picture too: three good trades, and you're even.", ["loss,", "three", "even."]),   # 7  the same mechanism in trading
 ("But three wins in a row sounds easy.", ["three", "easy."]),                                            # 8  rehook: the thing that feels like proof and is not
 ("At six wins in ten, that happens about one time in five.", ["six", "five."]),                          # 9  the number that teaches (odds.py: 21.6%)
 ("On average, the way back takes fifteen trades.", ["fifteen"]),                                         # 10 (odds.py: 15)
 ("Nobody builds a shelf in three minutes.", ["three", "minutes."]),                                      # 11 the ending: back in the room, the same number on both sides
 ("But you'll plan to win it back in three trades.", ["three", "trades."]),                               # 12
 ("Maybe you're not behind. Maybe your plan was just the picture on the box.", ["behind.", "picture"]),     # 13 the line that is felt
]
PARAS = [[0], [1, 2], [3, 4], [5], [6], [7, 8], [9], [10, 11], [12]]   # sentence indices spoken in one breath
PAUSE = [0.24, 0.26, 0.24, 0.22, 0.26, 0.26, 0.3, 0.45, 0.0]           # silence after each paragraph (s); longer before the last line
TAIL = 2.6                                                             # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5, 6], "rehook": [7], "body2": [8, 9], "lesson": [10, 11, 12]}

# OPEN text = captions: no headline box; HOOK_SUB is the small chip at y 472 for the first seconds.
HOOK_SUB = "the flat-pack problem"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["You're not *behind*.", "Your plan was the picture on the box."]
LESSON_USE = "Before you plan the way back: how long did it take last time?"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
