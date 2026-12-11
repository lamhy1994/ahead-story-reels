# Ten Days Out  (episode 64, turn format, SKILL.md §0: something odd from ordinary life -> a jump to trading -> the logic that joins them -> an ending that is felt)
# Mechanism both halves share: unknowns pile up with every step ahead, so the further a forecast reaches, the less often one number is right.
# Plan a picnic ten days out and the forecast changes every time you look: a five-day forecast is right about nine times in ten, a ten-day
# one about half the time (NOAA), because every day ahead adds its own small errors and they grow (Lorenz's rounded number; Penn State METEO 3).
# A price target a year out stacks 365 days of unknown moves: for a coin that moves about 3% on a normal day, even the best possible target
# lands within 10% of the price a year later only about one time in seven (odds.py: 13.9%, exact; simulated).
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 ../../hooklab.py pick` printed these for episode 64.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N")
OPEN = {"words": "you", "text": "banner", "picture": "action", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("Plan a picnic 10 days out, and the forecast changes every time you look.", ["picnic", "10", "changes"]),   # 1  hook (words = you): the odd thing everybody knows
 ("You trust that same forecast when you trade.", ["same", "trade."]),                                           # 2  the turn: a jump to trading that makes no sense yet
 ("Here's why.", ["why."]),                                                                                      # 3
 ("Five days out, it's right about nine times in ten. 10 days out, about half.", ["nine", "half."]),           # 4  the real reason, with one number (NOAA)
 ("Every day ahead adds its own small errors, and they pile up.", ["small", "pile"]),                            # 5  why (Lorenz; Penn State)
 ("So a price target a year out has 365 days of them.", ["target", "365"]),                                         # 6  the same mechanism in trading
 ("But a target with a chart feels like a fact.", ["chart", "fact."]),                                           # 7  rehook: the thing that feels like proof and is not
 ("Say a coin moves about 3% on a normal day.", ["3%", "normal"]),                                               # 8
 ("A year out, even the best possible target lands within 10% only one time in seven.", ["best", "one", "seven."]),  # 9  the number that teaches (odds.py)
 ("You won't plan a picnic 10 days out. But you'll plan a year on one price.", ["picnic", "year", "price."]),   # 10 the ending: the same thing on both sides, back to the picnic
 ("Maybe nobody fooled you. Maybe nobody can see that far.", ["fooled", "far."]),                                # 11 the line that is felt
]
PARAS = [[0], [1, 2], [3], [4, 5], [6], [7], [8], [9], [10]]          # sentence indices spoken in one breath
PAUSE = [0.24, 0.26, 0.24, 0.28, 0.26, 0.22, 0.28, 0.45, 0.0]          # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                             # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5], "rehook": [6], "body2": [7, 8], "lesson": [9, 10]}

# Open and close loops (Keith, 11 Dec 2026, SKILL.md §0): for each sentence, what the viewer was wondering that it answers, and the
# new question it leaves (ending with ?). Only the last line opens nothing, and it closes the hook's question.
LOOPS = [
 ("", "why does the far forecast keep changing?"),                                           # 1
 ("what has a picnic got to do with me?", "what forecast do I trust when I trade?"),         # 2
 ("do I really trust one?", "why, then?"),                                                   # 3
 ("how wrong can a forecast be?", "why does it fall apart so fast?"),                        # 4
 ("why does it fall apart?", "so what is my forecast when I trade?"),                        # 5
 ("what forecast do I trust?", "so how far off can a target a year out be?"),                # 6
 ("is a target just a guess, then?", "but doesn't a chart make it real?"),                   # 7  rehook
 ("how far off can a year-long target be?", "so how often does a target land?"),             # 8
 ("how often does even a good target land?", "so why do I keep trusting one?"),              # 9
 ("why do I keep trusting it?", "so was I fooled?"),                                         # 10
 ("why does the far forecast keep changing? (the hook)", ""),                                # 11
]

# The headline that stays on screen (OPEN text = banner): 2 lines, 10 words at most, *one* amber word. HOOK_SUB is the small tag on its top edge.
HOOK = ["Why the 10-day forecast", "keeps *changing*"]
HOOK_SUB = "the far-away forecast"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["Nobody *fooled* you.", "Nobody can see that far."]
LESSON_USE = "Before you trust a price target: how many days away is it?"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
