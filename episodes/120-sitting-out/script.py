# Sitting Out  (episode 120, turn format, theme luck; SKILL.md §0)
# Everyday half: blackjack in Las Vegas. Against a player who uses basic strategy the house keeps an edge "of the order of 0.5%"
# (Muñoz-García & Pérez-Marco, arXiv math/0006017; Wikipedia, 'Card counting': "a house edge of less than 0.5%"), yet the MIT Blackjack
# Team (from 1979 to about 2000; "visiting Las Vegas almost every weekend" at its peak in the 1990s) won: counters "would play extremely
# conservatively, betting very low", and "if the count got high enough, they'd make a quiet signal to a 'Big Player,' or BP, who would
# swoop in and make giant bets" (Atlas Obscura, 20 Aug 2015; Wikipedia: "Once the controller found a positive, he would signal to the big
# player. He would make a massive bet"). Why it works: the shoe is reshuffled only after about three quarters has been dealt (Wakin &
# Rozell, Colorado School of Mines), so the cards already dealt change the odds of the cards left; with many high cards left the dealer
# "is at a disadvantage" (ibid.), "high cards ... are good for the player" (Atlas Obscura). How often: "a positive enough count for the
# player to raise bets 10%-35% of the time" (Wikipedia); odds.py: 15-27% of rounds in a six-deck shoe dealt to 75%, so "about one hand in five".
# Trading half: an example (odds.py), not a real strategy: a setup fits the market one day in five and wins 60 trades in 100 then, 45 on the
# other days: trade every day and it wins 48 in 100 (runnable on /ig/, double or zero: 48% against 60%).
# Mechanism both share: a win chance that depends on a state you can see; playing in every state mixes the good rounds with the bad ones.

# `python3 hooklab.py pick` printed these for episode 120.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N")
OPEN = {"words": "names", "text": "word", "picture": "action", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("In Las Vegas, the house wins at blackjack.", ["house", "blackjack."]),                                           # 1  hook (names): fact one
 ("A team from MIT won by sitting out most hands.", ["MIT", "sitting"]),                                            # 2  fact two, side by side
 ("Most of your trades are hands they'd skip.", ["trades", "skip."]),                                               # 3  the turn
 ("Here's why.", ["why."]),                                                                                          # 4
 ("Cards aren't shuffled after each hand, so each card dealt changes the rest.", ["shuffled", "changes"]),          # 5  the reason
 ("When the small ones are gone, the player has the edge: about one hand in five.", ["player", "five."]),           # 6  the one number
 ("So they bet small until then, then big.", ["small", "big."]),                                                     # 7
 ("But a chart has no cards to count.", ["chart", "count."]),                                                        # 8  rehook
 ("It has days that fit your setup, maybe one in five.", ["days", "five."]),                                         # 9  the same in trading
 ("Say it wins sixty in a hundred then, forty-five the rest.", ["sixty", "forty-five"]),                             # 10
 ("Trade every day, and you win forty-eight.", ["every", "forty-eight."]),                                           # 11 the number that teaches
 ("They played one hand in five. You trade five days in five.", ["one", "five."]),                                   # 12 the same number on both sides
 ("Maybe the edge isn't how you trade. Maybe it's when you don't.", ["Maybe", "don't."]),                            # 13 the line that is felt
]
PARAS = [[0], [1], [2, 3], [4, 5], [6], [7], [8, 9], [10], [11], [12]]       # sentence indices spoken in one breath
PAUSE = [0.22, 0.24, 0.24, 0.24, 0.24, 0.22, 0.22, 0.24, 0.42, 0.0]          # silence after each paragraph (s); longer before the last line
TAIL = 3.6                                                                    # the last card: the check line, then the pointer, each read once
PARTS = {"hook": [0, 1], "lock": [2, 3], "body1": [4, 5, 6], "rehook": [7], "body2": [8, 9, 10], "lesson": [11, 12]}

# Open and close loops (Keith, 11 Dec 2026, SKILL.md §0): for each sentence, what the viewer was wondering that it answers, and the
# new question it leaves (ending with ?). Only the last line opens nothing, and it closes the hook's question.
LOOPS = [
 ("", "does anybody ever beat it?"),                                                             # 1
 ("does anybody beat it? a team from MIT", "how do you win by not playing?"),                    # 2
 ("what has blackjack got to do with me?", "why would they skip my trades?"),                    # 3
 ("is there a reason?", "so why?"),                                                              # 4
 ("how does sitting out win?", "changes the rest how?"),                                         # 5
 ("changes them how?", "and the other four hands?"),                                             # 6
 ("what did they do on the other hands?", "so what would I skip?"),                              # 7
 ("", "then how would I know when to sit out?"),                                                 # 8  rehook (opens the biggest question)
 ("how would I know?", "and the other four days?"),                                              # 9
 ("and the other days?", "so what do I win in the end?"),                                        # 10
 ("what do I win in the end?", "so what's the difference between them and me?"),                 # 11
 ("what's the difference?", "so where is my edge?"),                                             # 12
 ("how do you win by not playing? (the hook)", ""),                                              # 13
]

# OPEN text = word: one giant word on the first frame, gone when the first sentence ends. HOOK_SUB is not shown with a word.
HOOK = None
HOOK_SUB = "Las Vegas · blackjack"
WORD = "ALWAYS?"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["The edge isn't how you trade.", "It's *when* you don't."]
LESSON_USE = "Before you open: is this one of your setup's days?"
# The pointer card (Keith, 29 Dec 2026; SKILL.md §0, "The pointer card"), copied exactly as SKILL.md gives it from 30 Dec 2026.
POINTER = ("Run your own numbers", "tap @ahead.learn ↙ then the link")

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
