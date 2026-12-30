# Seven Strikes  (episode 110, turn format, theme luck; SKILL.md §0)
# Everyday half: a park ranger was struck by lightning seven times between 1942 and 1977, the most lightning strikes anyone has survived
# (Guinness World Records). Not a curse: he worked outdoors in the Blue Ridge Mountains of Shenandoah National Park for over thirty years
# (a ranger there from 1936, struck at work in 1972 and on patrol in 1973), and NOAA names park rangers among the people who spend so much of
# their lives outdoors that they are more likely to be struck. Lightning has no memory: it struck him again, and again.
# Trading half: reopening at fifty times right after a liquidation, sure it can't strike twice.
# Mechanism both share: exposure with no memory. Lightning, like a price, hits whoever stays out in it, and being hit once does not lower the
# chance of being hit again. Numbers: odds.py (exact, checked by simulation): at 50x a 2% move takes everything you put in, and an example
# coin that moves about 3% a day with no trend comes 2% at you within a day on 50% of days, whether it got you yesterday or not.
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 hooklab.py pick` printed these for episode 110.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N")
OPEN = {"words": "record", "text": "captions", "picture": "action", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("Lightning struck one man seven times, the most ever recorded.", ["seven", "most", "recorded."]),                  # 1  hook (words = record): Guinness, 1942-1977
 ("Your trades get struck the same way.", ["trades", "struck"]),                                                    # 2  the turn: a jump to trading that makes no sense yet
 ("Here's why.", ["why."]),                                                                                          # 3
 ("He was a park ranger, out in mountain storms for over thirty years.", ["ranger,", "thirty"]),                    # 4  the reason, one number (ranger from 1936; struck at work 1972, on patrol 1973)
 ("Lightning doesn't pick the unlucky. It picks whoever stays out.", ["unlucky.", "stays"]),                       # 5  exposure (NOAA: people outdoors most, park rangers among them)
 ("In trading, the storm is the day's move, and leverage is how far out you stand.", ["storm", "leverage", "far"]), # 6  the same mechanism in trading
 ("At fifty times, a 2% move takes it all.", ["fifty", "2%", "all."]),                                              # 7  1 / 50 (before fees and the maintenance margin)
 ("So you walk straight back out. It can't strike twice.", ["back", "twice."]),                                    # 8  rehook: the thing that feels like proof
 ("But a coin moving 3% a day comes 2% at you half the days.", ["2%", "half"]),                                     # 9  the number that teaches (odds.py: 50%)
 ("You would never stand in a field that's hit every other day.", ["never", "every"]),                              # 10 the same number on both sides ... ("You'd" was heard as "you" in the mix)
 ("At fifty times, you do.", ["fifty", "do."]),                                                                     # 11 ... the trade
 ("Maybe the sky was never after you. Maybe you just kept walking back out.", ["sky", "back"]),                    # 12 the line that is felt
]
PARAS = [[0], [1, 2], [3], [4], [5], [6], [7], [8], [9, 10], [11]]       # sentence indices spoken in one breath
PAUSE = [0.24, 0.24, 0.24, 0.26, 0.22, 0.24, 0.28, 0.26, 0.45, 0.0]      # silence after each paragraph (s); longer before the last line
TAIL = 3.6                                                               # the last card: the check line, then the pointer, each read once
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5, 6], "rehook": [7], "body2": [8], "lesson": [9, 10, 11]}

# Open and close loops (Keith, 11 Dec 2026, SKILL.md §0): for each sentence, what the viewer was wondering that it answers, and the
# new question it leaves (ending with ?). Only the last line opens nothing, and it closes the hook's question.
LOOPS = [
 ("", "seven times? how? was he cursed?"),                                               # 1
 ("why tell me about him?", "how do my trades get struck?"),                             # 2
 ("struck how?", "why, then?"),                                                          # 3
 ("why him, seven times?", "so was it just his job?"),                                   # 4
 ("was it just his job?", "so what's my storm?"),                                        # 5
 ("what's my storm?", "how far out am I standing?"),                                     # 6
 ("how far out is far?", "how often does a 2% move come?"),                              # 7
 ("so what do I do when it takes it all?", "but can it really strike twice?"),           # 8  rehook
 ("can it strike twice?", "so how often am I out in it?"),                               # 9
 ("how often is half the days?", "and at fifty times?"),                                 # 10
 ("and at fifty times?", "so was I just unlucky?"),                                      # 11
 ("seven times: was he cursed? (the hook)", ""),                                         # 12
]

# OPEN text = captions: no card; the first words show as captions from frame 0. HOOK_SUB is the small chip under them for the first seconds.
HOOK = None
HOOK_SUB = "7 strikes · Virginia, 1942–1977"
WORD = None

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["The sky was never *after* you.", "You kept walking back out."]
LESSON_USE = "Before you reopen: how often does a day move 100 ÷ leverage %?"
# The pointer card (Keith, 29 Dec 2026; SKILL.md §0, "The pointer card"), copied exactly as SKILL.md gives it from 30 Dec 2026.
POINTER = ("Run your own numbers", "tap @ahead.learn ↙ then the link")

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
