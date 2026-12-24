# Jackpot Sold Here  (episode 92, turn format, SKILL.md §0; theme luck, Keith's topic focus of 15 Dec 2026: something odd from ordinary life -> a jump to trading -> the logic that joins them -> an ending that is felt)
# Mechanism both halves share: learning from noise. A win that came out of a draw is read as a sign of where (or how much) to bet next,
# though the odds have not moved. In Texas, the week after a shop sold a large-prize Lotto winning ticket its lottery sales rose 12 to 38%,
# and some of the rise lasted up to 40 weeks, though selling a winner has no effect on the odds of any ticket it sells later (Guryan &
# Kearney, 'Gambling at Lucky Stores', AER 2008; NBER w11287). In India, oversubscribed IPO shares go to retail applicants by a computerised
# lottery (SEBI); of the 1.5 million investors in 54 such lotteries (2007-2012), those who happened to win shares that rose applied for more
# IPOs and traded about 7% more over the next six months: 'agents appear to misinterpret experienced luck as evidence of their own skill'
# (Anagol, Balasubramaniam & Ramadorai, 'Learning from noise', JFE 2021; VoxEU column).
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 ../../hooklab.py pick` printed these for episode 92.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N")
OPEN = {"words": "versus", "text": "word", "picture": "place", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("The shop that just sold a jackpot, or next door: where do you buy?", ["jackpot,", "next", "buy?"]),   # 1  hook (words = versus): two shops, pick one
 ("After one lucky trade, you pick that shop too.", ["lucky", "trade,", "shop"]),                         # 2  the turn: a jump to trading that makes no sense yet
 ("Here's why.", ["why."]),                                                                                # 3
 ("Both tickets have exactly the same odds.", ["exactly", "same", "odds."]),                              # 4  the real reason (Guryan & Kearney)
 ("But in Texas, that shop's sales jumped up to 38% the next week.", ["Texas,", "38%"]),                  # 5  the number: 12-38% the week after (AER 2008)
 ("As if luck stayed behind.", ["luck", "stayed"]),                                              # 6
 ("In India, new shares are often handed out by lottery.", ["India,", "shares", "lottery."]),             # 7  the same mechanism in trading (SEBI's IPO lottery)
 ("Get picked, see them jump, and you trade more.", ["picked,", "jump,", "more."]),                                       # 8  (Anagol et al.)
 ("It feels like proof you're good at this.", ["proof", "good"]),                                         # 9  rehook: the thing that feels like proof
 ("But researchers tracked one and a half million of them.", ["half", "million"]),                             # 10
 ("Winners traded more for six months: luck, mistaken for skill.", ["six", "luck,", "skill."]),           # 11 the number that teaches
 ("Nobody thinks the shop got good at lotteries. After one lucky trade, you think you did.", ["Nobody", "lotteries.", "you"]),   # 12 the ending: the same thing on both sides
 ("Maybe you weren't good that day. Maybe you were the lucky shop.", ["weren't", "lucky", "shop."]),                       # 13 the line that is felt
]
PARAS = [[0], [1, 2], [3], [4, 5], [6, 7], [8], [9, 10], [11], [12]]           # sentence indices spoken in one breath
PAUSE = [0.24, 0.26, 0.22, 0.26, 0.24, 0.24, 0.26, 0.45, 0.0]                  # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                                     # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5, 6, 7], "rehook": [8], "body2": [9, 10], "lesson": [11, 12]}

# Open and close loops (Keith, 11 Dec 2026, SKILL.md §0): for each sentence, what the viewer was wondering that it answers, and the
# new question it leaves (ending with ?). Only the last line opens nothing, and it closes the hook's question.
LOOPS = [
 ("", "which shop is luckier: the jackpot shop or next door?"),                                          # 1
 ("what has a lottery shop got to do with me?", "how do I pick the jackpot shop when I trade?"),          # 2
 ("do I really?", "why, then?"),                                                                         # 3
 ("which shop is luckier?", "then why does everyone queue at the jackpot shop?"),                         # 4
 ("does anyone really fall for it?", "why would they, if the odds are the same?"),                        # 5
 ("why would they?", "and what has that got to do with trading?"),                                        # 6
 ("what has it got to do with trading?", "what happens to the people who win that lottery?"),             # 7
 ("what happens to the winners?", "why do I trade more after a lucky win?"),                              # 8
 ("", "isn't a win proof that I'm good at this?"),                                                       # 9  rehook
 ("isn't it proof? did anyone check?", "what did they find?"),                                            # 10
 ("what did they find?", "so what do I have in common with the jackpot shop?"),                           # 11
 ("what do I have in common with the shop?", "so if it wasn't skill, what was it?"),                      # 12
 ("which shop is luckier? (the hook: neither, and the lucky one was you, once)", ""),                     # 13
]

# OPEN text = word (21 Dec 2026): one giant word in capitals on the first frame, gone when the first sentence ends.
HOOK = None
HOOK_SUB = None
WORD = "LUCKY?"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["You weren't *good* that day.", "You were the lucky shop."]
LESSON_USE = "Before you trade more: one lucky win, or a hundred trades?"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
