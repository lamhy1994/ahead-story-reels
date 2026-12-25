# The Busiest Square  (episode 95, turn format, SKILL.md §0; theme luck, Keith's topic focus of 15 Dec 2026; posted on Christmas Day)
# Mechanism both halves share: crowding through one shared corner. A rule sends everyone to the same place, so the same few squares get
# everyone's visits at once. In Monopoly three rules send you to Jail (the Go to Jail square, a card in each deck, three doubles in a row),
# so the Jail corner is the square you stop on most, almost twice as often as any other (Stewart, Scientific American, Oct 1996: 5.89%,
# Illinois Avenue next at 3.18%; Rashed, Towards Data Science 2020: 5.87%; Heng, SOA Compact 2012; odds.py: 6.2% of landings, 1.95 times
# the busiest street), and because everyone leaves from that one corner, more than a third of the rolls out of it stop on the three orange
# streets (odds.py: 7/18 = 38.9% for a visitor, 37.2% for a prisoner), the busiest colour set on the board (odds.py: 8.8% of landings;
# Plus Magazine 1999, Haigh: 'the handiest squares to own, because of their proximity to the Jail square'). A trading app's list of top
# movers does the same to its users: stocks on the list get bought more (a jump in buying at the list's $300 million cut-off), more than a
# third of the users' net buying went into ten stocks a day (34.6%, against 23.6% for other retail investors), and the stocks they piled
# into lost 4.7% over the next 20 trading days (Barber, Huang, Odean & Schwarz, Journal of Finance 2022, Robinhood users, 2018-2020).
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 ../../hooklab.py pick` printed these for episode 95.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N")
OPEN = {"words": "record", "text": "captions", "picture": "action", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("The square you'll land on most in Monopoly isn't a street. It's Jail.", ["most", "Jail."]),                    # 1  hook (words = record)
 ("Your trading app has a jail too.", ["trading", "jail"]),                                                       # 2  the turn: a jump to trading that makes no sense yet
 ("Here's why.", ["why."]),                                                                                        # 3
 ("Three rules send you there: a square, a card, three doubles.", ["Three", "doubles."]),                    # 4  the real reason
 ("So everyone leaves one corner, and the orange streets a roll away fill up.", ["corner,", "orange"]),    # 5  (odds.py: the busiest set)
 ("Your app's top movers list is that corner: it sends everyone to the same stocks.", ["movers", "same"]),    # 6  the same mechanism in trading
 ("But a stock on that list feels like a lucky find.", ["lucky"]),                                                # 7  rehook: the thing that feels like proof and is not
 ("In one study, the stocks one app's users piled into lost about five percent in a month.", ["five", "month."]),  # 8  the number that teaches (Barber et al. 2022: -4.7%, 20 trading days)
 ("Out of jail, a third of rolls hit orange. On that app, a third of buying hit ten stocks.", ["third", "ten"]),   # 9  the ending: the same number on both sides
 ("Maybe that stock didn't find you. Maybe the board sent you, with everyone else.", ["find", "everyone"]),      # 10 the line that is felt
]
PARAS = [[0], [1, 2], [3], [4], [5], [6], [7], [8], [9]]                         # sentence indices spoken in one breath
PAUSE = [0.24, 0.24, 0.22, 0.24, 0.24, 0.22, 0.24, 0.45, 0.0]                    # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                                       # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5], "rehook": [6], "body2": [7], "lesson": [8, 9]}

# Open and close loops (Keith, 11 Dec 2026, SKILL.md §0): for each sentence, what the viewer was wondering that it answers, and the
# new question it leaves (ending with ?). Only the last line opens nothing, and it closes the hook's question.
LOOPS = [
 ("", "why would I end up in jail more than on any street?"),                                                   # 1
 ("what has a board game got to do with me?", "my trading app has a jail?"),                                    # 2
 ("is that true?", "why, then?"),                                                                               # 3
 ("why do I end up in jail so often?", "so what happens when everyone is sent to the same corner?"),           # 4
 ("what happens when everyone starts from the same corner?", "so where is the corner in my app?"),              # 5
 ("where is my app's jail?", "so what's wrong with going where everyone goes?"),                                # 6
 ("", "is a stock on that list a lucky find or not?"),                                                          # 7  rehook
 ("is it a lucky find?", "why would the stocks everyone buys lose money?"),                                    # 8
 ("why would they lose? (because everyone lands on the same few)", "so did I pick that stock, or was I sent?"),  # 9
 ("why do I end up in jail, and on that stock? (the hook: the board sends everyone to the same squares, you too)", ""),   # 10
]

# OPEN text = captions: no card; the first sentence shows as word-by-word captions from frame 0, HOOK_SUB as a small chip.
HOOK = None
HOOK_SUB = "Monopoly · Jail: almost 2× any other square"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["That stock didn't find you.", "The board sent *everyone*."]
LESSON_USE = "Before you trade a top mover, ask: who else did this list just send?"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
