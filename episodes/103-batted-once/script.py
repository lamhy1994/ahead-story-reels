# Batted Once (episode 103, turn format, SKILL.md §0; theme luck)
# The everyday half: cricket's greatest batsman needed four runs in his last Test innings to average 100 and was out for 0 (99.94 from
# 80 innings), yet two men have better Test averages because they batted only twice and once (144.00, 112.00).
# The trading half: a list of traders sorted by win rate puts the shortest records on top (de Moivre's equation; odds.py).
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 ../../hooklab.py pick` printed these for episode 103 (the first episode with words = climax, added 28 Dec 2026).
FORMAT = "turn"
OPEN = {"words": "climax", "text": "word", "picture": "place", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("Cricket's greatest needs four to average a hundred, and the ball's in the air.", ["four", "hundred,", "air."]),              # 1  hook (climax): the result held back
 ("He's out for zero.", ["zero."]),                                                                                               # 2  the result
 ("But two men beat his average, and you copy them when you trade.", ["two", "copy", "trade."]),                                # 3  the turn: makes no sense yet
 ("Here's why.", ["why."]),                                                                                                       # 4
 ("He batted eighty times. They batted once and twice.", ["eighty", "once", "twice."]),                                         # 5  the reason, with one number
 ("The fewer the tries, the wilder the average.", ["fewer", "wilder"]),                                                          # 6  the rule (de Moivre)
 ("Now sort traders by win rate, and guess who's on top.", ["win", "rate,", "top."]),                                           # 7  rehook
 ("The shortest records, because five coin flips are perfect one time in thirty-two.", ["shortest", "perfect", "thirty-two."]),   # 8
 ("Over a thousand trades, a coin almost never beats fifty-five percent.", ["thousand", "never", "fifty-five"]),                # 9  the number that teaches
 ("Nobody crowns a batsman after five innings. But you'll copy a trader after five trades.", ["five", "innings.", "trades."]),   # 10 the same number on both sides
 ("Maybe the best record on your list isn't the best trader. Maybe it's just the shortest.", ["best", "shortest."]),            # 11 the line that is felt
]
PARAS = [[0], [1], [2, 3], [4, 5], [6], [7, 8], [9], [10]]            # sentence indices spoken in one breath
PAUSE = [0.24, 0.22, 0.26, 0.26, 0.24, 0.28, 0.42, 0.0]               # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                            # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5], "rehook": [6], "body2": [7, 8], "lesson": [9, 10]}

# Open and close loops (Keith, 11 Dec 2026, SKILL.md §0): what each line answers, and the new question it leaves.
LOOPS = [
 ("", "does he make it?"),                                                                   # 1
 ("does he make it?", "so is he still the best?"),                                           # 2
 ("is he still the best?", "who beat him, and why would I copy them?"),                      # 3
 ("why would I copy them?", "why, then?"),                                                   # 4
 ("who beat him?", "how can one innings beat eighty?"),                                      # 5
 ("how can one innings beat eighty?", "and what does that do to a list of traders?"),        # 6
 ("what does that do to traders?", "who is on top?"),                                        # 7  rehook
 ("who is on top?", "and over a long record?"),                                              # 8
 ("and over a long record?", "so what does that mean for me?"),                              # 9
 ("what does it mean for me?", "then what is the top of my list?"),                          # 10
 ("is the best record the best player? (the hook)", ""),                                     # 11
]

# OPEN text = word: one giant word on the first frame, gone when the first sentence ends (it names the hook's tension).
WORD = "100?"
HOOK = ["Four runs", "from *100*"]
HOOK_SUB = "The Oval · 14 Aug 1948"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["The best record isn't the best trader.", "It's just the *shortest*."]
LESSON_USE = "Before you copy a win rate: out of how many trades?"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
