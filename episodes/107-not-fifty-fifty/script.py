# Not Fifty-Fifty (episode 107, turn format, SKILL.md §0; theme luck)
# The everyday half: you flip a fair coin for chips, one chip a flip, with your one chip against a friend's nine, until one of you has
# all ten. Every flip is fifty-fifty, yet the one chip ends up with all ten only one time in ten: in a fair game your chance of taking
# everything is your share of the chips (gambler's ruin: Lehman, Leighton & Meyer, MIT, Theorem 20.1.1, Pr = n/T; Sigman, Columbia,
# P_i = i/N; exact and simulated in odds.py). Win the first flip and two against eight is still only one in five.
# The trading half: your account is that chip, a hundred dollars chasing a thousand. With no edge (a price with no trend, no fees) the
# account is a fair game too, so it reaches a thousand before zero one time in ten at best, and leverage changes only how fast it gets
# to a thousand or to zero, not how often (odds.py: 1x, 10x and 100x all about 10%; fees push it under).
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 ../../hooklab.py pick` printed these for episode 107.
FORMAT = "turn"
OPEN = {"words": "command", "text": "captions", "picture": "action", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("Don't call it fifty-fifty.", ["fifty-fifty."]),                                              # 0  hook: a command in the everyday moment (the coin is in the air)
 ("You do it every time you trade.", ["every", "trade."]),                                       # 1  the turn
 ("Here's why.", ["why."]),                                                                      # 2
 ("Your one chip against his nine, one chip a flip.", ["one", "nine,"]),                         # 3  the game
 ("Every flip is fifty-fifty.", ["Every", "fifty-fifty."]),                                      # 4
 ("But you take all ten just one time in ten.", ["all", "one"]),                                 # 5  the real reason, with its number
 ("Your chance is your share of the chips.", ["share"]),                                         # 6
 ("So win the first flip, and it feels like your night.", ["first", "night."]),                     # 7  rehook: the thing that feels like proof
 ("It isn't. Two against eight is one in five.", ["isn't.", "five."]),                           # 8
 ("Your account is that chip: a hundred, chasing a thousand.", ["account", "thousand."]),         # 9  the same game in trading
 ("With no edge, you get there one time in ten at best.", ["edge,", "ten"]),                     # 10 the number that teaches
 ("Leverage only gets you there, or to zero, faster.", ["Leverage", "faster."]),                 # 11
 ("Nobody calls one chip against nine fifty-fifty. Yet that's your hundred chasing a thousand.", ["Nobody", "hundred"]),   # 12 the same number on both sides
 ("Maybe you weren't unlucky. Maybe you were one chip against nine.", ["unlucky.", "nine."]),          # 13 the line that is felt
]
PARAS = [[0], [1, 2], [3], [4, 5], [6], [7], [8], [9], [10], [11], [12], [13]]     # sentence indices spoken in one breath
PAUSE = [0.24, 0.24, 0.22, 0.24, 0.26, 0.22, 0.26, 0.22, 0.24, 0.28, 0.42, 0.0]    # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                                          # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5, 6], "rehook": [7], "body2": [8, 9, 10, 11], "lesson": [12, 13]}

# Open and close loops (Keith, 11 Dec 2026, SKILL.md §0): what each line answers, and the new question it leaves.
LOOPS = [
 ("", "why shouldn't I call it fifty-fifty?"),                                             # 0
 ("who calls it fifty-fifty?", "what has a coin game got to do with my trades?"),          # 1
 ("do I really?", "why?"),                                                                 # 2
 ("what game is 'it'?", "who wins a game like that?"),                                     # 3
 ("is the coin fair?", "then why not call it fifty-fifty?"),                               # 4
 ("who wins?", "why only one in ten?"),                                                    # 5
 ("why one in ten?", "and if I start winning?"),                                           # 6
 ("what if I start winning?", "is it my night now?"),                                      # 7  rehook
 ("is it my night?", "so what is the chip when I trade?"),                                 # 8
 ("what is the chip when I trade?", "what are my odds of a thousand?"),                    # 9
 ("what are my odds of a thousand?", "can't leverage beat that?"),                          # 10
 ("can't leverage beat it?", "then why do I keep calling it fifty-fifty?"),                # 11
 ("why do I call it fifty-fifty?", "so was I just unlucky?"),                            # 12
 ("why shouldn't I call it fifty-fifty? (the hook)", ""),                                  # 13
]

# OPEN text = captions: no card; the first words show as captions from frame 0, HOOK_SUB as a small chip.
WORD = None
HOOK = None
HOOK_SUB = "a fair coin · one chip vs nine"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["You weren't *unlucky*.", "You were one chip against nine."]
LESSON_USE = "Check first: stake ÷ goal = your best odds with no edge."

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
