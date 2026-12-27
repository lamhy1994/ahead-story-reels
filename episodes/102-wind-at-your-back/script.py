# Wind at Your Back  (episode 102, turn format, SKILL.md §0; theme luck, Keith's topic focus of 15 Dec 2026: something odd from ordinary life -> a jump to trading -> the logic that joins them -> an ending that is felt)
# Mechanism both halves share: luck against skill through a shared push. A wind behind every shot (a market rising under every buy)
# carries them all the same way, so a record made in it looks like the player's skill; turn the push around and the record is gone.
# The longest drive in tournament golf, 515 yards (1974 U.S. National Seniors Open, Las Vegas), came from a 64-year-old with a tailwind of
# about 25 mph (his own estimate, Sports Illustrated, 20 Nov 2000) or 27 mph (AP obituary, 28-29 Nov 2005) on a flat 450-yard par 4: the ball
# ran past the green (SI: one hop on the green, then 65 yards beyond it; AP: "the ball ran well clear of the green 450 yards away").
# The trading numbers are worked out in odds.py (an example, checked by simulation): in a month that rises a fifth, with a daily swing of 3%,
# buying on a random day and selling a week later wins about 70% of the time ("about seven in ten"); with the same push the other way
# (the month falls by 1/1.2), about 30% ("three"). How a shared push works, not a claim about any real coin, month or trader.
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 hooklab.py pick` printed these for episode 102.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N")
OPEN = {"words": "record", "text": "captions", "picture": "action", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("The longest drive in tournament golf came from a 64-year-old.", ["longest", "drive", "64-year-old."]),          # 1  hook (words = record): the odd thing, already happening
 ("Your best trades were hit the same way.", ["trades", "same", "way."]),                                          # 2  the turn: a jump to trading that makes no sense yet
 ("Here's why.", ["why."]),                                                                                         # 3
 ("He had a wind of about 25 miles an hour at his back.", ["wind", "25", "back."]),                                # 4  the reason: the tailwind (SI 2000: about 25 mph; AP 2005: 27 mph)
 ("On a flat 450-yard hole, his ball rolled right past the green.", ["450-yard", "past", "green."]),               # 5  ... and what it did (SI; AP)
 ("In trading, the wind is the whole market.", ["trading,", "wind", "market."]),                                   # 6  the same mechanism in trading
 ("When it rises, every buy gets a push.", ["rises,", "every", "push."]),                                          # 7
 ("So you win seven trades in ten, and it feels like skill.", ["seven", "ten,", "skill."]),                        # 8  rehook: the thing that feels like proof
 ("But in a rising month, random buys win about seven in ten too.", ["rising", "random", "seven"]),                # 9  the number that teaches (odds.py: 70%)
 ("Turn the wind around, and it's no record. Turn the market, and seven wins become three.", ["wind", "record.", "three."]),   # 10 the ending: back on the tee, then the same push reversed (odds.py: 30%)
 ("Maybe you weren't that good. Maybe the wind was just at your back.", ["good.", "wind", "back."]),               # 11 the line that is felt
]
PARAS = [[0], [1, 2], [3], [4], [5, 6], [7], [8], [9], [10]]          # sentence indices spoken in one breath
PAUSE = [0.24, 0.26, 0.24, 0.28, 0.26, 0.22, 0.30, 0.45, 0.0]        # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                           # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5, 6], "rehook": [7], "body2": [8], "lesson": [9, 10]}

# Open and close loops (Keith, 11 Dec 2026, SKILL.md §0): for each sentence, what the viewer was wondering that it answers, and the
# new question it leaves (ending with ?). Only the last line opens nothing, and it closes the hook's question.
LOOPS = [
 ("", "how does a 64-year-old outhit everyone?"),                                                     # 1
 ("what has golf got to do with me?", "how were my trades hit like that?"),                           # 2
 ("were they?", "why, then?"),                                                                        # 3
 ("how does a 64-year-old outhit everyone?", "how much can a wind really do?"),                       # 4
 ("how much can a wind do?", "so what is the wind in my trades?"),                                    # 5
 ("what is the wind in my trades?", "how does the market push me?"),                                  # 6
 ("how does the market push me?", "but aren't my wins still mine?"),                                  # 7
 ("aren't my wins mine?", "is seven in ten skill, then?"),                                            # 8  rehook
 ("is seven in ten skill?", "so what happens when the market turns?"),                                # 9
 ("what happens when it turns?", "so were my wins ever mine?"),                                       # 10
 ("how does a 64-year-old outhit everyone? (the wind at his back did most of it; maybe it did yours)", ""),   # 11
]

# OPEN text = captions: no card; the first words show as captions from frame 0. HOOK_SUB is the small chip under them for the first seconds.
HOOK = None
HOOK_SUB = "515 yards · Las Vegas, 1974"
WORD = None

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["You weren't that *good*.", "The wind was at your back."]
LESSON_USE = "Before you call it skill, check what the whole market did."

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
