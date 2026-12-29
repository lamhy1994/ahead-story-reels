# Still No Six  (episode 109, turn format, theme luck; SKILL.md §0)
# Everyday half: game night, everyone else's pieces are out on the Ludo board and you still can't throw the six you need to start.
# Trading half: walking away from a strategy that wins one trade in six after ten losing trades.
# Mechanism both share: waiting for a rare success with a fixed chance each try (the geometric distribution): long dry spells are normal,
# and the wait so far does not change the next try. Numbers: odds.py (exact).
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

FORMAT = "turn"
OPEN = {"words": "scene", "text": "word", "picture": "place", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("Game night, and you still can't throw a six.", ["still", "six."]),                                                       # 1  hook (scene): the moment, no figure
 ("Your trading strategy is stuck in the same corner.", ["trading", "corner."]),                                             # 2  the turn: makes no sense yet
 ("Here's why.", ["why."]),                                                                                                  # 3
 ("A six comes once every six throws, on average.", ["once", "average."]),                                                   # 4  the reason, one number
 ("But at a table of four, someone throws ten times without a six in half the games.", ["ten", "half"]),                    # 5  long waits are normal (odds.py: 50.6%)
 ("Now picture a trading strategy that wins one trade in six, and lives off the big wins.", ["one", "six,", "big"]),         # 6  the same mechanism in trading (an example)
 ("So a run of ten losses feels like proof it's broken.", ["ten", "proof"]),                                                 # 7  rehook
 ("It isn't. Over a hundred trades, that happens to it 98% of the time.", ["isn't.", "98%"]),                             # 8  the number that teaches (odds.py: 98.0%)
 ("You'll throw ten times for a six and never leave the table.", ["ten", "table."]),                                        # 9  the same number on both sides ...
 ("But after ten losing trades, you walk away.", ["ten", "walk"]),                                                           # 10 ... the trade
 ("Maybe you were never cursed. Maybe you just walked away before your six.", ["cursed.", "six."]),                          # 11 the line that is felt
]
PARAS = [[0], [1], [2, 3], [4], [5], [6], [7], [8, 9], [10]]
PAUSE = [0.22, 0.24, 0.22, 0.26, 0.26, 0.24, 0.28, 0.45, 0.0]
TAIL = 3.6
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5], "rehook": [6], "body2": [7], "lesson": [8, 9, 10]}

LOOPS = [
 ("", "why can't I throw a six? am I cursed?"),                                         # 1
 ("what has this got to do with me?", "how is my strategy stuck?"),                      # 2
 ("stuck how?", "why, then?"),                                                           # 3
 ("why can't I throw one?", "then why am I still waiting?"),                             # 4
 ("why am I still waiting?", "so what has that got to do with trading?"),                # 5
 ("what has it got to do with trading?", "so what happens to a strategy like that?"),    # 6
 ("what happens to it?", "isn't ten in a row proof?"),                                   # 7  rehook
 ("isn't it proof?", "so why do I give up on it?"),                                      # 8
 ("why do I give up?", "and with a strategy?"),                                         # 9
 ("and with a strategy?", "so was I just unlucky?"),                                     # 10
 ("am I cursed? (the hook)", ""),                                                        # 11
]

HOOK = ["Still no *six*", "on game night"]
HOOK_SUB = "waiting for a six"
WORD = "CURSED?"

LESSON_LABEL = "Maybe"
LESSON = ["You were never *cursed*.", "You left before your six."]
LESSON_USE = "Before you quit: is this dry spell normal for its win rate?"
POINTER = ("Run your own numbers", "tap @ahead.learn ↙ then the link")

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
