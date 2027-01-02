# Dead Last  (episode 119, turn format, theme luck; SKILL.md §0)
# Everyday half: the men's 1000 m short-track final at the Salt Lake City Olympics, 16 Feb 2002. Apolo Anton Ohno was the favourite ("the raging
# favourite", Irish Times, 18 Feb 2002; "local favourite", Olympics.com); Steven Bradbury was "dead last" (Irish Times). In the very last curve Ohno
# and Li Jiajun collided, "taking Mathieu Turcotte and An Hyeon-Su with them" (Olympedia): "the front four fell like dominoes" (Irish Times).
# Bradbury had decided "to avoid the front group in the final to minimise the risk of crashing" (Olympics.com) and won Australia's first Winter
# Olympic gold ("I'm not the fastest skater but those were my tactics. Luck was on my side.", Irish Times).
# Trading half: opening at the same high leverage as the crowd. At 10x a long bought at 100 is gone near 90 (wipe-out = entry x (1 - 1/leverage),
# odds.py), so everyone who bought there at 10x falls at one price; each forced close is a sell, and forced sales can push the price to the next
# group's point, a liquidation cascade (DL News, 12 Oct 2025; FTI Consulting, 24 Dec 2025; ForkLog, 13 Dec 2026: "concentrated leverage and similar
# risk thresholds can then make the price move much larger"). At 3x the same long is gone near 67: behind the pile.
# Mechanism both share: crowding. Packed together, one fall takes down the pack; distance from the pack is what keeps you standing.
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 hooklab.py pick` printed these for episode 119 (words = names is new: added on 2 Jan 2027 when scene was retired).
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N")
OPEN = {"words": "names", "text": "captions", "picture": "action", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("[Apolo](/ʌpˈOlˌO/) [Ohno](/ˈOnˌO/) was the favourite.", ["Ohno", "favourite."]),                                                          # 1  hook (names): fact one
 ("Steven Bradbury was dead last.", ["Bradbury", "last."]),                                                          # 2  fact two, side by side
 ("Bradbury won the gold.", ["won", "gold."]),                                                                       # 3  the question: how?
 ("Your worst trade went down in that race.", ["worst", "trade"]),                                                   # 4  the turn
 ("Here's how.", ["how."]),                                                                                          # 5
 ("Last corner: the four in front, shoulder to shoulder.", ["four", "shoulder."]),                                   # 6  the reason
 ("One touch, and all four fell like dominoes.", ["touch,", "dominoes."]),                                           # 7  the one number: four
 ("Bradbury stayed back on purpose, and skated around them.", ["purpose,", "around"]),                               # 8
 ("But leverage packs traders tighter.", ["leverage", "tighter."]),                                                  # 9  rehook
 ("At ten times, buy at a hundred and you're gone near ninety.", ["ten", "ninety."]),                                # 10 the same in trading
 ("Everyone who bought there at ten times falls together.", ["Everyone", "together."]),                              # 11
 ("Then their forced sales push the price to the next group.", ["forced", "next"]),                                  # 12 the cascade
 ("At three times, you'd fall near sixty-seven, behind the pile.", ["three", "sixty-seven,"]),                       # 13 the number that teaches
 ("One corner took four skaters. One price takes a whole crowd.", ["corner", "price"]),                              # 14 the same number on both sides
 ("Maybe you don't need to be faster than the crowd. Maybe you just need to be further back.", ["Maybe", "back."]),  # 15 the line that is felt
]
PARAS = [[0], [1], [2], [3, 4], [5, 6], [7], [8], [9], [10, 11], [12], [13], [14]]      # sentence indices spoken in one breath
PAUSE = [0.22, 0.22, 0.26, 0.24, 0.22, 0.24, 0.22, 0.2, 0.24, 0.24, 0.42, 0.0]        # silence after each paragraph (s); longer before the last line
TAIL = 3.6                                                                             # the last card: the check line, then the pointer, each read once
PARTS = {"hook": [0, 1, 2], "lock": [3, 4], "body1": [5, 6, 7], "rehook": [8], "body2": [9, 10, 11, 12], "lesson": [13, 14]}

# Open and close loops (Keith, 11 Dec 2026, SKILL.md §0): for each sentence, what the viewer was wondering that it answers, and the
# new question it leaves (ending with ?). Only the last line opens nothing, and it closes the hook's question.
LOOPS = [
 ("", "favourite for what?"),                                                                   # 1
 ("favourite in what? a race", "why tell me who was last?"),                                    # 2
 ("why tell me who was last?", "how does the one in last win?"),                                # 3
 ("what has a skating race got to do with me?", "my trade was in that race? how?"),             # 4
 ("is there really a link?", "so how?"),                                                        # 5
 ("how does the one in last win?", "what happened on that corner?"),                            # 6
 ("what happened on the corner?", "and Bradbury?"),                                             # 7
 ("and Bradbury?", "so what has that got to do with my trade?"),                                # 8
 ("what has it got to do with my trade?", "how does leverage pack traders?"),                   # 9  rehook
 ("how does leverage pack me?", "and everyone else who bought there?"),                         # 10
 ("and everyone else?", "then what happens when they fall?"),                                   # 11
 ("what happens when they fall?", "so how do I stay out of the pile?"),                         # 12
 ("how do I stay out of the pile?", "so is that the whole trick?"),                             # 13
 ("is that the whole trick?", "so what do I need to be?"),                                      # 14
 ("how does the one in last win? (the hook)", ""),                                              # 15
]

# OPEN text = captions: no card; the first words show as captions from frame 0. HOOK_SUB is the small chip under them for the first seconds.
HOOK = None
HOOK_SUB = "Salt Lake City 2002 · the 1000 m final"
WORD = None

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["You don't need to be *faster*.", "Just further back."]
LESSON_USE = "Before you open: would a 10% drop take you out too?"
# The pointer card (Keith, 29 Dec 2026; SKILL.md §0, "The pointer card"), copied exactly as SKILL.md gives it from 30 Dec 2026.
POINTER = ("Run your own numbers", "tap @ahead.learn ↙ then the link")

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
