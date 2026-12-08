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
 ("Claude just killed the trading app.", ["killed", "app."]),                                                              # 1  hook (kill line): a wall of 40 buttons falls apart
 ("Forty buttons, gone. Now you just text it, like a friend.", ["Forty", "text", "friend."]),                              # 2  what replaces it: one text -> an order card
 ("A major exchange built this itself, and it's open source.", ["exchange", "open", "source."]),                           # 3  what it is (never "official" or "free")
 ("And it's not one trick. It's fifteen modules, and each does a different job.", ["fifteen", "different"]),               # 4  not one, N
 ("Too lazy to check the price? Just ask.", ["lazy", "ask."]),                                                             # 5  job 1, told as a problem solved
 ("Scared of a crash while you sleep? Tell it where to get you out.", ["crash", "sleep?", "out."]),                        # 6  job 2
 ("Want a grid bot? One sentence. No code.", ["grid", "No", "code."]),                                                     # 7  job 3
 ("But here's the craziest part.", ["craziest"]),                                                                          # 8  rehook
 ("The exchange locks your AI in its own account, capped at five thousand dollars by default.", ["locks", "five", "thousand"]),  # 9  the surprise
 ("It can't raise that limit. Only you can.", ["can't", "you"]),                                                           # 10
 ("And before any real order, it has to ask. You type [CONFIRM](/kənfˈɜɹm/).", ["real", "CONFIRM."]),                      # 11
 ("It won't predict the market. It just does the boring part for you.", ["won't", "boring"]),                              # 12 how it works, told as a benefit
 ("Setup is one line. Paste it into Claude.", ["one", "line."]),                                                           # 13 setup
 ("Want it? Follow, comment [TRADER](/tɹˈAdəɹ/), and I'll send you the whole setup.", ["Follow,", "TRADER,", "send"]),     # 14 CTA, once
]
PARAS = [[0], [1], [2], [3], [4], [5], [6], [7], [8], [9], [10], [11], [12], [13]]       # sentence indices spoken in one breath
PAUSE = [0.14, 0.14, 0.12, 0.12, 0.14, 0.14, 0.18, 0.12, 0.16, 0.20, 0.20, 0.20, 0.14, 0.0]   # silence after each paragraph (s)
TAIL = 2.1                                                                                # seconds held after the last word: the reply has to be read
PARTS = {"hook": [0], "what": [1, 2], "many": [3], "jobs": [4, 5, 6], "rehook": [7], "surprise": [8, 9, 10], "honest": [11], "setup": [12], "cta": [13]}

# The headline on the first frame (also the cover): the hook sentence, one amber word.
HOOK = ["Claude just", "*killed*", "the trading app"]
SERIES = "Claude × Trading #1"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
