# The Lucky Nine  (episode 85, turn format, SKILL.md §0; theme luck, Keith's topic focus of 15 Dec 2026: something odd from ordinary life -> a jump to trading -> the logic that joins them -> an ending that is felt)
# Mechanism both halves share: crowding at a lucky pick. People don't pick at random, so hundreds pick the same "lucky" spot, and when it
# hits they are all hit together: it looks rigged, and it was the crowd. On 1 Oct 2022 the Philippine Grand Lotto 6/55 drew 09-45-36-27-18-54,
# all multiples of nine, a number many bettors there hold lucky; hundreds bet that pattern (264 bets on 26 Sep), so the 236,091,188-peso
# jackpot was split 433 ways, 545,245 each, and the operator said "We have found nothing wrong" (Inquirer, GMA, Interaksyon, 2-3 Oct 2022).
# In trading the lucky number is the round number: stop-loss orders crowd just past round numbers (Osler, FRBNY Staff Report 150, 2002:
# executed stop-loss buy orders 14.3% in the ten prices just above a round number against 6.9% just below; stop-loss sell orders cluster just
# below), and when the price touches them they fire together, each sale pushing the price on to the next ("price cascades").
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 ../../hooklab.py pick` printed these for episode 85.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N")
OPEN = {"words": "quote", "text": "word", "picture": "place", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("“It's rigged,” says everyone, when 433 people win one jackpot.", ["rigged,”", "433", "jackpot."]),              # 1  hook (words = quote): the line everybody says
 ("You say it every time your stop-loss gets hit.", ["stop-loss", "hit."]),                                        # 2  the turn: a jump to trading that makes no sense yet
 ("Here's why.", ["why."]),                                                                                        # 3
 ("Every number was a multiple of nine, a lucky number there.", ["nine,", "lucky"]),                               # 4  the real reason (PCSO: bettors held on to 9, "considered to be a lucky number", and its multiples)
 ("Hundreds bet that pattern, so the jackpot split 433 ways.", ["Hundreds", "433"]),                               # 5  the number (433 winners, 545,245 pesos each)
 ("Your stop has a lucky nine too: the round number.", ["nine", "round"]),                                         # 6  the same mechanism in trading
 ("You set it just under, like the crowd.", ["under,", "crowd."]),                                                 # 7
 ("So when the price dips there, it feels like a hunt.", ["dips", "hunt."]),                                       # 8  rehook: the thing that feels like proof and is not
 ("But every stop there fires at once, pushing the price lower.", ["once,", "lower."]),                            # 9  the cascade (Osler 2002)
 ("Real orders show twice as many stops just past round numbers as before them.", ["twice", "past"]),              # 10 the number that teaches (14.3% against 6.9%)
 ("433 people shared one lucky nine. Your stop shares one round number.", ["shared", "round"]),                    # 11 the ending: the same crowd on both sides
 ("Maybe nobody hunted your stop. Maybe it just stood where everyone stands.", ["hunted", "everyone"]),            # 12 the line that is felt
]
PARAS = [[0], [1, 2], [3], [4], [5], [6], [7], [8], [9], [10], [11]]   # sentence indices spoken in one breath
PAUSE = [0.24, 0.26, 0.22, 0.26, 0.24, 0.22, 0.26, 0.22, 0.26, 0.45, 0.0]   # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                                 # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5, 6], "rehook": [7], "body2": [8, 9], "lesson": [10, 11]}

# Open and close loops (Keith, 11 Dec 2026, SKILL.md §0): for each sentence, what the viewer was wondering that it answers, and the
# new question it leaves (ending with ?). Only the last line opens nothing, and it closes the hook's question.
LOOPS = [
 ("", "433 winners of one jackpot: was it rigged?"),                                          # 1
 ("what has a lottery got to do with me?", "why would I call my stop-loss rigged?"),          # 2
 ("why?", "so how did 433 people win one jackpot?"),                                          # 3
 ("how did 433 people win?", "multiples of nine: so what?"),                                  # 4
 ("so what? was it rigged?", "a crowd's lucky number: what has that got to do with my stop?"),   # 5
 ("what has it got to do with my stop?", "a round number: where does my stop sit?"),          # 6
 ("where does my stop sit?", "and what happens when the price gets there?"),                  # 7
 ("what happens when the price gets there?", "isn't that a stop hunt?"),                      # 8  rehook
 ("isn't it a hunt?", "really? how many stops sit there?"),                                   # 9
 ("how many stops sit there?", "so was it the crowd all along?"),                             # 10
 ("was it the crowd?", "so who hunted my stop?"),                                             # 11
 ("433 winners: was it rigged? (the hook: no, the crowd stood in one place, and so did your stop)", ""),   # 12
]

# No banner and no hook card (OPEN text = word): one giant word on the first frame, the first words as captions under it from frame 0.
HOOK = None
HOOK_SUB = ""
WORD = "RIGGED?"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["Nobody *hunted* your stop.", "It stood where everyone stands."]
LESSON_USE = "Before you set a stop: is it just past a round number?"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
