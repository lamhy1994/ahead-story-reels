# Five Thousandths  (episode 117, turn format, theme luck; SKILL.md §0)
# Everyday half: a photo finish. The Olympic 100 m final in Paris (Stade de France, 4 Aug 2024) was won in 9.784 s against 9.789 s, "by
# five-thousandths of a second" (PBS NewsHour / AP, 4 Aug 2024: "among closest finishes in Olympic history", "the closest 1-2 finish in the
# 100 since at least Moscow in 1980 - or maybe even ever"; Olympics.com: "9.784 to pip Jamaica's Kishane Thompson (9.789) ... by just
# five-thousandths of a second"). The winner: "I went up to Kishane and I was like, 'I'm gonna be honest, I think you had that one'" (to
# Eurosport, quoted by Olympics.com). Before the Games, the runner-up's "9.77 seconds at the Jamaican trials was 0.04 faster than Lyles had
# ever run" (Olympics.com). So the medal says who won that night by a few centimetres, not who is faster: a runner's own time moves by more
# than five thousandths from one race to the next (9.77 at the trials, 9.789 in the final).
# Trading half: testing two strategies for a month and switching to the winner. Two strategies almost that close, 53 and 52 wins in 100
# (same-size wins and losses, 40 trades each, independent): the worse one does as well or better 50.9% of the time (exact), and the better
# one needs about 8,300 trades each (8,291 exact) before it comes out ahead nine times in ten (odds.py, checked by simulation).
# Mechanism both share: when two are nearly equal, one short contest is decided by the noise, not by the gap between them (chance: luck
# against skill in a short run).
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 hooklab.py pick` printed these for episode 117.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N")
OPEN = {"words": "secret", "text": "captions", "picture": "action", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("Every photo finish hides something the gold medal never tells you.", ["photo", "hides", "never"]),                    # 1  hook (secret): where it hides, not what
 ("You pick trading strategies the same way.", ["trading", "same"]),                                                    # 2  the turn
 ("Here's why.", ["why."]),                                                                                             # 3
 ("The Olympic hundred metres in Paris was won by five thousandths of a second.", ["hundred", "five", "thousandths"]),  # 4  the reason: one number
 ("But even the winner thought he'd lost.", ["winner", "lost."]),                                                           # 5
 ("Before the Games, the runner-up had run faster than the winner ever had.", ["before", "faster"]),                   # 6
 ("So test two strategies for a month: fifty-three wins in a hundred against fifty-two.", ["month:", "fifty-three", "fifty-two."]),   # 7  the same in trading
 ("The weaker one does as well or better about half the time.", ["weaker", "half"]),                                      # 8  rehook
 ("It feels like [proof](/pɹˈuːf/), so you switch.", ["proof,", "switch."]),                                                        # 9
 ("The better one needs about eight thousand trades to win nine in ten.", ["eight", "thousand", "nine"]),         # 10 the number that teaches
 ("One race can't prove who's faster, and one month can't prove which strategy is.", ["race", "month"]),                # 11 the same number on both sides
 ("Maybe you never found the better strategy, just the luckier month.", ["Maybe", "luckier"]),                          # 12 the line that is felt
]
PARAS = [[0], [1, 2], [3], [4], [5], [6], [7], [8], [9], [10], [11]]           # sentence indices spoken in one breath
PAUSE = [0.24, 0.24, 0.22, 0.22, 0.26, 0.24, 0.26, 0.22, 0.26, 0.42, 0.0]      # silence after each paragraph (s); longer before the last line
TAIL = 3.6                                                                     # the last card: the check line, then the pointer, each read once
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5, 6], "rehook": [7], "body2": [8, 9], "lesson": [10, 11]}

# Open and close loops (Keith, 11 Dec 2026, SKILL.md §0): for each sentence, what the viewer was wondering that it answers, and the
# new question it leaves (ending with ?). Only the last line opens nothing, and it closes the hook's question.
LOOPS = [
 ("", "what doesn't the gold medal tell you?"),                                                    # 1
 ("what has a photo finish got to do with me?", "the same way as what?"),                          # 2
 ("is there really a reason?", "so why?"),                                                         # 3
 ("what did the photo finish hide?", "five thousandths: so who was really faster?"),               # 4
 ("could anyone even tell who won?", "if even he couldn't tell, what did the medal decide?"),      # 5
 ("who was really faster?", "so what did the race prove, and what about my strategies?"),          # 6
 ("what's the trading version?", "which one wins the month?"),                                     # 7
 ("which one wins the month?", "half the time? then why do I trust the month?"),                   # 8  rehook
 ("why do I trust the month?", "how long would it take to really know?"),                          # 9
 ("how long would it take?", "so what does one month prove?"),                                     # 10
 ("so what does one month prove?", "then what did I actually find?"),                              # 11
 ("what doesn't the gold medal tell you? (the hook)", ""),                                         # 12
]

# OPEN text = captions: no card; the first words show as captions from frame 0. HOOK_SUB is the small chip under them for the first seconds.
HOOK = None
HOOK_SUB = "the 100 m final · Paris · 4 Aug 2024"
WORD = None

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["One race can't name the faster runner.", "One month can't name the *better* strategy."]
LESSON_USE = "Before you switch: how many trades did the winner win by?"
# The pointer card (Keith, 29 Dec 2026; SKILL.md §0, "The pointer card"), copied exactly as SKILL.md gives it from 30 Dec 2026.
POINTER = ("Run your own numbers", "tap @ahead.learn ↙ then the link")

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
