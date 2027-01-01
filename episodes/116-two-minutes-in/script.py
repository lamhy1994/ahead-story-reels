# Two Minutes In  (episode 116, turn format, theme luck; SKILL.md §0)
# Everyday half: one-nil after two minutes, and the pub is already singing. The team that scores first wins "just below 70%" of league
# matches (CIES Football Observatory, Weekly Post 293, 27 Apr 2020: 92 top divisions, 1 Jan 2015 - 31 Dec 2019; Premier League 71.1%,
# Bundesliga 67.8%); in the Chinese Super League 2014-18, 66.31% won, 20.70% drew, 12.99% lost (Liu et al., Frontiers in Psychology 12,
# 2021, 1,116 matches). Two EQUAL teams with random goals give the first scorer about two wins in three (Haigh, "On the ball", Plus
# Magazine, May 2002: 0.717 at 2 goals a game down to 0.646 at 3.4; odds.py reproduces both and gives 0.675 at 2.7), because a football
# game has so few goals (Premier League seasons 2.45 to 2.8+ a game: Opta Analyst, 26 Sep 2025) that one goal is about a third of the score.
# Trading half: reading your first week of the trading year as a sign of the year. A week is one of fifty-two: with no edge (52 independent
# weeks that average zero), a winning first week ends in a winning year about 54 times in 100, a losing one about 46 (odds.py: exact
# 0.5443 for normal weeks; 0.535 with fat tails; 0.545 for weeks of ten coin-flip trades of random size).
# Mechanism both share: how much a head start tells you depends on how big a share of the whole it is (part of the total: a goal is a third
# of a match, a week a fifty-second of a year).
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 hooklab.py pick` printed these for episode 116.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N")
OPEN = {"words": "climax", "text": "captions", "picture": "place", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("One-nil after two minutes, eighty-eight still to play, and the pub is already singing.", ["One-nil", "still", "singing."]),   # 1  hook (words = climax): the result held back
 ("You'll do the same with your first week of trades.", ["same", "trades."]),                                                  # 2  the turn: a jump to trading that makes no sense yet
 ("Here's why.", ["why."]),                                                                                                   # 3
 ("The team that scores first wins about seven matches in ten.", ["first", "seven"]),                                          # 4  CIES: just below 70% (92 leagues, 2015-19)
 ("Even between equal teams, with random goals, the first scorer wins two games in three.", ["equal", "two"]),                        # 5  Haigh 2002; odds.py 0.675 at 2.7 goals
 ("With so few goals, one goal is a third of the score.", ["few", "third"]),                                                    # 6  the real reason: the lead is a big share of the total
 ("So a winning first week feels just as big.", ["winning", "big."]),                                                           # 7  the same feeling in trading
 ("But a week is one of fifty-two.", ["week", "fifty-two."]),                                                                   # 8  rehook: the share is tiny
 ("With no edge, a winning first week ends in a winning year fifty-four times in a hundred.", ["fifty-four"]),                  # 9  the number that teaches (odds.py)
 ("One goal can decide a match. One week can't decide a year.", ["match.", "year."]),                                           # 10 the same number on both sides: one goal, one week
 ("Maybe you haven't won or lost yet. Maybe it's just two minutes in.", ["won", "two"]),                                       # 11 the line that is felt (closes the hook: it is still early)
]
PARAS = [[0], [1, 2], [3], [4], [5], [6], [7], [8], [9], [10]]           # sentence indices spoken in one breath
PAUSE = [0.24, 0.24, 0.22, 0.22, 0.24, 0.22, 0.24, 0.26, 0.42, 0.0]      # silence after each paragraph (s); longer before the last line
TAIL = 3.6                                                               # the last card: the check line, then the pointer, each read once
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5, 6], "rehook": [7], "body2": [8], "lesson": [9, 10]}

# Open and close loops (Keith, 11 Dec 2026, SKILL.md §0): for each sentence, what the viewer was wondering that it answers, and the
# new question it leaves (ending with ?). Only the last line opens nothing, and it closes the hook's question.
LOOPS = [
 ("", "is it too early to sing?"),                                                        # 1
 ("what has a football match got to do with me?", "what same thing?"),                    # 2
 ("is it really the same?", "why, then?"),                                               # 3
 ("is it too early to sing?", "is that just the better team winning?"),                  # 4
 ("is it just the better team?", "then why does one goal matter so much?"),              # 5
 ("why does one goal matter so much?", "so what is my first goal?"),                     # 6
 ("what is my version of the first goal?", "does a good first week mean a good year?"),  # 7
 ("", "so how much does one week tell me?"),                                             # 8  rehook
 ("how much does one week tell me?", "so should I be singing?"),                         # 9
 ("should I be singing after one good week?", "so where does that leave my year?"),      # 10
 ("is it too early to sing? (the hook)", ""),                                            # 11
]

# OPEN text = captions: no card; the first words show as captions from frame 0. HOOK_SUB is the small chip under them for the first seconds.
HOOK = None
HOOK_SUB = "your local · kick-off + 2 min"
WORD = None

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["You haven't won or lost yet.", "It's just *two minutes* in."]
LESSON_USE = "Before you change anything: is it the year, or one week of 52?"
# The pointer card (Keith, 29 Dec 2026; SKILL.md §0, "The pointer card"), copied exactly as SKILL.md gives it from 30 Dec 2026.
POINTER = ("Run your own numbers", "tap @ahead.learn ↙ then the link")

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
