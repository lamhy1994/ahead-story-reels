# Wave 5: "Gold on a Sunday, by text?" (11 Dec 2026). The first wave video written as open and close loops (Keith, 11 Dec 2026:
# "use this strategy please", about @seo.bros's Reel Dgv6I7KR4gw; WAVE.md). Every line answers what the viewer was just wondering
# and leaves a new question; the wishes (gold, oil, stocks, say a name and it finds the contract) come inside that chain.
# Facts: sources.md. Each sentence: (spoken text, keywords shown in amber in the captions). [WORD](/phonemes/) forces a pronunciation.

FORMAT = "wave"          # a skill-wave Reel, not an episode: no hook lab, no lesson card
VOICE_WPM = 156          # short questions and answers need their beat: the voice at 1.2 (the list videos ran 176 at 1.22)
KEYWORD = "TRADER"       # the comment keyword: capitals, 3-7 letters, said once, in the last sentence only

S = [
 ("It's Sunday, and you just traded gold.", ["Sunday,", "gold."]),                                                  # 1  hook: a lock screen, Claude's note "gold long opened"
 ("From bed, with one text.", ["bed,", "one", "text."]),                                                             # 2  the chat: the text, then the order card
 ("Not to a broker. To Claude.", ["broker.", "Claude."]),                                                            # 3  BROKER struck out, Claude's face
 ("A major exchange wrote Claude a trading skill. Fifteen modules.", ["exchange", "skill.", "Fifteen"]),             # 4  the skill card, then 15 module chips
 ("Its gold contract runs twenty-four seven. Sundays too.", ["gold", "twenty-four", "Sundays"]),                     # 5  the week board: gold, all seven days
 ("Oil? Same. Even stocks, while Wall Street sleeps.", ["Oil?", "stocks,", "sleeps."]),                               # 6  oil and stocks join; Wall Street greys out at the weekend
 ("You don't even need the symbol. Say gold, and it finds it.", ["symbol.", "gold,", "finds"]),                      # 7  "gold" typed, the finder lands on the gold contract
 ("But here's the strangest part.", ["strangest"]),                                                                  # 8  rehook
 ("Monday morning, the opening bell rings. And you were already in.", ["Monday", "bell", "already", "in."]),          # 9  the surprise: a timeline, your dot on Sunday, the bell on Monday
 ("This used to take a broker and office hours. Now it takes one sentence.", ["broker", "hours.", "one", "sentence."]),  # 10 before and now
 ("Setup is one line. Paste it into Claude.", ["one", "line."]),                                                     # 11 setup
 ("Want it? Follow, comment [TRADER](/tɹˈAdəɹ/), and I'll send you the whole setup.", ["Follow,", "TRADER,", "send"]),  # 12 CTA, once
]
PARAS = [[0], [1], [2], [3], [4], [5], [6], [7], [8], [9], [10], [11]]       # sentence indices spoken in one breath
PAUSE = [0.22, 0.20, 0.20, 0.18, 0.18, 0.18, 0.20, 0.16, 0.24, 0.18, 0.16, 0.0]   # silence after each paragraph (s): a beat after each question is raised
TAIL = 2.1                                                                   # seconds held after the last word: the reply has to be read
PARTS = {"hook": [0], "chain": [1, 2, 3, 4, 5, 6], "rehook": [7], "surprise": [8], "honest": [9], "setup": [10], "cta": [11]}

# Open and close loops (WAVE.md): for each sentence, what the viewer was wondering that it answers, and the new question it leaves.
LOOPS = [
 ("", "gold, on a Sunday? how?"),                                                    # 1
 ("how?", "a text? to who?"),                                                        # 2
 ("to who?", "Claude can trade?"),                                                   # 3
 ("how can Claude trade?", "but what's even open on a Sunday?"),                     # 4
 ("what's open on a Sunday?", "only gold?"),                                         # 5
 ("only gold?", "how would I know which one to pick?"),                              # 6
 ("which one do I pick?", "is that all it does?"),                                   # 7
 ("is that all?", "what could be stranger than that?"),                              # 8  rehook
 ("what's stranger? (and the hook: why trade on a Sunday)", "how hard was that to set up?"),   # 9
 ("how hard was it?", "which sentence?"),                                            # 10
 ("which sentence?", "which line?"),                                                 # 11
 ("which line? (the setup comes to you)", ""),                                       # 12
]

# The headline on the first frame (also the cover): the hook as a question, one amber word.
HOOK = ["Gold on a", "*Sunday*", "by text?"]
SERIES = "Claude × Trading #5"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
