# Double Bust  (episode 89, turn format, SKILL.md §0; theme luck, Keith's topic focus of 15 Dec 2026: something odd from ordinary life -> a jump to trading -> the logic that joins them -> an ending that is felt)
# Mechanism both halves share: an early settlement rule under chance. Whoever is settled first loses the cases where, had they still been in
# at the end, they would have won. At blackjack the player acts first: bust, and the bet is lost on the spot, so when player and dealer both bust
# the player loses (the "double bust"); that alone gives the house about 8%, and copying the dealer's every move loses about 5.7 cents a dollar
# (Baldwin, Cantey, Maisel & McDermott 1956: -5.6%; Thorp: -5.73%; via Las Vegas Advisor, 7 Dec 2011; Cornell: "about 6%"; odds.py, exact,
# infinite deck). With leverage you are settled first too: at 10x a dip of about 10% takes the margin, and the price plays on. For a coin that
# moves 3% a day with no trend, in about one month in five that ends higher, a 10x long was liquidated on the way (odds.py: reflection
# principle, checked by simulation).
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 ../../hooklab.py pick` printed these for episode 89.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N")
OPEN = {"words": "scene", "text": "captions", "picture": "action", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("You bust, the dealer busts too, and he still takes your chips.", ["bust,", "too,", "chips."]),               # 1  hook (words = scene): cold open in the moment, present tense
 ("You lose trades you called right the same way.", ["trades", "right"]),                                       # 2  the turn: a jump to trading that makes no sense yet
 ("Here's why.", ["why."]),                                                                                     # 3
 ("You play first. Bust, and you've lost before he turns a card.", ["first.", "lost", "card."]),           # 4  the real reason
 ("So copy his every move: you still lose almost six cents a dollar.", ["copy", "six", "dollar."]),   # 5  its number (odds.py: -5.7%)
 ("Leverage makes you go first too.", ["Leverage", "first"]),                                                   # 6  the same mechanism in trading
 ("The price dips, your margin's gone, the market plays on.", ["dips,", "gone,", "on."]),                  # 7
 ("But it climbs, like you said. So you were right?", ["climbs,", "right?"]),                         # 8  rehook: the thing that feels like proof
 ("Take ten times leverage on a coin moving three percent a day.", ["ten", "three", "day."]),                                            # 9  the number that teaches
 ("Of the months you call right, one in five took you out first.", ["right,", "five", "first."]),   # 10 (odds.py: about 20%)
 ("At the table, going first costs six cents. At ten times, the whole dollar.", ["six", "whole", "dollar."]),   # 11 the ending: the same number on both sides (a dollar), back at the table
 ("Maybe you were right about the price. Maybe you just went first.", ["right", "first."]),                  # 12 the line that is felt
]
PARAS = [[0], [1, 2], [3], [4], [5, 6], [7], [8, 9], [10], [11]]      # sentence indices spoken in one breath
PAUSE = [0.24, 0.26, 0.24, 0.24, 0.26, 0.26, 0.24, 0.45, 0.0]         # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                            # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5, 6], "rehook": [7], "body2": [8, 9], "lesson": [10, 11]}

# Open and close loops (Keith, 11 Dec 2026, SKILL.md §0): for each sentence, what the viewer was wondering that it answers, and the
# new question it leaves (ending with ?). Only the last line opens nothing, and it closes the hook's question.
LOOPS = [
 ("", "why does he win if he busts too?"),                                                    # 1
 ("what has blackjack got to do with me?", "how can I lose a trade I called right?"),         # 2
 ("how?", "so why does he win when we both bust?"),                                           # 3
 ("why does he win when we both bust?", "is going first really worth that much?"),            # 4
 ("is it worth much?", "and how does that happen to my trades?"),                             # 5
 ("how does it happen to my trades?", "how does leverage make me go first?"),                 # 6
 ("how does it make me go first?", "and what if the price comes back?"),                      # 7
 ("", "I was right about the price: how did I lose?"),                                        # 8  rehook
 ("how did I lose if I was right?", "so how often does that happen?"),                        # 9
 ("how often?", "so what does going first cost me?"),                                         # 10
 ("what does going first cost me?", "so was I right about the price, or not?"),                       # 11
 ("why does he win if he busts too? (the hook: you go first)", ""),                          # 12
]

# No banner and no hook card (OPEN text = captions): the first words show as captions from frame 0; HOOK_SUB is a small chip.
HOOK = None
HOOK_SUB = "blackjack · both bust"
WORD = None

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["You were *right* about the price.", "You just went first."]
LESSON_USE = "Ask: if it dips before it climbs, am I still in?"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
