# Red Is Due  (episode 73, turn format, SKILL.md §0; theme luck, Keith's topic focus of 15 Dec 2026: something odd from ordinary life -> a jump to trading -> the logic that joins them -> an ending that is felt)
# Mechanism both halves share: independence. A roulette wheel has no memory, so after a run of blacks the next spin is still about
# fifty-fifty (18/37 red on a single-zero wheel); a price with no trend has no memory either, so after five down days day six is still
# a coin flip. A run feels like a spring being pressed (the gambler's fallacy), but runs are common: on 18 Aug 1913 a Monte Carlo wheel
# landed on black 26 times in a row while the crowd kept betting red (IFLScience 2026, after BBC Future; Gizmodo 2014), and a price that
# goes up or down at fifty-fifty falls five days running about six times a year (odds.py: 5.7 runs of 5+ down days in 365 days).
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 ../../hooklab.py pick` printed these for episode 73.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N")
OPEN = {"words": "quote", "text": "captions", "picture": "action", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("“Red is due,” says the whole table, after five blacks in a row.", ["due,”", "five", "blacks"]),          # 1  hook (words = quote): the saying at the roulette table
 ("You think it too, when the market falls five days running.", ["too,", "market", "running."]),           # 2  the turn: a jump to trading that makes no sense yet
 ("Here's the problem.", ["problem."]),                                                                    # 3
 ("In 1913, a Monte Carlo wheel hit black 26 times in a row.", ["1913,", "black", "26"]),                 # 4  the dated case (18 Aug 1913: IFLScience, Gizmodo)
 ("The crowd kept betting red, sure it was due.", ["red,", "due."]),                                      # 5  what the crowd did
 ("But a wheel has no memory: red was never more likely.", ["memory:", "never"]),                         # 6  the real reason: independence (18/37 red, every spin)
 ("A price with no trend has no memory either.", ["price", "memory"]),                                     # 7  the same mechanism in trading
 ("But five down days feel like a bounce is coming.", ["down", "bounce"]),                                 # 8  rehook: the thing that feels like proof and is not
 ("A price like that falls five days running about six times a year.", ["six", "year."]),                 # 9  the number that teaches (odds.py: 5.7 a year)
 ("Day six still goes either way.", ["six", "either"]),                                                    # 10 the payoff: no memory
 ("After five blacks, the wheel owes you nothing. After five down days, neither does the chart.", ["nothing.", "neither", "chart."]),   # 11 the ending: the same number on both sides
 ("Maybe nothing is due. Maybe you're the only one keeping count.", ["due.", "count."]),                   # 12 the line that is felt
]
PARAS = [[0], [1, 2], [3, 4], [5], [6, 7], [8, 9], [10], [11]]       # sentence indices spoken in one breath
PAUSE = [0.24, 0.26, 0.24, 0.26, 0.26, 0.26, 0.45, 0.0]             # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                            # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5, 6], "rehook": [7], "body2": [8, 9], "lesson": [10, 11]}

# Open and close loops (Keith, 11 Dec 2026, SKILL.md §0): for each sentence, what the viewer was wondering that it answers, and the
# new question it leaves (ending with ?). Only the last line opens nothing, and it closes the hook's question.
LOOPS = [
 ("", "is red really due?"),                                                              # 1
 ("what has roulette got to do with me?", "so is a bounce due?"),                        # 2
 ("is it?", "what problem?"),                                                             # 3
 ("what's the problem with 'due'?", "twenty-six? what did the crowd do?"),               # 4
 ("what did they do?", "was red ever due?"),                                              # 5
 ("was it due?", "and the market?"),                                                      # 6
 ("what about the market?", "then why does it feel due?"),                                # 7
 ("why does it feel due?", "aren't five down days rare?"),                                # 8  rehook
 ("are they rare?", "so what comes after the fifth?"),                                    # 9
 ("what comes after?", "so does anything owe me a bounce?"),                              # 10
 ("does anything owe me?", "then why does it feel so due?"),                              # 11
 ("is red really due? (the hook: nothing is due)", ""),                                   # 12
]

# No banner (OPEN text = captions): the first words show as captions from frame 0; HOOK_SUB is a small chip at y 472.
HOOK = None
HOOK_SUB = "the gambler's fallacy"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["Nothing is *due*.", "You're the only one keeping count."]
LESSON_USE = "Before it feels due: what changed, besides the streak?"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
