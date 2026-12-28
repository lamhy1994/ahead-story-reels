# Chips on Seven (episode 106, turn format, SKILL.md §0; theme luck)
# The everyday half: the dice are still in the air at a craps table, and your chips are on seven, the one-roll "any seven" bet in the
# middle of the table. A seven comes six ways in 36, once in six rolls, but the bet pays only 4 to 1 (fair would be 5 to 1), so it keeps
# 16.67% of every dollar bet, nearly twelve times the pass line's 1.41% (the board shows both; the voice says only the 17 cents) (Palms, Scores and Stats, HowStuffWorks; exact in odds.py).
# The trading half: the fee is charged on the whole position, not on your stake (Kraken, BloFin, Phemex, Kalshi), so a hundred dollars
# at a hundred times leverage pays the fee on ten thousand: at an example 0.05% each way that is ten dollars a round trip, a tenth of
# the stake, and ten trades' fees add up to the whole hundred (odds.py).
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 ../../hooklab.py pick` printed these for episode 106.
FORMAT = "turn"
OPEN = {"words": "climax", "text": "captions", "picture": "action", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("The dice are still in the air, and your chips are on seven.", ["still", "seven."]),                       # 1  hook (climax): stops before the result
 ("You make this bet when you trade at a hundred times leverage.", ["trade", "leverage."]),                     # 2  the turn: makes no sense yet
 ("Here's why.", ["why."]),                                                                                    # 3
 ("Seven comes once in six rolls, but pays just four to one.", ["six", "four"]),                               # 4  the reason, with one number
 ("So it keeps seventeen cents of every dollar.", ["seventeen", "dollar."]),                                  # 5
 ("Trading fees come off your whole position.", ["whole", "position."]),                                       # 6  the same mechanism in trading
 ("A hundred dollars at a hundred times moves ten thousand.", ["hundred", "thousand."]),                       # 7
 ("Then the dice land on seven, and it feels like proof.", ["seven,", "proof."]),                              # 8  rehook: the win that feels like proof
 ("It isn't. At 0.05% each way, that's ten dollars a trade.", ["isn't.", "ten"]),                              # 9
 ("Ten trades, and the fees alone eat your hundred.", ["Ten", "hundred."]),                                    # 10 the number that teaches
 ("You'd never pay ten to bet a hundred. At a hundred times, every trade does.", ["never", "every"]),          # 11 the same number on both sides
 ("Maybe you're not unlucky. Maybe your chips are just on seven.", ["unlucky.", "seven."]),                    # 12 the line that is felt
]
PARAS = [[0], [1, 2], [3, 4], [5, 6], [7], [8], [9], [10], [11]]               # sentence indices spoken in one breath
PAUSE = [0.24, 0.24, 0.26, 0.24, 0.26, 0.24, 0.28, 0.42, 0.0]                  # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                                      # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5, 6], "rehook": [7], "body2": [8, 9], "lesson": [10, 11]}

# Open and close loops (Keith, 11 Dec 2026, SKILL.md §0): what each line answers, and the new question it leaves.
LOOPS = [
 ("", "will the dice land on seven?"),                                                     # 1
 ("what has a dice bet got to do with me?", "how is a trade a bet on seven?"),              # 2
 ("is there a reason?", "why, then?"),                                                      # 3
 ("what's wrong with betting on seven?", "so what does that gap cost?"),                    # 4
 ("what does it cost?", "and what has that got to do with trading?"),                       # 5
 ("how is trading the same?", "so how big is my whole position?"),                          # 6
 ("how big is it?", "so what does that do to my fee?"),                                     # 7
 ("do the dice land on seven?", "so was it a smart bet after all?"),                        # 8  rehook
 ("was it smart?", "is ten dollars a trade a lot?"),                                        # 9
 ("is it a lot?", "so what is a hundred times, really?"),                                   # 10
 ("what is it, really?", "so is it just bad luck?"),                                        # 11
 ("is it bad luck? (and the hook: your chips on seven)", ""),                               # 12
]

# OPEN text = captions: no card; the first words show as captions from frame 0, HOOK_SUB as a small chip.
WORD = None
HOOK = None
HOOK_SUB = "a craps table · Saturday night"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["You're not *unlucky*.", "Your chips are just on seven."]
LESSON_USE = "Check first: fee × 2 × leverage = each trade's cut of your stake."

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
