# Five Thousand to One (episode 108, turn format, SKILL.md §0; theme luck)
# The everyday half: seconds to go, and a five-thousand-to-one team is about to win the league. They win: Leicester City, 2 May 2016
# (5,000-1 before the season: Premier League season review, Wikipedia, CBS, Yahoo/WSJ). But Aston Villa were 5,000-1 that season too
# (The Week's pre-season guide, 6 Aug 2015; Business Insider after the WSJ), and they were relegated, the first team to go down
# (Premier League season review; Wikipedia). You only ever hear the long shot that came in: survivorship (Shermer, Scientific American 2014).
# The trading half: you hear about the coin that went up a hundred times; you never hear about the ones that died. More than half of the
# 25.2 million coins and tokens listed on GeckoTerminal from July 2021 to December 2025, 13.4 million, have stopped trading (CoinGecko
# Research, updated 17 Apr 2026; CryptoPotato and Crowdfund Insider, Jan 2026).
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 ../../hooklab.py pick` printed these for episode 108.
FORMAT = "turn"
OPEN = {"words": "climax", "text": "captions", "picture": "action", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("Seconds to go, and a five-thousand-to-one team is about to win the league.", ["five-thousand-to-one", "league."]),   # 0  hook: the climax, the result held back
 ("This moment is picking your next trade.", ["picking", "trade."]),                                                        # 1  the turn
 ("Here's why.", ["why."]),                                                                                                 # 2
 ("They win: [Leicester](/lˈɛstə/) City, twenty sixteen.", ["win:", "Leicester"]),                                         # 3  the result lands: a dated fact
 ("But Aston Villa were five thousand to one that season too.", ["Villa", "too."]),                                          # 4  the other long shot
 ("They went down.", ["down."]),                                                                                            # 5
 ("You only hear the one that came in.", ["only", "came"]),                                                            # 6  the real reason: survivorship
 ("With coins, you hear about the one that went up a hundred times.", ["coins,", "hundred"]),                                # 7  the same thing in trading
 ("And that feels like proof yours could be next.", ["proof", "next."]),                                                    # 8  rehook: the thing that feels like proof
 ("It isn't. More than half the coins listed since twenty twenty-one have stopped trading.", ["isn't.", "half"]),       # 9  the number that teaches
 ("Thirteen million of them. Nobody posts those.", ["Thirteen", "Nobody"]),                                                 # 10
 ("One long shot won, and you know its name. Thirteen million died, and you can't name one.", ["name.", "one."]),     # 11 the same idea on both sides, back in the stadium
 ("Maybe you're not early. Maybe you only see the one that made it.", ["early.", "made"]),                                  # 12 the line that is felt
]
PARAS = [[0], [1, 2], [3], [4, 5], [6], [7], [8], [9], [10], [11], [12]]           # sentence indices spoken in one breath
PAUSE = [0.22, 0.22, 0.22, 0.22, 0.24, 0.2, 0.26, 0.22, 0.24, 0.42, 0.0]          # silence after each paragraph (s); longer before the last line
TAIL = 2.7                                                                          # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5, 6, 7], "rehook": [8], "body2": [9, 10], "lesson": [11, 12]}

# Open and close loops (Keith, 11 Dec 2026, SKILL.md §0): what each line answers, and the new question it leaves.
LOOPS = [
 ("", "will the long shot really win?"),                                                    # 0
 ("why show me a football match?", "how can a match pick my trade?"),                       # 1
 ("does it really?", "why?"),                                                               # 2
 ("will they win?", "were they the only long shot?"),                                       # 3
 ("were they the only long shot?", "what happened to the other one?"),                      # 4
 ("what happened to Villa?", "then why have I never heard that story?"),                    # 5
 ("why haven't I heard it?", "what has that got to do with my trade?"),                     # 6
 ("what has it got to do with my trades?", "what does that story do to me?"),               # 7
 ("what does it do to me?", "isn't one hundred-times coin proof?"),                         # 8  rehook
 ("isn't it proof?", "how many coins is that?"),                                            # 9
 ("how many coins?", "then why don't I know any of them?"),                                 # 10
 ("why don't I know them?", "so what have I been looking at?"),                             # 11
 ("how is this moment picking my next trade? (the hook)", ""),                              # 12
]

# OPEN text = captions: no card; the first words show as captions from frame 0, HOOK_SUB as a small chip.
WORD = None
HOOK = None
HOOK_SUB = "the last seconds · a 5,000-to-1 long shot"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["You're not *early*.", "You only see the ones that made it."]
LESSON_USE = "Check first: how many coins like it stopped trading?"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
