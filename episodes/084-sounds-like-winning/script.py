# Sounds Like Winning  (episode 84, turn format, SKILL.md §0; theme luck, Keith's topic focus of 15 Dec 2026: something odd from ordinary life -> a jump to trading -> the logic that joins them -> an ending that is felt)
# Mechanism both halves share: counting wins instead of money. A "win" is counted whenever something comes back, whatever it cost,
# so the celebrations come often while the money drains. On a multi-line slot machine a spin that pays back less than the whole bet
# still gets the lights and the winning sounds (a "loss disguised as a win"): on Lucky Larry's Lobstermania at 15 lines, 18.4% of all
# spins are such losses against 14.2% real wins, so more than half the spins it celebrates lost money (Dixon et al., Addiction 2010,
# Table 1; its Figure 1: 75 credits bet, 25 won), and players' skin-conductance responses were alike for them and real wins.
# In trading the winning song is a green close: in 43 million real currency trades (DailyFX Research, FXCM clients, Mar 2014-Mar 2015)
# 61% of EUR/USD trades closed at a profit, yet the average win was 48 pips and the average loss 83, so the average trade lost
# (our sums in odds.py: -3.1 pips a trade; 63.4% needed to break even).
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 ../../hooklab.py pick` printed these for episode 84.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N")
OPEN = {"words": "scene", "text": "captions", "picture": "action", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("The slot machine flashes, plays its winning song, and you just lost.", ["flashes,", "winning", "lost."]),           # 1  hook (words = scene): the moment, present tense, no figure
 ("You hear that song every time you trade.", ["song", "trade."]),                                                      # 2  the turn: a jump to trading that makes no sense yet
 ("Here's how.", ["how."]),                                                                                              # 3
 ("You bet on fifteen lines, and it pays you back a third.", ["fifteen", "third."]),                                    # 4  the real reason (Dixon et al. 2010, Figure 1: 75 credits bet on 15 lines, 25 won)
 ("So you lost the rest, and it still sings.", ["lost", "sings."]),                                                    # 5
 ("Most of its winning songs play when you lose.", ["Most", "lose."]),                                   # 6  the number (Table 1, 15 lines: 18.4% such losses, 14.2% real wins: 56% of the songs)
 ("In trading, the song is a green close.", ["green", "close."]),                                                       # 7  the same mechanism in trading
 ("And six green trades in ten feels like proof you're good.", ["six", "proof"]),                                       # 8  rehook: the thing that feels like proof and is not
 ("But forty-three million real trades say it isn't.", ["million", "isn't."]),                                              # 9  DailyFX Research: 43 million real trades
 ("On the euro, six in ten closed green, and traders still lost.", ["euro,", "green,", "lost."]),                       # 10 EUR/USD: 61% closed at a profit
 ("The average win was forty-eight pips. The average loss, eighty-three.", ["forty-eight", "eighty-three."]),           # 11 the number that teaches (48 against 83 pips)
 ("The machine counts songs, not money. So does your win rate.", ["songs,", "money.", "win"]),                          # 12 the ending: the same thing on both sides
 ("Maybe you were never winning. Maybe it just sounded like it.", ["winning.", "sounded"]),                             # 13 the line that is felt
]
PARAS = [[0], [1, 2], [3], [4], [5], [6], [7], [8], [9], [10], [11], [12]]   # sentence indices spoken in one breath
PAUSE = [0.24, 0.26, 0.2, 0.24, 0.24, 0.24, 0.26, 0.22, 0.24, 0.26, 0.45, 0.0]   # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                                       # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5, 6], "rehook": [7], "body2": [8, 9, 10], "lesson": [11, 12]}

# Open and close loops (Keith, 11 Dec 2026, SKILL.md §0): for each sentence, what the viewer was wondering that it answers, and the
# new question it leaves (ending with ?). Only the last line opens nothing, and it closes the hook's question.
LOOPS = [
 ("", "it played the winning song, so how did I lose?"),                                     # 1
 ("what has a slot machine got to do with me?", "what song do I hear when I trade?"),         # 2
 ("every time? how?", "so how can a machine sing when I lose?"),                               # 3
 ("how can it sing when I lose?", "a third back: did I win or lose?"),                         # 4
 ("did I win or lose?", "it sings when I lose? how often?"),                                    # 5
 ("how often does it do that?", "so what's my song?"),                                         # 6
 ("what's my song when I trade?", "what's wrong with green?"),                                 # 7
 ("what's wrong with green?", "isn't six in ten proof?"),                                      # 8  rehook
 ("isn't it proof?", "what do real trades say?"),                                              # 9
 ("what do they say?", "six in ten green and still lost? how?"),                               # 10
 ("how did they lose?", "so what does my win rate count?"),                                    # 11
 ("what does my win rate count?", "so was I ever winning?"),                                   # 12
 ("it played the winning song, so how did I lose? (the hook: it only sounded like winning)", ""),   # 13
]

# No banner and no hook card (OPEN text = captions): the first words show as captions from frame 0; HOOK_SUB is a small chip.
HOOK = None
HOOK_SUB = "the slot machine's winning song"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["You were never winning.", "It just *sounded* like it."]
LESSON_USE = "Next to your win rate: how big is your average loss?"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
