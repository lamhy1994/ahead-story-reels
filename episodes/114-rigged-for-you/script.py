# Rigged for You  (episode 114, turn format, theme luck; SKILL.md §0)
# Everyday half: game night, the screen gives your shot ninety percent, and you miss. A ninety-percent shot misses one time in ten, but players
# call that cheating, so game makers quietly bend the odds in the player's favour: Sid Meier (GDC 2010) told how players who lost battles at
# 3-to-1 felt cheated, so Civilization Revolution's maths was changed to favour them and to count earlier results (VentureBeat, Game Informer,
# Shacknews, 12-15 Mar 2010); AdHoc Studio's Dispatch (GDC 2026): "anything that had over a 76% success chance would automatically succeed",
# reset to true odds after three such wins and switched back on as soon as a shot over 76% failed, so two misses in a row over 76% could not
# happen; 1-14% was raised to a flat 15% (PC Gamer and GamesRadar, 11 Mar 2026). The directors said Firaxis did the same in XCOM.
# Trading half: calling the market rigged when a trade you were nearly sure of loses twice. Nobody bends a trade's odds: a setup that wins nine
# trades in ten (an example, independent trades) loses two in a row within 100 trades 59.8% of the time (odds.py, exact, checked by
# simulation; runnable on aheadlearn.app/ig: 90%, 100 trades, a streak of 2).
# Mechanism both share: a high chance still fails at its own rate, and a fair miss at high odds feels like cheating; games hide those misses,
# so your sense of "nearly sure" was trained on bent odds, and a trade's odds are never bent.
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 hooklab.py pick` printed these for episode 114.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N")
OPEN = {"words": "scene", "text": "captions", "picture": "action", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("Game night, and you miss the easiest shot of the game.", ["miss", "easiest"]),                                  # 1  hook (words = scene): a time, you, one action, present tense, no figure
 ("It's the same reason trading feels rigged.", ["trading", "rigged."]),                                          # 2  the turn: a jump to trading that makes no sense yet
 ("Here's why.", ["why."]),                                                                                       # 3
 ("The screen said ninety percent, and one shot in ten still misses.", ["ninety", "misses."]),                     # 4  the real reason: ninety percent misses one time in ten
 ("But players call that cheating, so game makers quietly bend the odds.", ["cheating,", "bend"]),                 # 5  Sid Meier, GDC 2010; Dispatch and XCOM, GDC 2026
 ("One studio admitted it: above seventy-six percent, you could never miss twice in a row.", ["admitted", "twice"]), # 6  the one number: Dispatch, over 76% auto-success, back on after any miss
 ("But nobody bends the odds of a trade.", ["nobody", "trade."]),                                                  # 7  rehook: the same chance, unbent
 ("Take a setup that wins nine trades in ten.", ["nine", "ten."]),                                                 # 8  the same mechanism in trading (an example win rate)
 ("Within a hundred trades, it loses two in a row more often than not.", ["hundred", "two"]),                      # 9  the number that teaches: 59.8% (odds.py)
 ("In the game, two misses in a row never came. In the market, they're normal.", ["never", "normal."]),            # 10 the same number on both sides: back in the game, then the trade
 ("Maybe the market isn't rigged against you. Maybe your games were rigged for you.", ["against", "for"]),         # 11 the line that is felt
]
PARAS = [[0], [1, 2], [3], [4], [5], [6, 7], [8], [9], [10]]           # sentence indices spoken in one breath
PAUSE = [0.24, 0.24, 0.22, 0.24, 0.28, 0.22, 0.26, 0.45, 0.0]          # silence after each paragraph (s); longer before the last line
TAIL = 3.6                                                             # the last card: the check line, then the pointer, each read once
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5], "rehook": [6], "body2": [7, 8], "lesson": [9, 10]}

# Open and close loops (Keith, 11 Dec 2026, SKILL.md §0): for each sentence, what the viewer was wondering that it answers, and the
# new question it leaves (ending with ?). Only the last line opens nothing, and it closes the hook's question.
LOOPS = [
 ("", "how did I miss a shot that easy?"),                                                # 1
 ("what has a game got to do with me?", "how is trading rigged like a game?"),            # 2
 ("is it really?", "why, then?"),                                                         # 3
 ("how did I miss it?", "then why did it feel like cheating?"),                           # 4
 ("why did it feel like cheating?", "how much do they bend it?"),                         # 5
 ("how much do they bend it?", "and what about my trades?"),                              # 6
 ("", "so what does an unbent chance look like?"),                                        # 7  rehook
 ("what does it look like?", "how often does it lose, then?"),                            # 8
 ("how often does it lose?", "so is the market cheating me?"),                            # 9
 ("is it cheating me?", "then why does it feel rigged?"),                                 # 10
 ("how did I miss a shot that easy? (the hook)", ""),                                     # 11
]

# OPEN text = captions: no card; the first words show as captions from frame 0. HOOK_SUB is the small chip under them for the first seconds.
HOOK = None
HOOK_SUB = "game night · the 90% shot"
WORD = None

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["The market isn't rigged against you.", "Your games were rigged *for* you."]
LESSON_USE = "Before you call it rigged: how often should you lose twice in a row?"
# The pointer card (Keith, 29 Dec 2026; SKILL.md §0, "The pointer card"), copied exactly as SKILL.md gives it from 30 Dec 2026.
POINTER = ("Run your own numbers", "tap @ahead.learn ↙ then the link")

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
