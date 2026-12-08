# Special 001: "Claude just killed the trading app"  (8 Dec 2026; version 3 after Keith: bolder, more imagination, sell the convenience)
# Keith, 8 Dec 2026, with two Reels (instagram.com/reel/DgqOLVaod7E and /DgqmslBNvn7, two creators reading almost the same script
# about a US-stocks "Trader skill"): "Use this present formula and hook cta to make our own video, but change abit he is selling
# course I'm crypto affiliate".
# The formula (README.md has the beat-by-beat table): "Claude just killed ___" -> what you can now do -> what it is ->
# "it's not one, it's N" -> three jobs, one line each -> "the craziest part is ..." -> how to set it up -> follow + comment KEYWORD.
# Our subject is different and true for a crypto exchange: the exchange's own open-source skill for AI assistants and its
# AI Subaccount (sources.md). The video never says or shows the exchange's name (ai-reel-formula §0): the name is on the guide page.
# Each sentence: (spoken text, keywords shown in amber in the captions). [WORD](/phonemes/) forces how the voice says a word.

FORMAT = "wave"          # a skill-wave Reel (ai-reel-formula), not an episode: no hook lab, no lesson card
VOICE_WPM = 176          # these Reels are read fast (the references: about 190 to 240 words a minute); our voice stays clear up to about 180
KEYWORD = "TRADER"       # the comment keyword: capitals, 3-7 letters, said once, in the last sentence only

S = [
 ("Claude just killed the trading app.", ["killed", "app."]),                                                        # 1  hook: a wall of 40 buttons falls apart
 ("Forty buttons, gone. Now you just text it, like a friend.", ["Forty", "text", "friend."]),                        # 2  one text -> an order card
 ("A major exchange built this itself. Fifteen modules, one chat.", ["exchange", "Fifteen", "one"]),                 # 3  what it is, how much
 ("One text, and it scans the whole market for you.", ["One", "whole", "market"]),                                   # 4  wishes, each done with one text
 ("One text, and a bot trades every dip and every pump, around the clock.", ["bot", "every", "clock."]),             # 5
 ("One text, and you're copying one of the top pros.", ["copying", "top"]),                                                 # 6
 ("Gold. Oil. Even stocks. Same chat.", ["Gold.", "Oil.", "stocks."]),                                               # 7
 ("Idle coins? Tell it to put them to work.", ["Idle", "work."]),                                                    # 8
 ("But here's the craziest part.", ["craziest"]),                                                                    # 9  rehook
 ("It never sleeps. At three in the morning, your bots are still trading while you snore.", ["never", "three", "snore."]),  # 10 the surprise
 ("No charts. No code. No finance degree.", ["charts.", "code.", "degree."]),                                        # 11
 ("This used to take a developer. Now it takes one sentence.", ["developer.", "one", "sentence."]),                  # 12
 ("Setup is one line. Paste it into Claude.", ["one", "line."]),                                                     # 13 setup
 ("Want it? Follow, comment [TRADER](/tɹˈAdəɹ/), and I'll send you the whole setup.", ["Follow,", "TRADER,", "send"]),  # 14 CTA, once
]
PARAS = [[0], [1], [2], [3], [4], [5], [6], [7], [8], [9], [10], [11], [12], [13]]       # sentence indices spoken in one breath
PAUSE = [0.14, 0.14, 0.12, 0.10, 0.10, 0.10, 0.12, 0.18, 0.12, 0.18, 0.14, 0.18, 0.14, 0.0]   # silence after each paragraph (s)
TAIL = 2.1                                                                                # seconds held after the last word: the reply has to be read
PARTS = {"hook": [0], "what": [1], "many": [2], "jobs": [3, 4, 5, 6, 7], "rehook": [8], "surprise": [9, 10], "honest": [11], "setup": [12], "cta": [13]}

# The headline on the first frame (also the cover): the hook sentence, one amber word.
HOOK = ["Claude just", "*killed*", "the trading app"]
SERIES = "Claude × Trading #1"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
