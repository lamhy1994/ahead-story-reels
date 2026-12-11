# Nobody Called  (episode 63, turn format, SKILL.md §0: something odd from ordinary life -> a jump to trading -> the logic that joins them -> an ending that is felt)
# Mechanism both halves share: a detector that is waiting for a signal, and hates to miss it, fires on noise (false alarms).
# Your phone buzzes in your pocket and nobody called: in one hospital two in three staff had felt buzzes that never happened (Rothberg et al., BMJ 2010),
# because a brain that is waiting for a call reads a twitch or a shirt rubbing as the phone, and one that hates missing a call accepts false alarms
# (signal detection: Stafford, BBC Future 2013). Waiting for a breakout, every new high feels like that buzz; but a chart drawn by a coin flip still makes
# a new one-month high on about three days a month (odds.py: exactly C(60,30)/4^30 = 10.3% of days), so a new high alone is a buzz a coin could make.
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 ../../hooklab.py pick` printed these for episode 63.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N")
OPEN = {"words": "question", "text": "banner", "picture": "place", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("Why do you feel your phone buzz when nobody called?", ["buzz", "nobody"]),                            # 1  hook (words = question): the odd thing everybody knows
 ("You feel that same buzz when you trade.", ["same", "trade."]),                                         # 2  the turn: a jump to trading that makes no sense yet
 ("Here's why.", ["why."]),                                                                               # 3
 ("In one hospital, two in three staff felt buzzes that never happened.", ["two", "three", "never"]),     # 4  the real reason, with one number (BMJ 2010: 68% of 169)
 ("Your brain hates missing a call, so it would rather fake one.", ["missing", "fake"]),                  # 5  signal detection: no misses means more false alarms
 ("Now you're waiting for a breakout.", ["waiting", "breakout."]),                                        # 6  the same mechanism in trading
 ("Every new high feels like that buzz.", ["high", "buzz."]),                                             # 7
 ("So you pick up. You buy.", ["pick", "buy."]),                                                          # 8
 ("But a new high is real. It's right there on the chart.", ["real.", "chart."]),                         # 9  rehook: the thing that feels like proof and is not
 ("Here's the strange part: let a coin draw the chart.", ["strange", "coin"]),                            # 10
 ("It still makes a new monthly high about three days a month.", ["monthly", "three"]),                   # 11 the number that teaches (odds.py)
 ("A coin calls you three times a month. You pick up every time.", ["three", "every"]),                   # 12 the ending: the same number on both sides, back to the phone
 ("Maybe the market never called. Maybe you were just waiting by the phone.", ["never", "waiting"]),      # 13 the line that is felt
]
PARAS = [[0], [1, 2], [3], [4], [5, 6], [7], [8], [9, 10], [11], [12]]      # sentence indices spoken in one breath
PAUSE = [0.24, 0.26, 0.22, 0.26, 0.22, 0.28, 0.24, 0.26, 0.45, 0.0]        # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                                  # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5, 6, 7], "rehook": [8], "body2": [9, 10], "lesson": [11, 12]}

# Open and close loops (Keith, 11 Dec 2026, SKILL.md §0): for each sentence, what the viewer was wondering that it answers, and the
# new question it leaves (ending with ?). Only the last line opens nothing, and it closes the hook's question.
LOOPS = [
 ("", "why do I feel a buzz when nobody called?"),                                          # 1
 ("what has my phone got to do with money?", "what buzz do I feel when I trade?"),          # 2
 ("do I really feel it?", "why, then?"),                                                    # 3
 ("is it just me?", "why would a brain feel buzzes that never happened?"),                  # 4
 ("why would it feel a fake buzz?", "so what is my fake buzz when I trade?"),               # 5
 ("where is the buzz in trading?", "what happens while I'm waiting?"),                      # 6
 ("what happens while I wait?", "so what do I do when it buzzes?"),                         # 7
 ("what do I do?", "was anybody really calling?"),                                          # 8
 ("was it a real call?", "so isn't a new high a real signal?"),                             # 9  rehook
 ("how can I tell if it's real?", "what does a coin's chart do?"),                          # 10
 ("what does a coin's chart do?", "so how often am I picking up for nothing?"),             # 11
 ("how often do I pick up for nothing?", "why do I keep picking up?"),                      # 12
 ("why do I feel a buzz when nobody called? (the hook)", ""),                               # 13
]

# The headline that stays on screen (OPEN text = banner): 2 lines, 10 words at most, *one* amber word. HOOK_SUB is the small tag on its top edge.
HOOK = ["Why your phone *buzzes*", "when nobody called"]
HOOK_SUB = "the phantom buzz"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["The market never *called*.", "You were waiting by the phone."]
LESSON_USE = "Before you act on a new high: could a coin have made it?"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
