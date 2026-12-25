# Forty Facts  (episode 96, turn format, SKILL.md §0; theme luck, Keith's topic focus of 15 Dec 2026: something odd from ordinary life -> a jump to trading -> the logic that joins them -> an ending that is felt)
# Mechanism both halves share: more information raises confidence faster than accuracy (the illusion of knowledge), and in a game run
# largely by chance the extra facts cannot add hits, only certainty. Eight experienced racing handicappers predicted the same 40 past races
# four times, with 5, 10, 20 and 40 facts per horse (their own picks from a list of 88): "average accuracy of predictions remained the same
# regardless of how much information", while all "expressed steadily increasing confidence"; with five facts their confidence "was well
# calibrated with their accuracy, but they became overconfident as additional information was received" (Slovic 1973, unpublished, as
# told in Heuer, Psychology of Intelligence Analysis, CIA 1999, ch. 5; the same pattern: Tsai, Klayman & Hastie, OBHDP 2008: "when judges
# receive more information, their confidence increases more than their accuracy"; Oskamp 1965, clinical psychologists). Traders: 1,607
# investors who switched from phone-based to online trading in the 1990s ("Online investors have access to vast quantities of
# information") traded more actively, more speculatively and less profitably, from "beating the market by more than 2% annually" to
# "lagging the market by more than 3% annually" (Barber & Odean, 'Online investors: do the slow die first?', RFS 15(2), 2002: overconfidence
# "augmented by self-attribution bias and the illusions of knowledge and control").
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 hooklab.py pick` printed these for episode 96.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N")
OPEN = {"words": "clock", "text": "word", "picture": "place", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("Ten minutes before the race, more homework won't pick you more winners.", ["homework", "winners."]),          # 1  hook (words = clock): ten minutes before the race
 ("Your trading screen has the same problem.", ["trading", "problem."]),                                          # 2  the turn: a jump to trading that makes no sense yet
 ("Here's why.", ["why."]),                                                                                        # 3
 ("Racing experts picked the same races four times, with more facts each time.", ["experts", "four", "facts"]),   # 4  the real reason: the handicapper experiment (Slovic 1973, in Heuer)
 ("Five facts, ten, twenty, forty: their winners stayed flat.", ["forty:", "flat."]),                             # 5  accuracy stayed the same
 ("Only their confidence climbed, until it ran ahead of their hits.", ["confidence", "ahead"]),                    # 6  confidence rose to overconfidence
 ("But every new fact felt like proof. None of them was.", ["proof.", "None"]),                                        # 7  rehook: the thing that feels like proof and is not
 ("So investors who moved from phoning a broker to trading online got far more information.", ["online", "information."]),   # 8  the same mechanism in trading (Barber & Odean 2002: "vast quantities of information")
 ("And they traded more.", ["traded", "more."]),                                                 # 9  "more actively, more speculatively"
 ("Before, they beat the market by over 2% a year. Online, they trailed it by over 3%.", ["beat", "trailed", "3%."]),   # 10 the number that teaches
 ("Forty facts didn't find more winners. Forty charts won't either.", ["Forty", "charts"]),                        # 11 the ending: the same number on both sides
 ("Maybe the extra chart isn't making you right. Maybe it's just making you brave.", ["right.", "brave."]),        # 12 the line that is felt
]
PARAS = [[0], [1, 2], [3], [4, 5], [6], [7, 8], [9], [10], [11]]          # sentence indices spoken in one breath
PAUSE = [0.26, 0.24, 0.22, 0.28, 0.24, 0.22, 0.26, 0.45, 0.0]          # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                             # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5], "rehook": [6], "body2": [7, 8, 9], "lesson": [10, 11]}

# Open and close loops (Keith, 11 Dec 2026, SKILL.md §0): for each sentence, what the viewer was wondering that it answers, and the
# new question it leaves (ending with ?). Only the last line opens nothing, and it closes the hook's question.
LOOPS = [
 ("", "why wouldn't more homework pick more winners?"),                                                  # 1
 ("what has a horse race got to do with me?", "what problem does my trading screen have?"),             # 2
 ("does it really?", "why, then?"),                                                                     # 3
 ("who says more homework doesn't help?", "did they pick more winners each time?"),                     # 4
 ("did they pick more winners?", "so did anything change at all?"),                                     # 5
 ("did anything change?", "what's wrong with feeling surer?"),                                          # 6
 ("", "so what happens when a trader feels that proof?"),                                               # 7  rehook
 ("what happens to traders with more information?", "and what did they do with it?"),                   # 8
 ("what did they do with all that information?", "did trading more pay off?"),                          # 9
 ("did it pay off?", "so is my extra chart doing the same to me?"),                                     # 10
 ("is my extra chart doing the same?", "then what is all that homework doing to me?"),                  # 11
 ("why wouldn't more homework pick more winners? (the hook: past a few facts, more only makes you surer)", ""),   # 12
]

# OPEN text = word (21 Dec 2026): one giant word in capitals on the first frame, gone when the first sentence ends.
HOOK = None
HOOK_SUB = None
WORD = "SURE?"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["It isn't making you right.", "It's making you *brave*."]
LESSON_USE = "Before your next trade, ask: would I take it with half the charts?"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
