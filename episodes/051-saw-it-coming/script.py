# Saw It Coming  (episode 51, turn format, evergreen: SKILL.md §0)
# Mechanism both halves share (hindsight bias, "creeping determinism"): once you know the ending, it looks as if it was always
# coming, and you cannot get back how unsure you were. After the final whistle the result looks obvious; after the drop, the top
# looks obvious. Fischhoff's classic study: people read a page of history with four possible endings; those told which one
# happened rated it more likely ("receipt of such outcome knowledge was found to increase the postdicted likelihood of reported
# events"), and "Judges were, however, largely unaware of the effect" (Fischhoff 1975, JEP:HPP 1(3) 288-299, abstract; his 1974
# Oregon Research Institute report "Hindsight: Thinking Backward?"); Roese & Vohs, Perspectives on Psychological Science 2012:
# "the belief that an event is more predictable after it becomes known than it was before it became known"; bystanders "as in
# electoral or sports defeats" claim heightened foreseeability (p. 416). Trading: an old chart shows its ending; in 85 investment
# bankers in London and Frankfurt "more biased agents have lower performance" (Biais & Weber, Management Science 2009).
# The dozen new highs are ours (odds.py): a year of daily coin flips, median 12 new highs (average 14.8), one of them the top.
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 hooklab.py pick` printed FORMAT, OPEN and CTA_ARM for episode 51.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N"); the last card carries the closing line
OPEN = {"words": "scene", "text": "banner", "picture": "place", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("Final whistle, and everyone around you says they saw it coming.", ["whistle,", "saw", "coming."]),          # 1  hook (words = scene: a moment, present tense, no figure), said to you
 ("You do the same thing with every chart you trade.", ["same", "chart"]),                                       # 2  the turn: a jump to trading that makes no sense yet
 ("Here's why.", ["why."]),                                                                                      # 3
 ("Once you know the ending, memory rewrites what you expected.", ["ending,", "rewrites"]),                      # 4  the reason behind the odd thing (hindsight bias)
 ("In one study, people told which of four endings happened rated it more likely.", ["four", "likely."]),        # 5  its number: four endings (Fischhoff 1975)
 ("And most never noticed.", ["never"]),                                                                         # 6  "largely unaware"
 ("An old chart shows its ending, so the top looks obvious.", ["ending,", "obvious."]),                          # 7  the same mechanism in trading
 ("But an obvious top feels like proof you'll spot the next one.", ["proof", "next"]),                           # 8  rehook: the thing that feels like proof and is not
 ("It isn't.", ["isn't."]),                                                                                      # 9
 ("A chart of coin flips makes about a dozen new highs a year.", ["coin", "dozen"]),                             # 10 the number that teaches (odds.py)
 ("Only one is the top. Before the drop, they look alike.", ["one", "alike."]),                                  # 11
 ("After the whistle, everyone knew the winner. After the drop, everyone knew the top.", ["winner.", "top."]),   # 12 the ending: back in the crowd, the same on both sides
 ("Maybe you never missed the top. Maybe it was only obvious afterwards.", ["missed", "afterwards."]),          # 13 the line that is felt
]
PARAS = [[0], [1, 2], [3], [4, 5], [6], [7, 8], [9, 10], [11], [12]]   # sentence indices spoken in one breath
PAUSE = [0.24, 0.26, 0.22, 0.26, 0.26, 0.26, 0.30, 0.45, 0.0]         # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                            # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5, 6], "rehook": [7], "body2": [8, 9, 10], "lesson": [11, 12]}

# The headline that stays on screen (OPEN text = banner): 2 lines, 10 words at most, *one* amber word. HOOK_SUB is the small tag on its top edge.
HOOK = ["After the match, everyone", "*knew* who would win"]
HOOK_SUB = "hindsight bias"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["You never *missed* the top.", "It was only obvious afterwards."]
LESSON_USE = "Before you trust an old chart: cover the right half. Still obvious?"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
