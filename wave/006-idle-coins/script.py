# Wave 6: "Your coins moved on their own?" (13 Dec 2026). The second wave video written as open and close loops (WAVE.md).
# Topic "the savings spreadsheet": one text to Claude turns on auto savings; idle coins then move into flexible savings by themselves,
# every day. Every line answers what the viewer was just wondering and leaves a new question.
# Facts: sources.md. Each sentence: (spoken text, keywords shown in amber in the captions). [WORD](/phonemes/) forces a pronunciation.

FORMAT = "wave"          # a skill-wave Reel, not an episode: no hook lab, no lesson card
VOICE_WPM = 156
KEYWORD = "TRADER"       # the comment keyword: capitals, 3-7 letters, said once, in the last sentence only

S = [
 ("Your idle coins just moved. You never touched them.", ["idle", "moved.", "never"]),                  # 1  hook: a lock screen, a note "Idle USDT moved in"
 ("Nobody moved them. They go into savings every day, at the same hour.", ["Nobody", "savings", "every", "day,"]),                         # 2  a week of days, a coin drops in each at the same hour
 ("Because once, you sent one text. To Claude.", ["one", "text.", "Claude."]),                                         # 3  the chat: the text, then the setting card
 ("A major exchange wrote Claude a trading skill. Savings is one of its fifteen modules.", ["exchange", "skill.", "fifteen"]),   # 4  the skill card, 15 chips, "earn" lit
 ("And in savings, the yield is counted every hour.", ["yield", "every", "hour."]),                                          # 5  a 24-hour dial, one tick per hour
 ("Locked? No. There's no lock-up.", ["Locked?", "No.", "lock-up."]),                                                  # 6  LOCKED? struck out, a padlock opens
 ("Want them back? Text: take it out.", ["back?", "take", "out."]),                                                    # 7  a bubble "take it out", a card "back in your account"
 ("But here's the strangest part.", ["strangest"]),                                                                    # 8  rehook
 ("Tomorrow's idle coins go in too. You never ask again.", ["Tomorrow's", "too.", "never"]),                           # 9  the surprise: three days, each day's coins go in, the chat stays empty
 ("This used to be a spreadsheet and a reminder. Now it's one sentence.", ["spreadsheet", "reminder.", "one", "sentence."]),   # 10 before and now
 ("Setup is one line. Paste it into Claude.", ["one", "line."]),                                                       # 11 setup
 ("Want it? Follow, comment [TRADER](/tɹˈAdəɹ/), and I'll send you the whole setup.", ["Follow,", "TRADER,", "send"]),   # 12 CTA, once
]
PARAS = [[0], [1], [2], [3], [4], [5], [6], [7], [8], [9], [10], [11]]
PAUSE = [0.22, 0.20, 0.20, 0.18, 0.20, 0.18, 0.20, 0.16, 0.24, 0.18, 0.16, 0.0]
TAIL = 2.1
PARTS = {"hook": [0], "chain": [1, 2, 3, 4, 5, 6], "rehook": [7], "surprise": [8], "honest": [9], "setup": [10], "cta": [11]}

LOOPS = [
 ("", "they moved? who moved them?"),                                                # 1
 ("who moved them?", "every day? why does that happen?"),                            # 2
 ("why does it happen?", "Claude can do that?"),                                     # 3
 ("how can Claude do that?", "and what happens to coins in savings?"),               # 4
 ("what happens in there?", "so are my coins locked up?"),                           # 5
 ("are they locked?", "then how do I get them back?"),                               # 6
 ("how do I get them back?", "is that all it does?"),                                # 7
 ("is that all?", "what could be stranger than that?"),                              # 8  rehook
 ("what's stranger? (and the hook: why you never touched them)", "how hard was that to set up?"),   # 9
 ("how hard was it?", "which sentence?"),                                            # 10
 ("which sentence?", "which line?"),                                                 # 11
 ("which line? (the setup comes to you)", ""),                                       # 12
]

HOOK = ["Your coins", "*moved*", "on their own?"]
SERIES = "Claude × Trading #6"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
