# Still No Six (episode 109, turn format, theme luck, 30 Dec 2026)

**Mapping test (the mechanism both halves share):** waiting for a rare success with a fixed chance each try (the geometric distribution). With a one-in-six chance a try, the average wait is six, but long dry spells are normal, and the wait so far does not change the next try. A Ludo player waiting for the six to start and a strategy that wins one trade in six wait the same way.

Evergreen: the 05:50 run looked at the crypto moves first and took none (trends/2026-12-30.md: SkyAI's -80.1% in 72 hours is explained only by one outlet and relays of one social post, the outlet says it is unclear whether anything was sold, and its mechanism, concentration, has no chance-and-luck everyday half; MWX Token's rise has no ending).

## Opening (hook lab, `python3 hooklab.py pick` for episode 109)
`OPEN = {"words": "scene", "text": "word", "picture": "place", "beat2": "event", "lock": "turn"}`, `CTA_ARM = "N"`. Built as picked:
- words = scene: "Game night, and you still can't throw a six." (9 words, present tense, no figure; the size of the story lands in sentence 5).
- text = word: WORD = "CURSED?" on the first frame over the first caption words; it lifts away when the first sentence ends (3.0 s). The last line answers it ("Maybe you were never cursed").
- picture = place: frame 0 is a wide shot of the town square at golden hour, slowly pushing in: the big table with the Ludo board, four players (you in amber, with ring and tag), onlookers and café tables behind; your die is already in the air.
- beat2 = event: at 1.5 s green throws a six and a green piece hops out of its yard: now everyone is out but you.
- lock = turn: "Your trading strategy is stuck in the same corner." at 3.1 s, then "Here's why."

## Facts
1. **In Ludo you need a six to bring a piece out of the starting area.**
   - Wikipedia, "Ludo" (https://en.wikipedia.org/wiki/Ludo): "To enter a token into play from its yard to its starting square, a player must roll a six." It also says "The moves are determined by the roll of a single die."
   - Yellow Mountain Imports, "How to Play Ludo" (https://www.ymimports.com/pages/how-to-play-ludo): "To begin, a player must roll a six to move a piece out of the base and onto the start position."
   - Masters Traditional Games, "Rules of Uckers" (a Ludo variant; https://www.mastersofgames.com/rules/uckers-rules-instructions-guide.htm): "The only way for a player to move a piece from the starting circle onto the track is by throwing a 6."
   - Variants exist (Wikipedia: house rules let a player with no piece out enter on a one or a six, or allow up to three tries per turn; Indian Ludo uses two dice; Officialgamerules.org's summary table even says no six is needed in some app versions). The video speaks of throws, not turns, and of the classic rule, so the three-tries house rule does not change any number.
2. **"A six comes once every six throws, on average."** The number of throws until the first success is geometric; its mean is 1/p = 6 for a fair die; past failures do not change the next throw.
   - OpenStax, Introductory Business Statistics 2e, 4.3 Geometric Distribution (Holmes, Illowsky, Dean; https://openstax.org/books/introductory-business-statistics-2e/pages/4-3-geometric-distribution): "X = the number of independent trials until the first success"; the mean for this case is 1/p; "The geometric distribution is 'memoryless.'"; "the probability of rolling a three when you throw one fair die is 1/6. This is true no matter how many times you roll the die."
   - Growing SWE math lessons, "How long until...?" (https://math.growingswe.com/lessons/geometric-distribution): "Fair die → 6 rolls to see a 6"; "The expected wait is always 1/p, regardless of what happened before. This is the memoryless property."
   - The strip under "1 in 6" (throws to the first six in six games: 2, 9, 1, 4, 13, 7, average 6) is an example we made up to show the spread, labelled "our example" on screen.
3. **"At a table of four, someone throws ten times without a six in half the games."** Our own exact sum (`odds.py`): one player, ten throws with no six, (5/6)^10 = 16.2%; at least one of four players, 1 - (1 - (5/6)^10)^4 = 50.6% (simulated 50.6%). On screen: "1 game in 2", "exact odds for a fair die · 51%".
4. **"Now picture a trading strategy that wins one trade in six, and lives off the big wins."** An example, said as "picture", not a claim about any real strategy; the win rate is the die's, so the two halves wait the same way.
5. **"Over a hundred trades, that happens to it 98% of the time."** Our own exact sum (`odds.py`, a Markov chain; simulated 98.0%): for independent trades that win one in six, a run of ten or more losses within 100 trades has probability 98.0% (within 30 trades 62%, within 50 trades 84%; on average the first such run comes after 31 trades). On screen: "a run of 10 losses · within 100 trades · 98%", "the example: wins 1 in 6, independent trades · exact".
6. The hit ("You'll throw ten times for a six and never leave the table. But after ten losing trades, you walk away.") and the last line ("Maybe you were never cursed. Maybe you just walked away before your six.") are the ending, not facts. The 11th trade shown green on the panel is part of the picture ("the 11th was its six"), not data. The last card's check ("Before you quit: is this dry spell normal for its win rate?") is a question, never buy, sell or hold. No promise, no prediction, no Bybit.

## Not sure
- The strategy half assumes a fixed win rate and independent trades; real trades are neither, and a long run of losses can also mean the edge is gone. The card asks the viewer to compare the dry spell with the win rate, not to keep trading.
- Ludo's rules vary by country and by app (see 1).
