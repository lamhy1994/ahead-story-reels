# Half the Points (episode 104, turn format, SKILL.md §0; theme luck)
# The everyday half: match point in a tennis final, the ball clips the net tape and drops back on the champion's side; he loses the
# point and still wins the match. Even Roger Federer won only 54% of the points he played, yet about 80% of his matches (his own
# figures, Dartmouth commencement speech, 9 Jun 2024): over a long match a small edge adds up.
# The trading half: an example trader who wins 54% of trades (wins and losses the same size, no fees) is ahead after 100 trades about
# three times in four, after 10 trades less than half the time (odds.py). You lose almost half your trades and quit.
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 ../../hooklab.py pick` printed these for episode 104.
FORMAT = "turn"
OPEN = {"words": "climax", "text": "captions", "picture": "place", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("Match point, the ball clips the net, and it's still in the air.", ["Match", "net,", "air."]),                                # 1  hook (climax): the result held back
 ("It drops back on his side.", ["drops", "side."]),                                                                               # 2  the result
 ("He still wins the match. That's the part you forget when you trade.", ["wins", "forget", "trade."]),                          # 3  the turn: makes no sense yet
 ("Here's why.", ["why."]),                                                                                                       # 4
 ("Even Roger Federer won only fifty-four percent of the points he played.", ["Federer", "fifty-four"]),                         # 5  the reason, with one number
 ("But he won about eighty percent of his matches.", ["eighty"]),                                                                 # 6
 ("So over a long match, a small edge adds up.", ["small", "adds"]),                                                                 # 7  the rule
 ("Now say you win fifty-four percent of your trades.", ["fifty-four", "trades."]),                                              # 8  rehook
 ("After a hundred trades, you're ahead about three times in four.", ["hundred", "three"]),                                      # 9
 ("After ten, less than half the time.", ["ten,", "less", "half"]),                                                               # 10 the number that teaches
 ("He lost almost half his points and lifted the trophy. You lose almost half your trades and quit.", ["half", "trophy.", "quit."]),  # 11 the same number on both sides
 ("Maybe you're not failing. Maybe losing almost half is what winning looks like up close.", ["failing.", "winning"]),              # 12 the line that is felt
]
PARAS = [[0], [1], [2, 3], [4], [5, 6], [7], [8, 9], [10], [11]]       # sentence indices spoken in one breath
PAUSE = [0.24, 0.24, 0.26, 0.2, 0.24, 0.24, 0.28, 0.42, 0.0]           # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                            # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5, 6], "rehook": [7], "body2": [8, 9], "lesson": [10, 11]}

# Open and close loops (Keith, 11 Dec 2026, SKILL.md §0): what each line answers, and the new question it leaves.
LOOPS = [
 ("", "which side does it fall?"),                                                          # 1
 ("which side does it fall?", "so has he lost?"),                                            # 2
 ("has he lost?", "what do I forget when I trade?"),                                         # 3
 ("what do I forget?", "why, then?"),                                                        # 4
 ("why does a lost point not matter?", "only 54%? then how is he the best?"),                # 5
 ("how is he the best?", "how do 54% of points make 80% of matches?"),                       # 6
 ("how do 54% of points make 80%?", "and what about my trades?"),                            # 7
 ("what about my trades?", "so where do I stand?"),                                          # 8  rehook
 ("where do I stand?", "and after only a few trades?"),                                      # 9
 ("and after a few?", "so what does that say about me?"),                                    # 10
 ("what does it say about me?", "then what is losing almost half?"),                         # 11
 ("does losing the point mean losing? (the hook)", ""),                                      # 12
]

# OPEN text = captions: no card; the first words show as captions from frame 0, HOOK_SUB as a small chip.
WORD = None
HOOK = None
HOOK_SUB = "a final · match point"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["Losing almost half isn't failing.", "It's what *winning* looks like."]
LESSON_USE = "Before you quit: judge 100 trades, not the last 10."

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
