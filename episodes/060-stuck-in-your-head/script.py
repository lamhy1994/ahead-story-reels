# Stuck in Your Head  (episode 60, turn format, SKILL.md §0: something odd from ordinary life -> a jump to trading -> the logic that joins them -> an ending that is felt)
# Mechanism both halves share: familiarity (the mere exposure effect). The more often you meet something, the more you like and trust it,
# though you know nothing more about it. A song you heard as noise a week ago is one you sing along to now (Zajonc 1968: words people didn't know,
# seen up to 25 times, were guessed to mean something better the more often they had been seen); a coin you see in your feed every day starts to
# feel like a coin you know, so you buy it. Investors buy the familiar too: a broker's customers were more than twice as likely to own its shares,
# more so the longer they had been customers, and their picks did no better (Keloharju, Knüpfer & Linnainmaa, Review of Financial Studies 2012).
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 ../../hooklab.py pick` printed these for episode 60.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N")
OPEN = {"words": "clock", "text": "banner", "picture": "action", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("A week ago that song was just noise. Now you're singing along.", ["week", "noise.", "singing"]),          # 1  hook: the odd thing everybody knows (words = clock)
 ("You pick trades the same way.", ["trades", "same"]),                                                     # 2  the turn: a jump to trading that makes no sense yet
 ("Here's why.", ["why."]),                                                                                 # 3
 ("In a classic test, people saw words they didn't know, up to 25 times.", ["words", "25"]),                # 4  the real reason behind the odd thing, with its number (Zajonc 1968)
 ("The more they'd seen a word, the more they guessed it meant something good.", ["seen", "good."]),        # 5
 ("Now scroll. Same coin, every day, every feed.", ["scroll.", "every"]),                                   # 6  the same mechanism in trading
 ("Soon it feels like a coin you know.", ["know."]),                                                        # 7
 ("So you buy it.", ["buy"]),                                                                               # 8
 ("But knowing its name feels like knowing it.", ["name", "knowing"]),                                      # 9  rehook: the thing that feels like proof
 ("It isn't. In one study, a broker's customers were twice as likely to own its shares.", ["isn't.", "twice", "shares."]),  # 10 the number that teaches (Keloharju et al. 2012)
 ("Their picks were no better.", ["better."]),                                                              # 11 (customers' returns in broker stocks: no different)
 ("In a song, you call it catchy. In a coin, you call it conviction.", ["catchy.", "conviction."]),         # 12 the ending: the same thing on both sides
 ("Maybe you never picked that coin. Maybe it just got stuck in your head.", ["picked", "stuck"]),          # 13 the line that is felt
]
PARAS = [[0], [1, 2], [3], [4], [5, 6, 7], [8], [9, 10], [11], [12]]  # sentence indices spoken in one breath
PAUSE = [0.24, 0.28, 0.20, 0.26, 0.26, 0.24, 0.30, 0.45, 0.0]        # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                            # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5, 6, 7], "rehook": [8], "body2": [9, 10], "lesson": [11, 12]}

# OPEN text = banner: the headline stays at the top for the whole video; HOOK_SUB is the small tag on its top edge.
HOOK = ["Why the song you ignored", "gets stuck in your *head*"]
HOOK_SUB = "the mere exposure effect"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["You never *picked* that coin.", "It got stuck in your head."]
LESSON_USE = "Before you trade it: what do you know besides its name?"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
