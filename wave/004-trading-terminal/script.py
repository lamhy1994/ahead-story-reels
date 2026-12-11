# Wave 4: "Claude just killed the trading terminal" (11 Dec 2026). Format and rules: formats/wave/WAVE.md. Facts: sources.md.
# The thing killed: a terminal of 36 panels. The wishes: any chart on 13 timeframes, the order book 500 levels deep, the funding
# rate, open interest hour by hour, whether the crowd is long or short. The surprise: public market data needs no account.
# Each sentence: (spoken text, keywords shown in amber in the captions). [WORD](/phonemes/) forces how the voice says a word.

FORMAT = "wave"          # a skill-wave Reel (ai-reel-formula), not an episode: no hook lab, no lesson card
VOICE_WPM = 176          # these Reels are read fast (the references: about 190 to 240 words a minute); our voice stays clear up to about 180
KEYWORD = "TRADER"       # the comment keyword: capitals, 3-7 letters, said once, in the last sentence only

S = [
 ("Claude just killed the trading terminal.", ["killed", "terminal."]),                                                 # 1  hook: a terminal of 36 panels falls apart
 ("Thirty-six panels, gone. Now you just ask.", ["Thirty-six", "ask."]),                                                # 2  one question -> a market card
 ("A major exchange built this itself. Six live data feeds, one chat.", ["exchange", "Six", "one"]),                    # 3  what it is, how much
 ("One text, and it reads any chart, thirteen timeframes.", ["chart,", "thirteen"]),                                 # 4  wishes, each done with one text
 ("One text, and it reads the order book, five hundred levels deep.", ["order", "book,", "five", "hundred"]),           # 5
 ("One text, and you get the funding rate on any contract.", ["funding", "rate"]),                                      # 6
 ("One text, and you see open interest, hour by hour.", ["open", "interest,", "hour."]),                                # 7
 ("Is the crowd long or short? Just ask.", ["long", "short?"]),                                                         # 8
 ("But here's the craziest part.", ["craziest"]),                                                                       # 9  rehook
 ("You don't even need an account. You're on the couch, signed up for nothing, and live data lands in your chat.", ["account.", "couch,", "nothing,", "live"]),  # 10 the surprise
 ("No login. No API key. No dashboards.", ["login.", "key.", "dashboards."]),                                           # 11
 ("This used to take six monitors. Now it's one question.", ["six", "monitors.", "one", "question."]),              # 12
 ("Setup is one line. Paste it into Claude.", ["one", "line."]),                                                        # 13 setup
 ("Want it? Follow, comment [TRADER](/tɹˈAdəɹ/), and I'll send you the whole setup.", ["Follow,", "TRADER,", "send"]),  # 14 CTA, once
]
PARAS = [[0], [1], [2], [3], [4], [5], [6], [7], [8], [9], [10], [11], [12], [13]]       # sentence indices spoken in one breath
PAUSE = [0.14, 0.14, 0.12, 0.10, 0.10, 0.10, 0.12, 0.18, 0.12, 0.18, 0.14, 0.18, 0.14, 0.0]   # silence after each paragraph (s)
TAIL = 2.1                                                                                # seconds held after the last word: the reply has to be read
PARTS = {"hook": [0], "what": [1], "many": [2], "jobs": [3, 4, 5, 6, 7], "rehook": [8], "surprise": [9, 10], "honest": [11], "setup": [12], "cta": [13]}

# The headline on the first frame (also the cover): the hook sentence, one amber word.
HOOK = ["Claude just", "*killed*", "the terminal"]
SERIES = "Claude × Trading #4"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
