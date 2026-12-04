# Still in the Pipe  (episode 44, turn format, evergreen: SKILL.md §0)
# Mechanism both halves share: a delay. You react to a signal that left its source a while ago, so every reaction lands late and
# overshoots. In the shower the water you feel left the tap a few seconds ago, so you keep turning until all your turns arrive at once:
# too hot, then too cold (Chris Budd, "The shower equation: Dealing with delay", Plus magazine, University of Cambridge, 27 May 2021;
# John Morecroft, Strategic Modelling and Business Dynamics, Wiley 2007, ch. 2.3 and 4). On a chart every move already happened, so
# buying after a rise and selling after a drop lands late: over the 10 years to Dec 2025 US funds returned 9.9% a year and the average
# dollar in them earned 8.7%, the difference coming from the timing of buys and sells, and the less volatile the fund the smaller the
# gap (0.4 points a year for the calmest fifth, 2.1 for the wildest) (Morningstar, Mind the Gap 2026, Jeffrey Ptak, Aug 2026).
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 hooklab.py pick` printed FORMAT, OPEN and CTA_ARM for episode 44.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N"); the last card carries the closing line
OPEN = {"words": "scene", "text": "banner", "picture": "action", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("You turn the shower hotter, and hotter, until it burns.", ["hotter,", "burns."]),           # 1  hook: a cold open in the moment (words = scene), said to you
 ("You do the same thing with your money.", ["same", "money."]),                                  # 2  the turn: a jump to money that makes no sense yet
 ("Here's why.", ["why."]),                                                                        # 3
 ("The water you feel left the tap seconds ago.", ["feel", "seconds"]),                           # 4  the reason behind the odd thing: a delay in the pipe
 ("So you keep turning, and it all arrives at once.", ["turning,", "once."]),                     # 5  ... every turn lands late, then together
 ("A chart is old water too.", ["chart", "old"]),                                                  # 6  the same mechanism with money
 ("See a rise, you buy. See a drop, you sell.", ["rise,", "drop,"]),                               # 7
 ("But that's just reacting fast, right?", ["fast,"]),                                             # 8  rehook: the thing that feels like proof and is not
 ("It's reacting late.", ["late."]),                                                               # 9
 ("One study tracked US funds for ten years.", ["study", "ten"]),                                  # 10 the number that teaches (Morningstar, Mind the Gap 2026)
 ("The funds made 9.9% a year.", ["9.9%"]),                                                        # 11
 ("The people in them, 8.7%.", ["people", "8.7%."]),                                               # 12
 ("The gap came from when they bought and sold.", ["when"]),                                       # 13
 ("The wilder the fund, the bigger the gap.", ["wilder", "bigger"]),                                 # 14 (calmest fifth 0.4 points a year, wildest 2.1)
 ("Same water, same funds. Only the hand on the tap changed.", ["Same", "hand"]),                   # 15 the ending: back at the shower, the same on both sides
 ("Maybe the water was never too hot. Maybe you just kept turning the tap.", ["never", "turning"]), # 16 the line that is felt
]
PARAS = [[0], [1, 2], [3, 4], [5, 6], [7, 8], [9, 10, 11], [12], [13], [14], [15]]   # sentence indices spoken in one breath
PAUSE = [0.24, 0.24, 0.24, 0.26, 0.26, 0.24, 0.22, 0.3, 0.45, 0.0]                    # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                                            # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5, 6], "rehook": [7], "body2": [8, 9, 10, 11, 12, 13], "lesson": [14, 15]}

# OPEN text = banner: the headline that stays on screen (2 lines, 10 words at most, *one* amber word); HOOK_SUB is the small tag on its top edge.
HOOK = ["Why the shower goes", "too *hot*, then too cold"]
HOOK_SUB = "the shower problem"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["The water was never too *hot*.", "You just kept turning the tap."]
LESSON_USE = "Before you chase a move: how long ago did it start?"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
