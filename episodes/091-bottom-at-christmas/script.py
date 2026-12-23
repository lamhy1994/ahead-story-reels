# Bottom at Christmas  (episode 91, turn format, SKILL.md §0; theme luck, Keith's topic focus of 15 Dec 2026: something odd from ordinary life -> a jump to trading -> the logic that joins them -> an ending that is felt)
# Mechanism both halves share: over a long run luck fades and the edge decides, so time only helps the side with the edge. Of the 34
# Premier League teams bottom at Christmas, 30 went down and four stayed up (Opta Analyst, 21 Dec 2026; Sports Mole, 21 Dec 2026; PA via the
# Irish News, 20 Dec 2026), though at Christmas more games are left than played: in 2026 it is Manchester United, 11 points from 16 games, 22 to
# go. Bad first halves do improve a little (Kevin Pullein, Racing Post 2017: about six points), but the same team plays the rest. Day traders
# are the same: of the Brazilians who began day trading in 2013-2015 and kept at it for at least 300 days, 97% lost money, and the authors
# found no evidence of learning (Chague, De-Losso & Giovannetti, 'Day trading for a living?', 2019/2020). odds.py: a 52/48 coin as the example.
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 ../../hooklab.py pick` printed these for episode 91.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N")
OPEN = {"words": "record", "text": "captions", "picture": "place", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("Only four teams bottom of the Premier League at Christmas have ever stayed up.", ["four", "Christmas", "ever"]),   # 1  hook (words = record): 4 of 34
 ("And you say what their fans say, about your trading.", ["fans", "trading."]),                                     # 2  the turn: a jump to trading that makes no sense yet
 ("Here's why that fails.", ["fails."]),                                                                              # 3
 ("“There's still half a season to go.”", ["half", "season"]),                                                        # 4  what the fans say
 ("This year it's Manchester United: 22 games left, more than they've played.", ["United:", "22", "more"]),          # 5  the number: 16 played, 22 to go (Opta)
 ("But the same team plays them.", ["same", "team"]),                                                                 # 6  the real reason
 ("You lose all year and say there's still time.", ["lose", "time."]),                                                # 7  the same mechanism in trading
 ("Then one green week feels like the turnaround.", ["green", "turnaround."]),                                        # 8  rehook: the thing that feels like proof
 ("But time only helps the side with the edge.", ["only", "edge."]),                                                  # 9
 ("Day traders in Brazil who lasted 300 days? 97 in 100 lost money.", ["300", "97", "lost"]),                         # 10 the number that teaches (Chague et al.)
 ("More games rarely save the same team. More days didn't save the same trades.", ["same", "team.", "trades."]),      # 11 the ending: the same word on both sides, back in the stadium
 ("Maybe it isn't the season. Maybe it's your team.", ["season.", "your", "team."]),                                  # 12 the line that is felt
]
PARAS = [[0], [1, 2], [3], [4], [5], [6], [7], [8], [9], [10], [11]]           # sentence indices spoken in one breath
PAUSE = [0.24, 0.26, 0.22, 0.22, 0.24, 0.24, 0.26, 0.22, 0.26, 0.45, 0.0]      # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                                     # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5, 6], "rehook": [7], "body2": [8, 9], "lesson": [10, 11]}

# Open and close loops (Keith, 11 Dec 2026, SKILL.md §0): for each sentence, what the viewer was wondering that it answers, and the
# new question it leaves (ending with ?). Only the last line opens nothing, and it closes the hook's question.
LOOPS = [
 ("", "only four ever? and who is bottom this year?"),                                                   # 1
 ("what has football got to do with me?", "what do their fans say, and why would I say it too?"),         # 2
 ("do I really say it?", "why does it fail?"),                                                           # 3
 ("what do their fans say?", "but isn't that true?"),                                                     # 4
 ("isn't it true? and who is it this year?", "then why do almost all of them go down?"),                  # 5
 ("why do they go down?", "and what has that got to do with my trading?"),                                # 6
 ("what has it got to do with my trading?", "but isn't there still time?"),                               # 7
 ("", "one green week: isn't that the turnaround?"),                                                      # 8  rehook
 ("isn't one green week the turnaround?", "what edge? and does time help me at all?"),                    # 9
 ("does time help at all?", "so what do that team and I have in common?"),                                # 10
 ("what do we have in common?", "so if it isn't time, what is it?"),                                      # 11
 ("why do so few survive? (the hook: it was never the season, it's the team, and mine too)", ""),       # 12
]

# No banner, no card, no word (OPEN text = captions): the first words run as captions from frame 0; HOOK_SUB is the small chip at y 472.
HOOK = None
HOOK_SUB = "this year: man utd · 20th"
WORD = None

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["It isn't the *season*.", "Maybe it's your team."]
LESSON_USE = "Ask: what changes next year, besides the date?"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
