# Compared With Gold  (episode 65, turn format, SKILL.md §0: something odd from ordinary life -> a jump to trading -> the logic that joins them -> an ending that is felt)
# Mechanism both halves share: what you compare a result with decides how it feels. Silver compares itself with gold, bronze with no medal at all
# (Medvec, Madey & Gilovich 1995; Hedgcock, Luangrath & Webster 2021: on the podium bronze smiled more often than silver). A sale with a profit is
# compared with the top that came after it, and a higher price after you sell is the normal case: a coin with no trend closes above the day you
# sold within a week about four times in five, whatever day you sell (odds.py: 1 - C(14,7)/4^7 = 79.05%, exact; simulated).
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 ../../hooklab.py pick` printed these for episode 65.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N")
OPEN = {"words": "you", "text": "banner", "picture": "action", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("Win silver, and you'll often look sadder than the one who got bronze.", ["silver,", "sadder", "bronze."]),        # 1  hook (words = you): the odd thing everybody has seen
 ("You do the same thing when you close a winning trade.", ["same", "winning", "trade."]),                              # 2  the turn: a jump to trading that makes no sense yet
 ("Here's why.", ["why."]),                                                                                             # 3
 ("Silver compares itself with gold. Bronze compares itself with fourth place.", ["gold.", "fourth", "place."]),       # 4  the real reason
 ("Software read 413 faces on the podium, and bronze smiled more often.", ["413", "smiled", "often."]),               # 5  ... with one number (Hedgcock et al. 2021)
 ("So take a profit, and you compare it with the top.", ["profit,", "top."]),                                           # 6  the same mechanism in trading
 ("But when it climbs after you sell, it feels like a mistake.", ["climbs", "mistake."]),                               # 7  rehook: the thing that feels like proof and is not
 ("It isn't.", ["isn't."]),                                                                                             # 8
 ("Whatever day you sell, a coin with no trend closes higher within a week about four times in five.", ["week", "four", "five."]),   # 9  the number that teaches (odds.py)
 ("In a race, you'd be proud of second place. In a trade, second place feels like losing.", ["race,", "trade,", "losing."]),   # 10 the ending: the same thing on both sides
 ("Maybe you didn't sell too early. Maybe you just compared it with gold.", ["early.", "gold."]),                       # 11 the line that is felt
]
PARAS = [[0], [1, 2], [3], [4], [5], [6], [7, 8], [9], [10]]             # sentence indices spoken in one breath
PAUSE = [0.24, 0.26, 0.24, 0.26, 0.24, 0.28, 0.26, 0.45, 0.0]          # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                             # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5], "rehook": [6], "body2": [7, 8], "lesson": [9, 10]}

# Open and close loops (Keith, 11 Dec 2026, SKILL.md §0): for each sentence, what the viewer was wondering that it answers, and the
# new question it leaves (ending with ?). Only the last line opens nothing, and it closes the hook's question.
LOOPS = [
 ("", "why would second place look sadder than third?"),                                      # 1
 ("what has a medal got to do with me?", "what do I do when I close a winning trade?"),       # 2
 ("do I really?", "why, then?"),                                                              # 3
 ("why does silver look sadder?", "is that real, or just a story?"),                          # 4
 ("is it real?", "so what is my gold when I take a profit?"),                                 # 5
 ("what do I compare a profit with?", "and where is the top?"),                               # 6
 ("where is the top? (after I sell)", "so was selling a mistake?"),                           # 7  rehook
 ("was it a mistake?", "then why does it keep climbing after I sell?"),                       # 8
 ("why does it climb after I sell?", "then why does a profit still feel like losing?"),       # 9
 ("why does a profit feel like losing?", "so was I ever wrong to sell?"),                     # 10
 ("why does silver look sadder than bronze? (the hook)", ""),                                 # 11
]

# The headline that stays on screen (OPEN text = banner): 2 lines, 10 words at most, *one* amber word. HOOK_SUB is the small tag on its top edge.
HOOK = ["Why silver looks *sadder*", "than bronze"]
HOOK_SUB = "the second-place problem"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["You didn't sell too *early*.", "You compared it with gold."]
LESSON_USE = "Before you call a sale a mistake: what did you know when you sold?"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
