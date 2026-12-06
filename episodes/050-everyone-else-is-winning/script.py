# Everyone Else Is Winning  (episode 50, turn format, evergreen: SKILL.md §0)
# Mechanism both halves share (selection): what you see is picked by the very thing you compare. At a party, someone with fifty
# friends turns up in fifty friend lists, so when you look at your friends the popular ones are counted again and again, and your
# friends really do have more friends than you, on average (Feld 1991). On Facebook in May 2011, "92.7% of users have less friends
# than the average friend count of their friends" (Ugander, Karrer, Backstrom & Marlow, arXiv 1111.4503, 721 million users); on
# Twitter in 2009 "the friendship paradox holds for >98% of Twitter users" because "extremely popular people, despite being rare,
# are overrepresented when averaging over friends" (Hodas, Kooti & Lerman, ICWSM 2013). Trading: "investors are more likely to post
# about their better-performing stocks" (Sui & Wang, Review of Finance 2025), and people don't talk about "decisions that have
# produced inferior outcomes" (Kaustia & Knuepfer, JFE 2012), so a feed of traders is a sample picked by winning.
# The five-in-ten example is ours (odds.py), said as an example, not data.
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 hooklab.py pick` printed FORMAT, OPEN and CTA_ARM for episode 50.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N"); the last card carries the closing line
OPEN = {"words": "scene", "text": "banner", "picture": "action", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("Saturday afternoon, every friend at this party knows more people than you.", ["friend", "more", "you."]),   # 1  hook (words = scene: a moment, present tense, no figure), said to you
 ("It's the same reason every trader you follow seems to win.", ["trader", "win."]),                           # 2  the turn: a jump to trading that makes no sense yet
 ("Here's why.", ["why."]),                                                                                     # 3
 ("Someone with fifty friends turns up in fifty friend lists.", ["fifty", "lists."]),                           # 4  the reason behind the odd thing (Feld 1991)
 ("So the popular ones get counted again and again.", ["popular", "counted"]),                                  # 5  ... the popular are overrepresented when you average over friends
 ("On Facebook, nine in ten people had fewer friends than their friends.", ["nine", "fewer"]),                  # 6  its number: 92.7% (Ugander et al. 2011)
 ("In your feed, winners post the screenshot. Losers go quiet.", ["winners", "quiet."]),                        # 7  the same mechanism in trading (Sui & Wang 2025; Kaustia & Knuepfer 2012)
 ("But a feed full of wins feels like proof you're behind.", ["proof", "behind."]),                             # 8  rehook: the thing that feels like proof and is not
 ("It isn't.", ["isn't."]),                                                                                     # 9
 ("Say you and a friend both win five trades in ten.", ["five", "ten."]),                                       # 10 the number that teaches: an example (odds.py)
 ("You see all ten of yours. Of his, just the five wins.", ["all", "wins."]),                                   # 11
 ("The party hides who stayed home. The feed hides who lost.", ["home.", "lost."]),                             # 12 the ending: back at the party, the same on both sides
 ("Maybe you're not behind. Maybe yours are the only losses you see.", ["behind.", "only"]),                    # 13 the line that is felt
]
PARAS = [[0], [1, 2], [3, 4], [5], [6], [7, 8], [9, 10], [11], [12]]   # sentence indices spoken in one breath
PAUSE = [0.24, 0.26, 0.24, 0.26, 0.26, 0.26, 0.30, 0.45, 0.0]         # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                            # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5, 6], "rehook": [7], "body2": [8, 9, 10], "lesson": [11, 12]}

# The headline that stays on screen (OPEN text = banner): 2 lines, 10 words at most, *one* amber word. HOOK_SUB is the small tag on its top edge.
HOOK = ["Your friends really do have", "more *friends* than you"]
HOOK_SUB = "the friendship paradox"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["You're not *behind*.", "Yours are the only losses you see."]
LESSON_USE = "Before you compare: how many of their losses have you seen?"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
