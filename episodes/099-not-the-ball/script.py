# Not the Ball  (episode 99, turn format, SKILL.md §0; theme luck, Keith's topic focus of 15 Dec 2026: something odd from ordinary life -> a jump to trading -> the logic that joins them -> an ending that is felt)
# Mechanism both halves share: the result is set by other people's judgment, not by the truth. In Spot the Ball the prize goes to the cross
# nearest the spot a panel decides on, not to the real ball; in a market the price goes where buyers think other buyers will pay, not to what
# the thing is worth (Keynes's beauty contest, 1936).
# Spot the Ball: 'the whereabouts of a fictional ball determined by a miniconference between two former players'; 'They sit and deliberate
# and decide where the centre of the ball should be, and that's then marked with a pin.'; 'The correct position of the ball was last identified
# in 2004'; 'No jackpot has been paid out since' (The Guardian, Paula Cocozza, 14 Jan 2015, read in inkl's copy). 'there hasn't been a £250,000
# jackpot payout since 2004' (AOL Money, 13 Jan 2015). Sportsmann's Spot the Ball rules: the Panel 'use their professional judgment to decide
# the position of the football'; the entry closest to the Panel's centre wins.
# The market: Keynes, General Theory (1936), ch. 12: professional investment is like a newspaper competition to pick the six prettiest faces from
# 100 photographs, the prize going to the choice nearest the average preferences; 'anticipating what average opinion expects the average opinion
# to be' (quoted in Thaler, Chicago Booth Review, 2 Sep 2015). Lab markets: every trader was told the expected dividend ($0.24 a period over 15
# periods, so the value fell from $3.60 to $0.24), and 'inexperienced traders produced high amplitude bubbles that are 2-3 times intrinsic
# value'; 'In nearly all cases, prices crash to fundamental value by period 15' (Porter & Smith, Journal of Behavioral Finance 2003, on Smith,
# Suchanek & Williams, Econometrica 1988).
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 ../../hooklab.py pick` printed these for episode 99.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N")
OPEN = {"words": "command", "text": "word", "picture": "action", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("Don't put your cross where the ball is.", ["cross", "ball"]),                                       # 1  hook (words = command): true, and the join says why
 ("You make that mistake in trading, whenever you call a price wrong.", ["trading,", "price", "wrong."]),# 2  the turn: a jump to trading that makes no sense yet
 ("Here's why.", ["why."]),                                                                              # 3
 ("In Spot the Ball, the winning spot isn't where the ball was.", ["winning", "isn't"]),                # 4  the real reason (The Guardian 2015; Sportsmann's rules)
 ("Two former players stick in a pin.", ["players", "pin."]),                                           # 5  'decide where the centre of the ball should be ... marked with a pin'
 ("But for ten years, nobody hit the jackpot.", ["ten", "nobody"]),                                     # 6  rehook: unpaid from 2004 (The Guardian; AOL Money, Jan 2015)
 ("You didn't need the ball. You needed to guess their pin.", ["ball.", "guess", "pin."]),              # 7  the rule: 'players have to second-guess' the two judges
 ("So a coin's price works the same way.", ["coin's", "price"]),                                        # 8  the same mechanism in trading
 ("In lab tests, every trader knew what a share was worth.", ["every", "knew", "worth."]),             # 9  Smith, Suchanek & Williams 1988 (value announced to all)
 ("Prices still went to two or three times that.", ["two", "three"]),                                   # 10 the number that teaches (Porter & Smith 2003: '2-3 times intrinsic value')
 ("A price is everyone's guess about everyone else's guess.", ["guess", "everyone", "guess."]),         # 11 Keynes 1936: the beauty contest
 ("The ball doesn't pick the winner. Worth doesn't pick the price.", ["winner.", "Worth", "price."]),           # 12 the ending: the same thing on both sides
 ("Maybe you were right about the coin. Maybe you were looking for the ball, not the pin.", ["right", "ball,", "pin."]),   # 13 the line that is felt
]
PARAS = [[0], [1, 2], [3], [4], [5], [6], [7], [8, 9], [10], [11], [12]]     # sentence indices spoken in one breath
PAUSE = [0.24, 0.26, 0.2, 0.24, 0.26, 0.24, 0.22, 0.24, 0.26, 0.45, 0.0]   # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                                 # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4], "rehook": [5], "body2": [6, 7, 8, 9, 10], "lesson": [11, 12]}

# Open and close loops (Keith, 11 Dec 2026, SKILL.md §0): for each sentence, what the viewer was wondering that it answers, and the
# new question it leaves (ending with ?). Only the last line opens nothing, and it closes the hook's question.
LOOPS = [
 ("", "why not put my cross where the ball is?"),                                                   # 1
 ("what has a ball game got to do with me?", "what mistake do I make with prices?"),                # 2
 ("is it really the same mistake?", "why, then?"),                                                  # 3
 ("why not where the ball is?", "then where is the winning spot?"),                                 # 4
 ("who picks the winning spot?", "so can anyone guess where they'll put it?"),                      # 5
 ("can anyone guess it?", "how can nobody win for ten years?"),                                     # 6  rehook
 ("how could you ever win?", "so what's the pin when I trade?"),                                    # 7
 ("what's the pin in trading?", "how can a coin's price work like that?"),                          # 8
 ("is there any proof?", "so did they pay what it was worth?"),                                     # 9
 ("what did they pay?", "why pay more than everyone knows it's worth?"),                            # 10
 ("why would they pay more?", "so what does that make my 'wrong' price?"),                          # 11
 ("who picks the winner, and the price?", "so was I wrong about the coin?"),                       # 12
 ("why not put my cross where the ball is? (the hook: the pin decides, not the ball)", ""),                # 13
]

# OPEN text = word (21 Dec 2026): one giant word in capitals on the first frame, gone when the first sentence ends.
HOOK = None
HOOK_SUB = None
WORD = "WHERE?"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["You were *right* about the coin.", "You were looking for the ball."]
LESSON_USE = "Before you call a price wrong, ask: who's setting it?"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
