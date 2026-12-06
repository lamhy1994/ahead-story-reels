# Everyone's Number  (episode 49, turn format, evergreen: SKILL.md §0)
# Mechanism both halves share (crowding at a round number): a round number turns into everyone's goal, so many people's choices pile up
# on the same few numbers. Marathons: in 9,524,071 finishing times (mostly US and Canada, 1970-2013), "There are 51.4%, 21.7%, and 29.6%
# more finishers in the 1 minute bin before 3:00, 3:30, and 4:00, respectively, than the 1 minute bin after these round numbers"; 92,970
# finished in the minute before 4:00, 71,682 in the minute after; runners on pace for a round number are more likely to speed up at the end
# (Allen, Dechow, Pope & Wu, NBER Working Paper 20343, 2014, p. 12 and p. 3; Management Science 2017). Trading: at one big dealing bank,
# "9.3 percent of take-profit orders are executed exactly at 00"; under no clustering "each frequency [would be] at about 1 percent"
# (Osler, FRBNY Staff Report 125, 2001, pp. 14 and 18; Journal of Finance 58(5), 2003: "Take-profit orders cluster particularly strongly
# at round numbers"; Staff Report 150: 9.9% by value). Said to you as a habit: your target sits on a round number.
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 hooklab.py pick` printed FORMAT, OPEN and CTA_ARM for episode 49.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N"); the last card carries the closing line
OPEN = {"words": "scene", "text": "captions", "picture": "action", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("Near the finish, you and everyone around you sprint at once.", ["finish,", "sprint", "once."]),      # 1  hook (words = scene: a moment, present tense, no figure), said to you
 ("You set trading targets the same way.", ["trading", "targets"]),                                     # 2  the turn: a jump to trading that makes no sense yet
 ("Here's why.", ["why."]),                                                                              # 3
 ("In millions of marathon times, finishes pile up just before four hours.", ["millions", "pile", "four"]),   # 4  the reason behind the odd thing (Allen, Dechow, Pope & Wu)
 ("Thirty percent more in the minute before than the minute after.", ["Thirty", "before", "after."]),   # 5  its number: 92,970 against 71,682 (29.6%)
 ("Four hours is just round. So everyone aims for it.", ["round.", "everyone"]),                         # 6  a round number is a goal (a reference point)
 ("Prices have round numbers too. That's where your target goes.", ["Prices", "target"]),                # 7  the same mechanism in trading, said to you
 ("But the price keeps turning there. A signal, right?", ["turning", "signal,"]),                         # 8  rehook: the thing that feels like proof and is not
 ("That's not a signal. That's a crowd.", ["crowd."]),                                                   # 9
 ("At one big bank, one profit target in ten sat on a price ending in double zero.", ["ten", "double", "zero."]),   # 10 the number that teaches (Osler: 9.3% of take-profits at 00)
 ("Spread evenly, it'd be one in a hundred.", ["evenly,", "hundred."]),                                  # 11 (Osler: about 1% for each two-digit ending)
 ("Double zero on a clock makes a crowd sprint. On a chart, a crowd sells.", ["clock", "chart,", "sells."]),   # 12 the ending: the same double zero on both sides
 ("Maybe your target was never yours. Maybe it was everyone's.", ["never", "everyone's."]),              # 13 the line that is felt
]
PARAS = [[0], [1, 2], [3], [4], [5], [6], [7, 8], [9, 10], [11], [12]]   # sentence indices spoken in one breath
PAUSE = [0.24, 0.26, 0.22, 0.26, 0.24, 0.28, 0.26, 0.30, 0.45, 0.0]     # silence after each paragraph (s); longer before the last line
TAIL = 2.8                                                              # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5, 6], "rehook": [7], "body2": [8, 9, 10], "lesson": [11, 12]}

# OPEN text = captions: no headline box; HOOK_SUB is the small chip at y 472 for the first seconds.
HOOK_SUB = "marathon · the four-hour mark"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["Your target was never *yours*.", "It was everyone's."]
LESSON_USE = "Before you set a target: who else picked that number?"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
