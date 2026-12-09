# Wave 2: "Claude just killed the bot builder" (9 Dec 2026). Format and rules: formats/wave/WAVE.md. Facts: sources.md.
# The thing killed: a bot builder's form with 20 settings. The wishes: a grid bot, a DCA bot on a schedule, a combo bot of up to
# ten coins, a stocks/gold/oil bot, stop by text. The surprise: you pick no setting, the exchange's own AI fills them in.
# Each sentence: (spoken text, keywords shown in amber in the captions). [WORD](/phonemes/) forces how the voice says a word.

FORMAT = "wave"          # a skill-wave Reel (ai-reel-formula), not an episode: no hook lab, no lesson card
VOICE_WPM = 176          # these Reels are read fast (the references: about 190 to 240 words a minute); our voice stays clear up to about 180
KEYWORD = "TRADER"       # the comment keyword: capitals, 3-7 letters, said once, in the last sentence only

S = [
 ("Claude just killed the [bot](/bˈɒt/) builder.", ["killed", "builder."]),                                                      # 1  hook: a wall of 20 settings falls apart
 ("Twenty settings, gone. Now you just text it.", ["Twenty", "text"]),                                   # 2  one text -> a bot preview
 ("A major exchange built this itself. Six kinds of [bot](/bˈɒt/), one chat.", ["exchange", "Six", "one"]),                      # 3  what it is, how much
 ("One text, and a grid [bot](/bˈɒt/) buys every dip and sells every bounce.", ["grid", "dip", "bounce."]),            # 4  wishes, each done with one text
 ("One text, and a [bot](/bˈɒt/) stacks your coin every hour, on schedule.", ["stacks", "hour,"]),                               # 5
 ("One text, and ten coins run as one basket that rebalances itself.", ["ten", "basket", "itself."]),            # 6
 ("[Stocks.](/stˈɒks/) Gold. Oil. All in one [bot](/bˈɒt/).", ["Stocks.", "Gold.", "Oil."]),                                                 # 7
 ("Had enough? Just text stop.", ["stop."]),                                                                           # 8
 ("But here's the craziest part.", ["craziest"]),                                                                      # 9  rehook
 ("You pick nothing. You're still waiting for your coffee, and the exchange's own AI has filled in every setting.", ["nothing.", "coffee,", "AI", "every"]),  # 10 the surprise
 ("No ranges. No math. No code.", ["ranges.", "math.", "code."]),                                                      # 11
 ("This used to be a form with twenty fields. Now it's one sentence.", ["twenty", "one", "sentence."]),                # 12
 ("Setup is one line. Paste it into Claude.", ["one", "line."]),                                                       # 13 setup
 ("Want it? Follow, comment [TRADER](/tɹˈAdəɹ/), and I'll send you the whole setup.", ["Follow,", "TRADER,", "send"]),  # 14 CTA, once
]
PARAS = [[0], [1], [2], [3], [4], [5], [6], [7], [8], [9], [10], [11], [12], [13]]       # sentence indices spoken in one breath
PAUSE = [0.14, 0.14, 0.12, 0.10, 0.10, 0.10, 0.12, 0.18, 0.12, 0.18, 0.14, 0.18, 0.14, 0.0]   # silence after each paragraph (s)
TAIL = 2.1                                                                                # seconds held after the last word: the reply has to be read
PARTS = {"hook": [0], "what": [1], "many": [2], "jobs": [3, 4, 5, 6, 7], "rehook": [8], "surprise": [9, 10], "honest": [11], "setup": [12], "cta": [13]}

# The headline on the first frame (also the cover): the hook sentence, one amber word.
HOOK = ["Claude just", "*killed*", "the bot builder"]
SERIES = "Claude × Trading #2"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
