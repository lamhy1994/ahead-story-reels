# Wave 3: "Claude just killed the price alert" (10 Dec 2026). Format and rules: formats/wave/WAVE.md. Facts: sources.md.
# The thing killed: a wall of 30 price alerts. The wishes: an exit under every trade, a target that sells, a trailing stop that
# follows the price, a buy order that waits for the dip, change it by text. The surprise: you stop watching; the exchange acts.
# Each sentence: (spoken text, keywords shown in amber in the captions). [WORD](/phonemes/) forces how the voice says a word.

FORMAT = "wave"          # a skill-wave Reel (ai-reel-formula), not an episode: no hook lab, no lesson card
VOICE_WPM = 176          # these Reels are read fast (the references: about 190 to 240 words a minute); our voice stays clear up to about 180
KEYWORD = "TRADER"       # the comment keyword: capitals, 3-7 letters, said once, in the last sentence only

S = [
 ("Claude just killed the price alert.", ["killed", "alert."]),                                                         # 1  hook: a wall of 30 alerts falls apart
 ("Thirty alerts, gone. Now you just text it.", ["Thirty", "text"]),                                                    # 2  one text -> an order preview
 ("A major exchange built this itself. Four smart orders, one chat.", ["exchange", "Four", "one"]),                     # 3  what it is, how much
 ("One text, and every trade gets an exit under it.", ["every", "exit"]),                                               # 4  wishes, each done with one text
 ("One text, and it sells when your target hits.", ["sells", "target"]),                                                # 5
 ("One text, and a trailing stop follows the price up, step by step.", ["trailing", "follows", "step."]),               # 6
 ("One text, and a buy order waits for the dip.", ["waits", "dip."]),                                                   # 7
 ("Changed your mind? Text the new number.", ["new", "number."]),                                                       # 8
 ("But here's the craziest part.", ["craziest"]),                                                                       # 9  rehook
 ("You stop watching. You're at dinner, phone face down, and the exchange itself pulls the trigger at your price.", ["stop", "dinner,", "exchange", "price."]),  # 10 the surprise
 ("No alerts. No charts. No screen time.", ["alerts.", "charts.", "time."]),                                            # 11
 ("This used to mean staring at a screen all night. Now it's one sentence.", ["night.", "one", "sentence."]),           # 12
 ("Setup is one line. Paste it into Claude.", ["one", "line."]),                                                        # 13 setup
 ("Want it? Follow, comment [TRADER](/tɹˈAdəɹ/), and I'll send you the whole setup.", ["Follow,", "TRADER,", "send"]),  # 14 CTA, once
]
PARAS = [[0], [1], [2], [3], [4], [5], [6], [7], [8], [9], [10], [11], [12], [13]]       # sentence indices spoken in one breath
PAUSE = [0.14, 0.14, 0.12, 0.10, 0.10, 0.10, 0.12, 0.18, 0.12, 0.18, 0.14, 0.18, 0.14, 0.0]   # silence after each paragraph (s)
TAIL = 2.1                                                                                # seconds held after the last word: the reply has to be read
PARTS = {"hook": [0], "what": [1], "many": [2], "jobs": [3, 4, 5, 6, 7], "rehook": [8], "surprise": [9, 10], "honest": [11], "setup": [12], "cta": [13]}

# The headline on the first frame (also the cover): the hook sentence, one amber word.
HOOK = ["Claude just", "*killed*", "the price alert"]
SERIES = "Claude × Trading #3"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
