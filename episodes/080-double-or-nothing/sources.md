# Double or Nothing (episode 80, turn format, theme luck)

**Mechanism both halves share:** all-in betting (ruin). When every round risks everything, one loss ends the game, so the chance of keeping anything shrinks every round, even when each bet is fair (double or nothing on a coin) or in your favour (a coin that lands heads 60% of the time). Bet size, not the odds, decides who goes broke.

Claimed and made on 19 Dec 2026 by the 21:50 run. Evergreen: no crypto move passed on 19 Dec (trends/2026-12-19.md: Permacast's largest 72 h fall -71.9% with no reliable source; Incentiv -66.7%; TAC's -90% is from July 2026 and a crowded exit, not chance; the Trump-linked token is politics).

## Opening (python3 ../../hooklab.py pick, episode 80)
`OPEN = {"words": "quote", "text": "captions", "picture": "place", "beat2": "event", "lock": "turn"}`, CTA arm N. All five built as picked:
- quote: "“Double or nothing?” says your friend, who just lost a coin toss." (11 words; the line everybody has heard, then who says it). The captions show the quotation marks from frame 0; HOOK_SUB "double or nothing" is the small chip.
- captions: no card; the first words are on the cover.
- place: a wide shot of a busy food court at lunch (sixteen tables, stalls, a menu board, people walking with trays), slowly pushing in; you (amber, the ring and a tag) and your friend at a front table; the coin is already in the air on frame 0.
- event: at 1.5 s coins fly up over eight other tables at once (the whole food court plays) and your friend pushes in a matching pile (×2 or nothing? tag).
- turn: "You say yes every time you trade. Here's how." at 4.4 s; the menu board flips into a trading screen (DOUBLE OR NOTHING · 16 TABLES).

## Facts
1. "Say yes four times, and you keep your winnings one time in sixteen." Exact: to keep anything you must win all four fair flips, 1/2 x 1/2 x 1/2 x 1/2 = 1/16 (6.25%); the 1 in 16 who does holds 16 times the stake, so the average never moves (odds.py, exact with fractions; simulation of 400,000 runs: kept 6.26%, average 1.002x).
2. "Every flip is fair. But one loss takes it all." Betting everything every round is the textbook road to ruin:
   - J. L. Kelly Jr., "A New Interpretation of Information Rate", Bell System Technical Journal 35 (July 1956), pp. 917-926, p. 919: betting the entire capital each time "would maximize the expected value of his capital", but "he would probably be broke and, in fact, would be broke with probability one if he continued indefinitely." https://homepage.sns.it/marmi/esameIUE/kelly.pdf
   - Wikipedia, "Gambler's ruin" (read 19 Dec 2026): "A persistent gambler who raises his bet to a fixed fraction of the gambler's bankroll after a win, but does not reduce it after a loss, will eventually and inevitably go broke, even if each bet has a positive expected value." https://en.wikipedia.org/wiki/Gambler%27s_ruin
3. "Now risk your whole account on every trade. Same game." Said to you as a picture of a habit (an account that one losing trade can empty), not a measured fact. The board's $1,000 → $2,000 → $4,000 → $0 is an illustration of all-in trades, marked as yours.
4. "Researchers gave 61 finance students and young professionals a coin. It lands heads six times in ten. More than a quarter went broke."
   - Victor Haghani & Richard Dewey, "Rational Decision-Making Under Uncertainty: Observed Betting Patterns on a Biased Coin", working draft 19 Oct 2016 (arXiv 1701.01427; SSRN 2856963): 61 subjects, "largely comprised of college age students in economics and finance and young professionals at finance firms"; $25 of starting capital; a coin that lands heads 60% of the time; 30 minutes; payout capped at $250; "28% of participants went bust and received no payout" (bust = under $2); "18 subjects bet their entire bankroll on one flip"; only 21% reached the cap; average payout $91. https://ar5iv.labs.arxiv.org/html/1701.01427
   - Haghani & Dewey, "Lessons from Betting on a Biased Coin: Cool heads and cautionary tales", Elm Wealth, 26 Oct 2016: the same 61 subjects, $25, "28% of participants went bust", "18 subjects bet their entire bankroll on one flip", average payout $91. https://elmwealth.com/lessons-from-betting-on-a-biased-coin-cool-heads-and-cautionary-tales/
   - Robert Tattersall, The Globe and Mail, "The importance of sticking to a plan when making investment decisions" (2016): 61 subjects, "primarily finance and economics students, plus young professionals at finance firms", a $25 pot, "28 per cent went bust". https://www.theglobeandmail.com/globe-investor/the-importance-of-sticking-to-a-plan-when-making-investment-decisions/article32653323/
   - On screen: 61 players · $25 each · 30 minutes; a coin that lands heads 6 in 10; 17 of 61 broke (28% of 61 = 17.1); "18 bet it all on one flip" on the board.
5. "Betting a tenth at a time, almost nobody goes broke." Our simulation (odds.py: the same coin, $25, up to 300 flips, the $250 cap, bust = under $2, 40,000 runs a size): a steady 10% of what you have each flip goes broke 0.0% of the time and reaches $250 94.4% of the time (15%: broke 1.2%, reached 95.1%; all in every flip: broke 80.8%). The authors' own simulation agrees: steady bets of 10%, 15% or 20% reach the cap "a 95% probability"; their conclusion: "betting 10% or 15% of one's account may have been a sound starting strategy". On the board: "broke ≈ 0% · 94% reach the $250 top · our simulation".
6. The last two lines ("Over lunch, you'd never bet your wallet. On a trade, you bet your whole account." / "Maybe you weren't unlucky. Maybe you just bet it all, every time.") are the ending, said to you with "maybe", not facts. The card's check ("Before each trade: if this one loses, can you take the next?") tells nobody to buy, sell or hold.

## What the video does not say
- Nothing about any platform, coin or real trade; no promise and no prediction. The coin test is a coin, not a market: the video says only that a real edge did not save players who bet too big, and that a steady small bet would have.
- The study's players are drawn as generic figures in the food court (no likenesses); the researchers are not named on screen beyond the footnote ("Haghani & Dewey 2016").

## Not sure
- Whether the 60% coin of a lab game reads as "an edge" to a trader: the rehook says it in those words ("But you've got an edge"), and the strip names the coin plainly.
- Wikipedia is a secondary source for the ruin statement; the Kelly paper is the primary one.
