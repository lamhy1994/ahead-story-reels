# Just in Case  (episode 88, turn format, SKILL.md §0; theme luck, Keith's topic focus of 15 Dec 2026: something odd from ordinary life -> a jump to trading -> the logic that joins them -> an ending that is felt)
# Mechanism both halves share: anticipated regret, fed by feedback. You buy a ticket you know won't win because, if your numbers came up,
# you'd find out (Van Boven, CU Boulder 2024: people imagine they would have won and feel regret, so they play). One Dutch lottery makes the
# feedback certain: your postcode, about twenty homes, is the ticket (Kuhn, Kooreman, Soetevent & Kapteyn, NBER w14035), and the fear of
# watching your street win helps sell it, unlike a lottery whose non-players never learn the result (Zeelenberg & Pieters, OBHDP 2004, via
# Gee 2010 and Araujo, Imas & Wilson 2024). Every coin you skip has a chart, so in trading you always find out; and on a list of twenty
# coins moving by pure chance, most weeks one is up ten percent (odds.py), so the pull to buy comes whether or not anything is there.
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 ../../hooklab.py pick` printed these for episode 88.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N")
OPEN = {"words": "quote", "text": "word", "picture": "action", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("“Just in case,” you say, buying a lottery ticket you know won't win.", ["case,”", "lottery", "won't"]),   # 1  hook (words = quote): the line, then who says it
 ("You buy crypto the same way. Here's why.", ["crypto", "same"]),                                          # 2  the turn: a jump to money that makes no sense yet
 ("It's not the odds. If your numbers came up, you'd know.", ["odds.", "know."]),                           # 3  the real reason: anticipated regret needs feedback
 ("In one Dutch lottery, your postcode is your ticket: about twenty homes.", ["postcode", "twenty"]),         # 4  its number (Kuhn et al.: about 19 households a postcode)
 ("Skip it, and you'd watch your street win.", ["watch", "street"]),                                        # 5
 ("Researchers found that fear helps sell it.", ["fear", "sell"]),                                          # 6  Zeelenberg & Pieters 2004
 ("But in trading, you always find out.", ["always"]),                                                      # 7  rehook: the biggest question
 ("Every coin you skip has a chart. When it jumps, it feels like proof.", ["chart.", "proof."]),            # 8  the same mechanism in trading
 ("But with twenty coins moving by pure chance, most weeks one is up ten percent.", ["chance,", "ten"]),     # 9  the number that teaches (odds.py)
 ("So twenty homes got you to buy one ticket. Twenty coins will sell you anything.", ["homes", "anything."]),   # 10 the ending: the same number on both sides (twenty), back on the street
 ("Maybe you don't want the coin. Maybe you just can't watch it win without you.", ["coin.", "without"]),   # 11 the line that is felt
]
PARAS = [[0], [1], [2], [3], [4, 5], [6], [7], [8], [9], [10]]              # sentence indices spoken in one breath
PAUSE = [0.24, 0.26, 0.24, 0.22, 0.26, 0.22, 0.24, 0.26, 0.45, 0.0]         # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                                  # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1], "body1": [2, 3, 4, 5], "rehook": [6], "body2": [7, 8], "lesson": [9, 10]}

# Open and close loops (Keith, 11 Dec 2026, SKILL.md §0): for each sentence, what the viewer was wondering that it answers, and the
# new question it leaves (ending with ?). Only the last line opens nothing, and it closes the hook's question.
LOOPS = [
 ("", "why buy a ticket you know won't win?"),                                                          # 1
 ("what has a lottery ticket got to do with me?", "I buy crypto like a lottery ticket? how?"),             # 2
 ("why buy a ticket you know won't win?", "why would knowing matter that much?"),                         # 3
 ("does knowing really change what people do?", "your postcode is the ticket? what if you skip it?"),     # 4
 ("what if you skip it?", "and does that fear really sell tickets?"),                                     # 5
 ("does that fear really sell tickets?", "so what has that got to do with my crypto?"),                   # 6
 ("", "I always find out what? and what does that do to me?"),                                            # 7  rehook
 ("what do I always find out?", "it jumped without me: isn't that proof I should be in?"),                # 8
 ("isn't that proof I should be in?", "if it's just chance, why do I still want to buy?"),                # 9
 ("why do I still want to buy?", "so what am I really buying?"),                                          # 10
 ("why buy a ticket you know won't win? (the hook: you can't watch it win without you)", ""),            # 11
]

# No banner and no hook card (OPEN text = word): one giant word on the first frame, the first words as captions under it from frame 0.
HOOK = None
HOOK_SUB = ""
WORD = "FOMO?"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["You don't want the *coin*.", "You can't watch it win without you."]
LESSON_USE = "Before you buy: would you, if you'd never see its price again?"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
