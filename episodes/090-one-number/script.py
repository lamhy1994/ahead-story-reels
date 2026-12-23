# One Number  (episode 90, turn format, SKILL.md §0; theme luck, Keith's topic focus of 15 Dec 2026: something odd from ordinary life -> a jump to trading -> the logic that joins them -> an ending that is felt)
# Mechanism both halves share: correlation. Bets that share one outcome are one bet. In Spain's Christmas lottery (El Gordo, the world's
# richest by total prize money: Fortune 2022, Fox 2023, AP 2024) one shop often sells every copy of a number (Wikipedia: "Frequently a shop
# will sell a ticket number in all series ... a small village full of grand prize winners"; 198 copies in 2025, Irish Times; nearly 200
# sold in Aranda de Duero on 22 Dec 2026, Europa Press via The Local), and the village splits them in shares (99% Invisible on Sodeto 2011;
# Euro Weekly News 2026), so it wins together or loses together. Ten coins that move with bitcoin are the same: one bad day hits them all
# (IMF WP/23/213: 88% return connectedness among 23 coins, spillovers rise in turbulence), and ten coins that move this closely add up to
# one or two independent bets (odds.py: N / (1 + (N - 1) r), r 0.5 to 0.9).
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 ../../hooklab.py pick` printed these for episode 90.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N")
OPEN = {"words": "record", "text": "captions", "picture": "place", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("In the world's richest lottery, your whole village can win at once.", ["richest", "village", "once."]),          # 1  hook (words = record): the world's richest lottery
 ("Your crypto wallet is that village.", ["crypto", "wallet"]),                                                        # 2  the turn: a jump to money that makes no sense yet
 ("Here's why.", ["why."]),                                                                                            # 3
 ("One shop can sell every copy of one number, about two hundred.", ["every", "hundred."]),                            # 4  the real reason, with its number (198 copies in 2025)
 ("The village splits them. If it wins, everyone wins; if not, everyone loses.", ["splits", "wins;", "loses."]),       # 5
 ("You buy ten coins to spread your bets.", ["ten", "spread"]),                                                        # 6  the same mechanism in trading
 ("Ten names, ten charts: it feels like ten chances.", ["feels", "chances."]),                                         # 7  rehook: the thing that feels like proof
 ("But most coins move with bitcoin, so one bad day can hit them all.", ["bitcoin,", "all."]),                         # 8  IMF WP/23/213
 ("Different names, same ticket.", ["same", "ticket."]),                                                               # 9
 ("Ten coins that move this closely add up to one or two bets.", ["one", "two", "bets."]),                             # 10 the number that teaches (odds.py)
 ("So two hundred copies of one number are one ticket. Ten coins that fall together are one bet.", ["one", "ticket.", "bet."]),   # 11 the ending: the same number on both sides (one), back in the village
 ("Maybe you never spread your bets. Maybe you bought one ticket ten times.", ["never", "ten"]),                        # 12 the line that is felt
]
PARAS = [[0], [1], [2, 3], [4], [5], [6], [7], [8], [9], [10], [11]]           # sentence indices spoken in one breath
PAUSE = [0.24, 0.26, 0.24, 0.24, 0.24, 0.26, 0.24, 0.22, 0.26, 0.45, 0.0]      # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                                     # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5], "rehook": [6], "body2": [7, 8, 9], "lesson": [10, 11]}

# Open and close loops (Keith, 11 Dec 2026, SKILL.md §0): for each sentence, what the viewer was wondering that it answers, and the
# new question it leaves (ending with ?). Only the last line opens nothing, and it closes the hook's question.
LOOPS = [
 ("", "how can a whole village win a lottery at once?"),                                                  # 1
 ("what has a village lottery got to do with me?", "my wallet is a village? how?"),                        # 2
 ("how?", "so how does a whole village win at once?"),                                                     # 3
 ("how does a whole village win at once?", "one shop has every copy, so how does the whole village get one?"),   # 4
 ("how does the village get them?", "and what has that got to do with my wallet?"),                        # 5
 ("what has it got to do with my wallet?", "but isn't that the safe way to do it?"),                        # 6
 ("", "ten coins feel like ten chances: aren't they?"),                                                    # 7  rehook
 ("aren't they ten chances?", "if they all fall together, what are they really?"),                         # 8
 ("what are they really?", "so how many bets do I actually have?"),                                        # 9
 ("how many bets do I have?", "so what does that make my wallet?"),                                        # 10
 ("what does that make my wallet?", "so what have I been doing all along?"),                               # 11
 ("how can a whole village win at once? (the hook: it holds one ticket, and so does my wallet)", ""),     # 12
]

# No banner, no card, no word (OPEN text = captions): the first words run as captions from frame 0; HOOK_SUB is the small chip at y 472.
HOOK = None
HOOK_SUB = "Spain's Christmas lottery"
WORD = None

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["You never spread your *bets*.", "You bought one ticket ten times."]
LESSON_USE = "Check: on bitcoin's bad days, do all your coins fall too?"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
