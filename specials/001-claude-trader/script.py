# Special 001: "Claude just killed the trading bot"  (8 Dec 2026)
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
 ("Claude just killed the trading bot.", ["killed", "bot."]),                                                             # 1  hook (kill line)
 ("A major exchange now lets it trade crypto from one plain sentence.", ["exchange", "one", "sentence."]),                # 2  what is true behind the hook
 ("It's the exchange's own skill, and it's open source.", ["own", "open", "source."]),                                     # 3  what it is (never "official" or "free": ai-reel-formula §0)
 ("And it's not one tool. It's fifteen modules, and each does a different job.", ["fifteen", "different"]),                # 4  not one, N
 ("One reads live prices and funding rates.", ["prices", "funding"]),                                                      # 5  job 1
 ("Another opens a long or a short, with your stop and your target.", ["long", "short,", "target."]),                      # 6  job 2
 ("Another sets up grid bots.", ["grid", "bots."]),                                                                        # 7  job 3
 ("You just say what you want.", ["say"]),                                                                                 # 8  the point of the three
 ("But the craziest part is the account.", ["craziest", "account."]),                                                      # 9  rehook
 ("The exchange gives your AI its own sub-account, capped at five thousand dollars by default.", ["own", "five", "thousand"]),   # 10 the surprise
 ("And the AI can't raise that limit. Only you can.", ["can't", "you"]),                                                   # 11
 ("And before any real order, it asks you to type [CONFIRM](/kənfˈɜɹm/).", ["real", "CONFIRM."]),                          # 12
 ("It follows your orders. It can't see the future.", ["orders.", "future."]),                                             # 13 the honest line, told as how it works
 ("To set it up, paste one line into Claude.", ["one", "line"]),                                                           # 14 setup
 ("Want the full setup? Follow, then comment [TRADER](/tɹˈAdəɹ/), and I'll send it over.", ["Follow,", "TRADER,", "send"]),  # 15 CTA, once
]
PARAS = [[0], [1], [2], [3], [4, 5, 6], [7], [8], [9], [10], [11], [12], [13], [14]]      # sentence indices spoken in one breath
PAUSE = [0.16, 0.14, 0.12, 0.12, 0.14, 0.20, 0.12, 0.12, 0.20, 0.20, 0.20, 0.14, 0.0]     # silence after each paragraph (s)
TAIL = 2.1                                                                                # seconds held after the last word: the reply has to be read
PARTS = {"hook": [0], "what": [1, 2], "many": [3], "jobs": [4, 5, 6, 7], "rehook": [8], "surprise": [9, 10, 11], "honest": [12], "setup": [13], "cta": [14]}

# The headline on the first frame (also the cover): the hook sentence, one amber word.
HOOK = ["Claude just", "*killed*", "the trading bot"]
SERIES = "Claude × Trading #1"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
