# Harder to Win  (episode 94, turn format, SKILL.md §0; theme luck, Keith's topic focus of 15 Dec 2026: something odd from ordinary life -> a jump to trading -> the logic that joins them -> an ending that is felt)
# Mechanism both halves share: the demand for a long shot follows the size of the prize, not the odds. In October 2015 Powerball
# stretched its jackpot odds from 1 in 175,223,510 to 1 in 292,201,338 "to build bigger jackpots" (AP, Feb 2016; CNN, Jan 2016;
# CNBC, Jan 2016): fewer winners, more rollovers, bigger jackpots; the biggest ever, $2.04 billion, came in November 2022 (still the
# record on 17 Dec 2026, PinkNews), and a $1.1 billion jackpot sold more than 111 million tickets against fewer than 6 million at the
# $20 million minimum, at the same odds (CNN, Sep 2025). The same people buy the same long shot in the stock market: in Taiwan,
# 2002-2009, trading in the stocks small investors favour fell 5.2-9.1% whenever the jackpot passed NT$500 million (about US$15 million),
# and the stocks institutions favour did not change (Gao & Lin, Review of Financial Studies 2015; Lin, HKU AsiaGlobal Online 2018);
# small trades fell with Powerball and Mega Millions jackpots in the US, and individual investors traded less in big-prize weeks in
# California and Germany (Dorn, Dorn & Sengmueller, Management Science 2015).
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 ../../hooklab.py pick` printed these for episode 94.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N")
OPEN = {"words": "record", "text": "captions", "picture": "action", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("The biggest lottery jackpot ever came after the lottery made winning harder, on purpose.", ["biggest", "harder,", "purpose."]),   # 1  hook (words = record)
 ("And in jackpot weeks, traders like you trade less.", ["jackpot", "less."]),                                     # 2  the turn: a jump to trading that makes no sense yet
 ("Here's why.", ["why."]),                                                                                          # 3
 ("Longer odds, one in 292 million, keep the jackpot rolling over.", ["292", "rolling"]),                         # 4  the real reason (Powerball, Oct 2015)
 ("And a billion-dollar jackpot sells eighteen times the tickets. Same odds.", ["eighteen", "Same"]),              # 5  (CNN 2025: 111 million against under 6 million)
 ("In Taiwan, on big-jackpot days, small investors' stocks traded up to nine percent less.", ["Taiwan,", "nine"]),  # 6  the same mechanism in trading (Gao & Lin 2015)
 ("But the stocks big funds favour didn't change at all.", ["funds", "all."]),                                      # 7  rehook: the part that opens the biggest question
 ("Because some of their trades and their tickets were buying the same thing: a dream.", ["same", "dream."]),       # 8  the reason
 ("Then the lottery offered a bigger one.", ["bigger"]),                                                                # 9
 ("Nobody buys a lottery ticket for the odds. Some trades are bought the same way.", ["odds.", "trades"]),          # 10 the ending: the same thing on both sides
 ("Maybe you weren't trading. Maybe you were buying tickets.", ["trading.", "tickets."]),                            # 11 the line that is felt
]
PARAS = [[0], [1, 2], [3], [4], [5], [6], [7, 8], [9], [10]]                     # sentence indices spoken in one breath
PAUSE = [0.24, 0.26, 0.2, 0.24, 0.24, 0.26, 0.24, 0.45, 0.0]                     # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                                       # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5], "rehook": [6], "body2": [7, 8], "lesson": [9, 10]}

# Open and close loops (Keith, 11 Dec 2026, SKILL.md §0): for each sentence, what the viewer was wondering that it answers, and the
# new question it leaves (ending with ?). Only the last line opens nothing, and it closes the hook's question.
LOOPS = [
 ("", "why would making it harder to win make the jackpot bigger?"),                                            # 1
 ("what has a lottery got to do with me?", "why would a jackpot make me trade less?"),                           # 2
 ("do I really trade less?", "why, then?"),                                                                     # 3
 ("how does making it harder make it bigger?", "but who keeps buying into odds that bad?"),                      # 4
 ("who keeps buying into odds that bad?", "so what are they paying for, if not the odds?"),                      # 5
 ("what has the lottery got to do with my trading?", "why would a lottery move the stock market?"),              # 6
 ("", "so who stopped trading, and why only them?"),                                                            # 7  rehook
 ("why only the small traders?", "and why would a dream leave the market in a jackpot week?"),                   # 8
 ("why would the dream leave the market?", "so what does that say about my trades?"),                            # 9
 ("what does that say about my trades?", "so what was I really doing?"),                                         # 10
 ("why would harder odds sell more? (the hook: people buy the dream, not the odds; and maybe so do you)", ""),   # 11
]

# OPEN text = captions: no card; the first sentence shows as word-by-word captions from frame 0, HOOK_SUB as a small chip.
HOOK = None
HOOK_SUB = "Powerball · $2.04 billion · Nov 2022"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["You weren't trading.", "You were buying *tickets*."]
LESSON_USE = "Before a trade, ask: am I buying the odds, or the dream?"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
