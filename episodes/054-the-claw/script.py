# The Claw  (episode 54, turn format, evergreen: SKILL.md §0)
# Mechanism both halves share (the near miss: a loss that looks like nearly winning, and pulls you into another go). At the arcade
# the owner can set how often the claw grips at full strength (Vox 2015, via Smithsonian and ABC7; VICE 2021; ABC News 2012), so
# most goes lift the toy and let it slip; people shown near misses played 33% more games (Cote et al., Journal of Gambling
# Studies 2003), and near misses felt worse than clear misses yet raised the wish to play when the player was in control (Clark
# et al., Neuron 2009). On a trade nobody sets the grip: chance makes the near misses, and often. Our own sums (odds.py): on a fair
# coin-flip price with the target and the stop the same distance away, 1 losing trade in 3 first gets halfway to the target.
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 hooklab.py pick` printed FORMAT, OPEN and CTA_ARM for episode 54.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N"); the last card carries the closing line
OPEN = {"words": "question", "text": "banner", "picture": "action", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("Why does the claw always let go right before you win?", ["claw", "let", "win?"]),                                  # 1  hook (words = question): the odd thing, asked the way someone at the machine would
 ("Your trades do it too.", ["trades"]),                                                                                # 2  the turn: a jump to trading that makes no sense yet
 ("Here's why.", ["why."]),                                                                                             # 3
 ("The owner can set the grip: full strength, say, once in fifteen goes.", ["owner", "fifteen"]),                       # 4  the reason behind the odd thing (payout settings), with its number (an example)
 ("The rest of the time, it lifts the toy and lets it slip.", ["lifts", "slip."]),                                      # 5
 ("And that slip keeps you paying: people shown near misses played a third more games.", ["paying:", "third"]),         # 6  the near miss keeps you playing (Cote et al. 2003)
 ("On a trade, nobody sets the grip. Chance does.", ["trade,", "Chance"]),                                              # 7  the same mechanism in trading
 ("But every slip feels like you nearly had it.", ["nearly"]),                                                          # 8  rehook: the thing that feels like proof and is not
 ("Even on a pure coin flip, one losing trade in three gets halfway to your target first.", ["coin", "three", "halfway"]),  # 9  the number that teaches (odds.py)
 ("The toy got halfway to the chute. Your trade got halfway to the target.", ["chute.", "target."]),                    # 10 the ending: the same "halfway" on both sides, back at the machine
 ("Maybe you weren't close. Maybe almost is just what losing looks like.", ["close.", "almost"]),                       # 11 the line that is felt
]
PARAS = [[0], [1, 2], [3, 4], [5], [6], [7, 8], [9], [10]]          # sentence indices spoken in one breath
PAUSE = [0.24, 0.26, 0.24, 0.26, 0.26, 0.30, 0.45, 0.0]            # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                          # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5, 6], "rehook": [7], "body2": [8], "lesson": [9, 10]}

# The headline that stays on screen (OPEN text = banner): 2 lines, 10 words at most, *one* amber word. HOOK_SUB is the small tag on its top edge.
HOOK = ["Why does the claw", "always *let go*?"]
HOOK_SUB = "the claw machine"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["You weren't *close*.", "Almost is what losing looks like."]
LESSON_USE = "Judge a trade by where it closed, not how close it came."

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
