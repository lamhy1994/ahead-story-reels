# Found Money  (episode 55, turn format, SKILL.md §0: something odd from ordinary life -> a jump to trading -> the logic that joins them -> an ending that is felt)
# The mechanism both halves share (mapping test): mental accounting. The head files money by where it came from, and money that feels like it came free
# (found in a coat, called a bonus, made on a winning trade) is spent or risked more freely, though a dollar is a dollar.
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 ../../hooklab.py pick` printed these three lines for episode 55.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N"); the last card carries the closing line
OPEN = {"words": "scene", "text": "banner", "picture": "place", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("You find twenty dollars in a coat, and it's gone by lunch.", ["twenty", "coat,", "gone"]),                      # 1  hook (words = scene): the moment, present tense, 12 words
 ("You do the same thing after a winning trade.", ["same", "winning", "trade."]),                                  # 2  the turn: a jump to trading that makes no sense yet
 ("Here's why.", ["why."]),                                                                                        # 3
 ("Your head keeps money in jars, by where it came from.", ["jars,", "came"]),                                     # 4  the reason behind the odd thing (mental accounting)
 ("In one study, people spent over four times as much of a bonus as of a rebate.", ["four", "bonus"]),            # 5  its number: the same $25, $11.16 spent as a bonus, $2.43 as a rebate (Epley; NSF 2008)
 ("A winning trade goes in that jar too: the market's money.", ["winning", "market's"]),                          # 6  the same mechanism in trading (the house money effect)
 ("So your next trade gets bigger.", ["next", "bigger."]),                                                         # 7
 ("But it feels like free money.", ["free"]),                                                                      # 8  rehook: the thing that feels like proof and is not
 ("It isn't.", ["isn't."]),                                                                                        # 9
 ("Say you risk ten dollars a trade, and win six in ten.", ["ten", "six"]),                                       # 10 the number that teaches (odds.py)
 ("Ten trades leave you about twenty dollars.", ["Ten", "twenty"]),                                                # 11 six wins minus four losses
 ("The twenty in your coat was free. The twenty from trading took ten trades.", ["free.", "ten"]),                # 12 the ending: the same twenty on both sides, back at the coat
 ("Maybe it was never the market's money. Maybe it was always yours.", ["never", "yours."]),                      # 13 the line that is felt
]
PARAS = [[0], [1, 2], [3, 4], [5, 6], [7, 8], [9, 10], [11], [12]]   # sentence indices spoken in one breath
PAUSE = [0.24, 0.26, 0.26, 0.26, 0.28, 0.30, 0.45, 0.0]             # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                          # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5, 6], "rehook": [7], "body2": [8, 9, 10], "lesson": [11, 12]}

# The headline that stays on screen (OPEN text = banner): 2 lines, 10 words at most, *one* amber word. HOOK_SUB is the small tag on its top edge.
HOOK = ["Why found money", "is gone by *lunch*"]
HOOK_SUB = "mental accounting"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["It was never the market's *money*.", "It was always yours."]
LESSON_USE = "After a win, ask: would I risk this much of my pay?"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
