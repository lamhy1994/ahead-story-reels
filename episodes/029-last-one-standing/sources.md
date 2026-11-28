# The Last One Standing (episode 29, turn format, 29 Nov 2026)

**Mechanism both halves share: chance and selection.** In a crowd that guesses, every toss sends the wrong half to their seats, so a crowd of a thousand always
leaves somebody who called about ten in a row by luck alone; a crowd of traders works the same way, and the ones you notice are the ones still standing.

The everyday thing: the heads-or-tails game played at fairs, school events and fundraisers. The trading behaviour: following (copying) a trader because of a winning streak.

## Opening (hook lab, `python3 hooklab.py pick` for episode 29)
`OPEN = {"words": "question", "text": "captions", "picture": "action", "beat2": "event", "lock": "turn"}`, `CTA_ARM = "N"`. Built as picked:
- words question: "Ten coin tosses in a row: how does one person do it?" (the question someone in the crowd would ask).
- text captions: no headline box; the first words are on the cover, HOOK_SUB "the heads-or-tails game" as the chip.
- picture action: frame 0 is the whole game from behind the crowd in daylight: a thousand people, a wave of them sitting down after toss 1, the coin in the air over the stage screen (TOSS 1 · HEADS · 500 STANDING), "you" standing in the crowd with a tag.
- beat2 event: at 1.5 s toss 2 lands, the screen drops to 250 and you sit down ("you · out on toss 2").
- lock turn: "You follow people like that when you trade. Here's why." (starts at 4.1 s).

## Facts
1. **How the game works** (the everyday half). Everyone stands, guesses heads or tails (hands on head or on the bottom), the coin is tossed, the wrong guessers sit down, and the last one standing wins.
   - Girl Guides of Canada (BC), "Heads or Tails" (no date): "STAND - Everyone who is playing stand up." "GUESS - Everyone chooses Heads or Tails - indicating their guess by placing their hands on their "heads" or "tails"" "All that choose correctly stay standing others sit" "The play continues until only one person remains standing." https://girlguides.ca/web/Documents/BC/camping/Heads%20or%20Tails.pdf
   - Givergy, "Head or Tails Fundraising Game": "if you guess wrong, you must sit back down as you are out of the game." "The last person standing will be your winner". "Usually, the game will last less than 10 rounds." https://www.givergy.com/uk/?p=26076
2. **"A thousand people started. Every toss, the wrong half sits down. After ten tosses, about one is still standing."** Each toss keeps about half: 1,000 × (1/2)^10 = 0.98.
   - NRICH (University of Cambridge), "Last One Standing": "Imagine a school assembly with 250 students. Everyone stands up and flips a coin." "People with tails sit down. People with heads flip again." "How many heads in a row do you expect the last one standing to have flipped?" and "How many people would you need to have in a school assembly for you to expect there to be someone still standing after ten flips?" (by our sums: 1,024). https://nrich.maths.org/7220 (also nrich.maths.org/problems/last-one-standing)
   - Warren Buffett, "The Superinvestors of Graham-and-Doddsville" (1984), Columbia Business School: an imagined coin-flipping contest of about 225 million Americans leaves "approximately 220,000 people" after ten flips and "215 people" after twenty, the same halving (our check: 219,727 and 215). Buffett uses the contest to set up the efficient-market argument and then argues that his own group's record "cannot be explained by random chance"; we use only the arithmetic. https://business.columbia.edu/insights/chazen-global-insights/superinvestors-graham-and-doddsville
   - Our own sums (`odds.py`, exact and checked by simulation): a thousand guessers, expected still standing after toss k: 1000, 500, 250, 125, 62.5, 31.3, 15.6, 7.8, 3.9, 2.0, 0.98. The game played to the end (a toss that would leave nobody standing is tossed again): the winner has called on average 10.06 tosses in a row (simulation of 20,000 games: 10.08); at least ten in 63% of games.
   - On screen the counts are the expected halves, rounded: 1,000 → 500 → 250 → 125 → 63 → 31 → 16 → 8 → 4 → 2 → 1 (a picture of the average, not one random game).
3. **"Out of a million people just guessing, about a thousand would do it."** Ten fair calls all right: 1 in 2^10 = 1 in 1,024, so a million guessers leave 976.6 on average (`odds.py`; one simulated million gave 1,015; one standard deviation is about 31). On screen: "≈ 1,000 win ten in a row" with "977 expected · ten right is 1 in 1,024 · our own sums". Footnote: "If every call is a 50/50 guess, ten right in a row is 1 in 1,024 (our own sums). An illustration of luck in a crowd, not a trading rule. Not financial advice."
4. **"But ten wins in a row feels like skill. It isn't proof."** The named study behind the trading half (not quoted in the video): Barras, Scaillet and Wermers, "False Discoveries in Mutual Fund Performance: Measuring Luck in Estimated Alphas", Journal of Finance 65(1), Feb 2010, pp. 179-216: 2,076 actively managed US equity funds, 1975-2006; they estimate 75.4% zero-alpha, 24.0% unskilled and only 0.6% skilled funds, and note that "many of the funds will have significant estimated alphas by luck alone". https://terpconnect.umd.edu/~wermers/FDR_published.pdf
5. **"So trading is the same game, only bigger. And you only see who's still standing."** Said to "you" as a picture of a habit (survivorship): no number is claimed. The field of "a million" on screen is an illustration (a disc of about a million seats round the fair; 977 lights, one over each person still standing).
6. The ending ("Ten tosses, you'd call it luck. Ten trades, you'd call it skill." / "Maybe you didn't find a genius. Maybe you found the last one standing.") is the ending, not a fact. The last card's check ("Before you follow a streak: how many others tried?") is a question, not advice: no buy, sell or hold, no promise, no prediction, no platform, no Bybit.

## Picking it
From `ideas.md` (Turn ideas, first batch): "Flip a coin ten times in a hall of a thousand people and somebody gets ten heads → the trader with ten wins in a row · among thousands, some win by luck alone · 1 in 1,024; survivorship. Name no platform and no leaderboard." Not in episodes.json (26: checkout lines, 27: restaurant queue, 28: phantom jam). Episode 26 was about your own losing streaks (strategy hopping); this one is about other people's winning streaks (selection). No vidIQ used.

## Not sure
- The heads-or-tails game is common at fundraisers and school events in the UK, Canada and Australia; not every viewer will have played it, but the picture explains it in a second (stand, toss, the wrong half sits).
- The video does not say how many people trade, and does not name any platform, leaderboard or trader.
