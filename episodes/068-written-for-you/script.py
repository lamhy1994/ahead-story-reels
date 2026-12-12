# Written for You  (episode 68, turn format, SKILL.md §0: something odd from ordinary life -> a jump to trading -> the logic that joins them -> an ending that is felt)
# Mechanism both halves share: words vague enough to fit almost anyone (or any outcome) feel written for you, because you supply the fit.
# Forer gave 39 students what he said would be personal readings; all got the same text, put together from a newsstand astrology book,
# and they rated its accuracy 4.26 out of 5 (Wikipedia, 'Bertram Forer' and 'Forer effect'; SciTechDaily 2022; Psychology Today 2010).
# A market call like "big move coming" fits a rise and a fall alike, so whoever made it seems to have "called it"; when calls could be
# checked, 68 market forecasters were right on 48% of 6,627 calls (Bailey, Borwein, Salehipour & Lopez de Prado; CXO Advisory's data).
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 ../../hooklab.py pick` printed these for episode 68 (words = versus is new: retired question, 13 Dec 2026).
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N")
OPEN = {"words": "versus", "text": "banner", "picture": "action", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("Your horoscope, or your friend's: which sounds more like you?", ["horoscope,", "friend's:"]),           # 1  hook (words = versus): two sides, the viewer picks "mine"
 ("You make the same pick every time you trade.", ["same", "trade."]),                                     # 2  the turn: a jump to trading that makes no sense yet
 ("Here's why.", ["why."]),                                                                                # 3
 ("A psychologist promised 39 students a personal reading.", ["39", "personal"]),                          # 4  the test (Forer, 1948-49)
 ("Everyone got the same one, from an astrology book.", ["same", "astrology"]),                            # 5  the odd answer
 ("They rated it 4.3 out of 5 for accuracy.", ["4.3", "accuracy."]),                                       # 6  the number of the everyday half
 ("Now read a trading call: big move coming.", ["trading", "big"]),                                        # 7  the same mechanism in trading
 ("Up, they called it. Down, they called it.", ["Up,", "Down,"]),                                          # 8  rehook: the thing that feels like proof and is not
 ("But what happens when a call can actually be wrong?", ["wrong?"]),                                      # 9  the biggest question
 ("One study scored 68 market forecasters, call by call.", ["68", "call"]),                                # 10 Bailey et al.: 6,627 calls (CXO's data)
 ("They were right 48% of the time.", ["48%"]),                                                            # 11 the number that teaches
 ("One reading fit 39 students. One call fits every chart.", ["One", "every"]),                            # 12 the ending: the same number on both sides
 ("Maybe they never saw your future. Maybe you saw yourself in their words.", ["future.", "yourself"]),    # 13 the line that is felt
]
PARAS = [[0], [1, 2], [3], [4, 5], [6, 7], [8], [9, 10], [11], [12]]     # sentence indices spoken in one breath
PAUSE = [0.24, 0.26, 0.2, 0.26, 0.28, 0.22, 0.26, 0.45, 0.0]             # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                               # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5, 6], "rehook": [7], "body2": [8, 9, 10], "lesson": [11, 12]}

# Open and close loops (Keith, 11 Dec 2026, SKILL.md §0): for each sentence, what the viewer was wondering that it answers, and the
# new question it leaves (ending with ?). Only the last line opens nothing, and it closes the hook's question.
LOOPS = [
 ("", "mine, surely: which one does sound more like me?"),                                   # 1
 ("what has a horoscope got to do with me?", "what pick do I make when I trade?"),            # 2
 ("do I really?", "why, then?"),                                                              # 3
 ("why?", "what did the readings say?"),                                                      # 4
 ("what did they get?", "did anyone notice?"),                                                # 5
 ("did anyone notice?", "so what has that got to do with my trades?"),                        # 6
 ("what has it got to do with trading?", "what's wrong with a call like that?"),              # 7
 ("what's wrong with it?", "so are they ever really right?"),                                 # 8  rehook
 ("are they ever right?", "how would anyone find out?"),                                      # 9
 ("how would anyone find out?", "and how did they do?"),                                      # 10
 ("how did they do?", "then why did I believe them?"),                                        # 11
 ("why did I believe them?", "so what was I really reading?"),                                # 12
 ("which one sounds more like me? (the hook: any of them, because I see myself in the words)", ""),   # 13
]

# The headline that stays on screen (OPEN text = banner): 2 lines, 10 words at most, *one* amber word. HOOK_SUB is the small tag on its top edge.
HOOK = ["Your horoscope,", "or your *friend's*?"]
HOOK_SUB = "the pier · fortune machine"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["They never saw your *future*.", "You saw yourself in their words."]
LESSON_USE = "Before you follow a call: what would prove it wrong?"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
