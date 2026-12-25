# Neither Cup  (episode 97, turn format, SKILL.md §0; theme luck, Keith's topic focus of 15 Dec 2026: something odd from ordinary life -> a jump to trading -> the logic that joins them -> an ending that is felt)
# Mechanism both halves share: a game that looks like luck, run by the one who controls it, with planted winners to pull you in.
# On the bridge, the man with the cups makes the ball disappear before you bet, and the people winning around him are his team: 'the game is
# rigged and there is no actual chance to win' (UK Gambling Commission, 30 Nov 2022); a bystander bets and wins, then the ball disappears
# unnoticed and the victim 'has no chance to win and always loses' (berlin.de, 4 Feb 2022); 'the man's accomplices form a circle around him
# and place dummy bets' (London Centric, 22 Nov 2024). In a chat-group pump, the admin knows the coin before the call, buys it cheap and sells
# 'pre-hoarded coins at an inflated price to other group members during a pump'; 'A few minutes (sometimes tens of seconds) after the pump
# starts, the coin price will reach its peak' (Xu & Livshits, 412 pumps in Telegram channels, Jun 2018 - Feb 2019, USENIX Security 2019);
# 'administrators/insiders of the schemes typically make purchases before the beginning time of the pump' (Hamrick, Gandal et al., 3,417 pump
# signals, Jan-Jun 2018).
# Each sentence: (spoken text for the voice, keywords shown in an amber box in the captions)

# `python3 ../../hooklab.py pick` printed these for episode 97.
FORMAT = "turn"        # no CTA: the video ends on its last line (CTA_ARM "N")
OPEN = {"words": "versus", "text": "word", "picture": "place", "beat2": "event", "lock": "turn"}
CTA_ARM = "N"

S = [
 ("Left cup or right cup: where would you bet the ball is?", ["Left", "right", "ball"]),         # 1  hook (words = versus): two cups, pick one
 ("You've made this bet in trading.", ["bet", "trading."]),                                       # 2  the turn: a jump to trading that makes no sense yet
 ("Here's why.", ["why."]),                                                                       # 3
 ("Neither. By the time you bet, the ball's already gone.", ["Neither.", "gone."]),               # 4  the real reason (berlin.de, Wikipedia, HowStuffWorks)
 ("And the people winning around you? His team.", ["winning", "team."]),                          # 5  the planted winners (berlin.de, London Centric)
 ("Britain's gambling regulator says your chance is zero.", ["regulator", "zero."]),              # 6  the number: 'no actual chance to win' (Gambling Commission)
 ("Now open a chat where a coin is pumping.", ["chat", "pumping."]),                              # 7  the same mechanism in trading
 ("Everyone's posting wins, so you buy.", ["wins,", "buy."]),                                     # 8
 ("But who bought first?", ["first?"]),                                                           # 9  rehook: the question that changes the picture
 ("The people who called it. They buy before the call, and sell into you.", ["called", "before", "sell"]),   # 10 (Xu & Livshits; Hamrick et al.)
 ("In 412 pumps researchers tracked, the top came within minutes, sometimes seconds.", ["412", "minutes,", "seconds."]),   # 11 the number that teaches
 ("On the bridge, the ball's gone before you bet.", ["bridge,", "gone", "bet."]),                 # 12 the ending: the same thing on both sides
 ("In the chat, the top's gone before you buy.", ["chat,", "top's", "buy."]),                     # 13
 ("Maybe you weren't unlucky. Maybe you were the only real player.", ["unlucky.", "only", "player."]),   # 14 the line that is felt
]
PARAS = [[0], [1, 2], [3], [4, 5], [6, 7], [8], [9], [10], [11, 12], [13]]     # sentence indices spoken in one breath
PAUSE = [0.24, 0.26, 0.22, 0.26, 0.24, 0.26, 0.22, 0.26, 0.45, 0.0]           # silence after each paragraph (s); longer before the last line
TAIL = 2.9                                                                     # seconds held after the last word: the last card needs time to be read
PARTS = {"hook": [0], "lock": [1, 2], "body1": [3, 4, 5, 6, 7], "rehook": [8], "body2": [9, 10], "lesson": [11, 12, 13]}

# Open and close loops (Keith, 11 Dec 2026, SKILL.md §0): for each sentence, what the viewer was wondering that it answers, and the
# new question it leaves (ending with ?). Only the last line opens nothing, and it closes the hook's question.
LOOPS = [
 ("", "which cup is the ball under, left or right?"),                                             # 1
 ("what has a cup game got to do with me?", "when did I ever bet on cups?"),                       # 2
 ("did I really?", "why, then?"),                                                                  # 3
 ("which cup is it?", "then how is everyone around me winning?"),                                  # 4
 ("how are they winning?", "so can anyone win this game?"),                                        # 5
 ("can anyone win?", "and what has a rigged street game got to do with trading?"),                 # 6
 ("what has it got to do with trading?", "what happens in that chat?"),                            # 7
 ("what happens in the chat?", "is buying there a mistake?"),                                      # 8
 ("", "who got in before me?"),                                                                    # 9  rehook
 ("who got in first?", "how long before they sell?"),                                              # 10
 ("how long do I have?", "so what is left for me by the time I buy?"),                             # 11
 ("what is left for me?", "and what about the chat?"),                                             # 12
 ("and in the chat?", "so was I just unlucky?"),                                                   # 13
 ("which cup? was I unlucky? (the hook: neither cup, and you were the one being played)", ""),     # 14
]

# OPEN text = word (21 Dec 2026): one giant word in capitals on the first frame, gone when the first sentence ends.
HOOK = None
HOOK_SUB = None
WORD = "EASY?"

# The last card: the closing line, then the check the viewer can use. Never buy, sell or hold.
LESSON_LABEL = "Maybe"
LESSON = ["You weren't *unlucky*.", "You were the only real player."]
LESSON_USE = "When a chat is cheering a coin, ask: who bought before the call?"

import re
def plain(s): return re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", s)
if __name__ == "__main__":
    print(sum(len(plain(s).split()) for s, _ in S), "words")
