# One Extra Pack  (episode 69, turn format with a news-fed trading half, SKILL.md §0: something odd from ordinary life -> a jump to money ->
# the logic that joins them -> an ending that is felt)
# Mechanism both halves share: a run. When people think something will run out, each takes theirs first, and that is what makes it run out:
# every empty shelf (every exit) tells the next person to hurry (belief feeding itself).
# Toilet paper, March 2020: the factories never stopped (AP: plants already running 24 hours a day; Fortune: machines at 99.8% of capacity),
# shops keep little of a bulky, cheap product (AP; Fortune: two or three weeks' worth in the whole chain), sales were up 845% on 11-12 March
# (NCSolutions, via AP and AdExchanger), and bare shelves kept the buying going (Fortune; Bain: "When everybody forward-buys ... Perception
# becomes reality."). TerraUSD, May 2022: a coin built to stay at one dollar slipped to about 99 cents over the weekend of 7-8 May (Fortune)
# and was at about 12 cents a week later (CoinGecko: $0.124 on 14 May; The Motley Fool: just above $0.11 on 17 May; Wikipedia: 10 cents);
# Liu, Makarov & Schoar call it "the first major run in crypto".
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 ../../hooklab.py pick` printed these for episode 69.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N")
OPEN = {"words": "versus", "text": "captions", "picture": "place", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("When the toilet paper ran out, was it the hoarders, or you?", ["hoarders,", "you?"]),                       # 1  hook (words = versus): the viewer picks "the hoarders"
 ("The same thing turned a crypto dollar into 12 cents.", ["crypto", "12"]),                                  # 2  the turn: a jump to money that makes no sense yet
 ("Here's how.", ["how."]),                                                                                    # 3
 ("Factories never stopped. Shops just keep very little.", ["never", "little."]),                              # 4  the real reason behind the empty shelves
 ("So everyone grabbed one extra pack, and sales jumped 845%.", ["one", "845%."]),                             # 5  the number of the everyday half (NCSolutions, 11-12 Mar 2020)
 ("And every empty shelf made the next shopper grab two.", ["empty", "two."]),                                 # 6  the feedback
 ("In 2022, [TerraUSD](/tˈɛɹə jˌuˌɛsdˈi/) was a coin built to always be worth a dollar.", ["TerraUSD", "dollar."]),   # 7  the same mechanism in money: the dated case
 ("Then it slipped to 99 cents. Just one cent.", ["99", "one"]),                                               # 8  rehook: the thing that feels harmless and is not
 ("But everyone saw an empty shelf.", ["empty"]),                                                              # 9
 ("They ran, and each exit made the next one worth less.", ["ran,", "less."]),                                 # 10
 ("In a week, 12 cents.", ["week,", "12"]),                                                                    # 11 the number that teaches (as of 14 May 2022)
 ("One extra pack emptied the shelves. One missing cent emptied a dollar.", ["pack", "cent"]),                  # 12 the ending: the same number on both sides
 ("Maybe nobody panicked. Maybe you were all careful at once.", ["panicked.", "careful"]),                       # 13 the line that is felt
]
PARAS = [[0], [1, 2], [3], [4, 5], [6], [7], [8, 9, 10], [11], [12]]     # sentence indices spoken in one breath
PAUSE = [0.24, 0.26, 0.2, 0.26, 0.24, 0.28, 0.26, 0.45, 0.0]             # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                               # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5, 6], "rehook": [7], "body2": [8, 9, 10], "lesson": [11, 12]}

# Open and close loops (Keith, 11 Dec 2026, SKILL.md §0): for each sentence, what the viewer was wondering that it answers, and the
# new question it leaves (ending with ?). Only the last line opens nothing, and it closes the hook's question.
LOOPS = [
 ("", "the hoarders, surely... or was it me?"),                                              # 1
 ("what has toilet paper got to do with anything?", "how does a dollar become 12 cents?"),    # 2
 ("a dollar became 12 cents?", "so how did that happen?"),                                    # 3
 ("was the world out of toilet paper?", "then what emptied the shelves?"),                    # 4
 ("what emptied them?", "why didn't it stop there?"),                                         # 5
 ("why didn't it stop?", "so what was the crypto dollar?"),                                   # 6
 ("what was the crypto dollar?", "was it always worth a dollar?"),                            # 7
 ("did it hold?", "is one cent such a big deal?"),                                            # 8  rehook
 ("is one cent a big deal?", "what did everyone do?"),                                        # 9
 ("what did they do?", "how low did it go?"),                                                 # 10
 ("how low did it go?", "so who emptied it?"),                                                # 11
 ("who emptied the shelves, and the dollar?", "so was it me?"),                               # 12
 ("was it the hoarders, or was it me? (the hook: everyone, you too, being careful at once)", ""),   # 13
]

# The first words show as captions from frame 0 (OPEN text = captions); HOOK_SUB is the small chip (subject and date).
HOOK_SUB = "March 2020 · the toilet paper aisle"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["Nobody *panicked*.", "You were all careful at once."]
LESSON_USE = "Ask: what holds it up if everyone leaves at once?"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
