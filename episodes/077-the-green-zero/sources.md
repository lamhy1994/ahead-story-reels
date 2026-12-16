# The Green Zero (episode 77, 17 Dec 2026, turn format, theme luck)

**Mechanism both halves share:** a small edge built into every play, which one spin hides and many spins make certain (the house edge and the law of large numbers). On a single-zero roulette wheel an even bet on red and one on black cancel out on 36 pockets of 37, and the one green zero takes both, so covering both colours never wins. A trade placed without knowing the direction is the same bet: the ups and downs cancel out like red and black on average, and what is left every time is the fee in and the fee out. With a 1% target, a 1% stop and a 0.1% fee each way, that zero is nine times the casino's.

Topic: Keith's topic focus of 15 Dec 2026 (SKILL.md §0, "Topic focus": scenes of chance and luck), taken from ideas.md, "Chance and luck first" (one spin, anything can happen; a thousand spins, the casino wins → fees and spread on every trade). A different place from episode 73 (a terrace by the sea, the gambler's fallacy): a casino hall under a glass roof, and a different mechanism (the house edge, not the wheel's lack of memory).

Opening (hook lab, `python3 hooklab.py pick` for episode 77): words wrong · text captions · picture place · beat2 event · lock turn; CTA arm N. Built as picked.
- words = wrong: "Bet on red and black at the same time, and you still never win." (13 words; what everybody assumes, that covering both colours is safe, turned over; no money talk yet.)
- text = captions: the first words show as captions from frame 0; HOOK_SUB "the green zero" is the small chip at y 472.
- picture = place: frame 0 is the roulette table in the hall in daylight: the wheel turning with the ball running, the croupier, four players, you (amber, ring, YOU tag) with chips sliding onto red and black, another table and the hall behind; the camera pushes in.
- beat2 = event: at 1.5 s the ball drops into 32 ("32 red" pops on the wheel); red is paid (+2) and black is raked (−2) by 2.9 s; "0 · you, after both" at "never win".
- lock = turn: "You make that same bet when you trade. Here's why." The board rises out of the floor behind the wheel and draws a trade (up or down?).
- News channel: not used. Nothing in today's look passed (trends/2026-12-17.md, the 05:50 run).

## Facts

1. "Bet on red and black at the same time, and you still never win." / "Only one pocket in 37 is a green zero, and when it hits, both bets lose."
   - Société des Bains de Mer (Monte-Carlo), "European Roulette" rules (https://asset.montecarlosbm.com/2018-09/rules-of-games-european-roulette-EN.pdf, approved by the Gaming Commission under Law N° 1103 of 12 June 1987): "a revolving wheel ... with 37 compartments numbered from 0 to 36"; "half are red, half are black"; "Zero is neither red nor black"; on a zero, even-money bets "are barred by the Croupier and lose half of their value", or wait a spin (en prison).
   - DataGenetics (Nick Berry), "Roulette Wheel", 27 Jun 2015 (https://datagenetics.com/blog/july12015/index.html): "A European wheel has 37 pockets"; even-money bets pay 1 to 1 and lose on the zero; "the house odds are 2.70%" (18/37 − 19/37 = −1/37); the American double zero "increases the house odds to 5.26%"; "The odds ... are in the favour of the casino (in the long run)".
   - HowStuffWorks (John Grochowski), "How to Play Roulette" (https://entertainment.howstuffworks.com/how-to-play-roulette.htm): "The 0 and 00 have green backgrounds"; "18 numbers with red backgrounds and 18 with black backgrounds"; "If the ball lands on 0 or 00, all even-money bets -- in fact, all outside bets -- lose"; "European players face only a 2.7 percent edge"; "The house advantage in roulette comes from the 0 on the French wheel".
   - Caesars (Matt Villano), "How to Play Roulette: Rules, Bets & Odds", 30 Oct 2026 (https://www.caesars.com/las-vegas/explore/casino/how-to-play-roulette-at-a-casino): "European roulette has 37 pockets: numbers 1-36 and a single 0"; "the standard house edge is approximately 2.70%"; "This difference comes from the number of zero pockets on the wheel".
   - "Never win" holds under every rule: red or black, one bet pays and the other loses (net 0); on the zero both lose, all of it on most single-zero tables and half of it where la partage applies (Monte-Carlo). "Both bets lose" is true either way; the footnote names the single-zero wheel. Our sums (`odds.py`): red and black together, results 0 or −2, expected −2.7% of the two bets.
2. "Now guess up or down, and your wins and losses cancel out, like red and black." A trade with no edge: by definition its gains and losses average zero before costs. Said to "you" as a picture of a habit, no study quoted. `odds.py` checks the set-up the video uses: a price with no trend reaches +1% before −1% about half the time (50.25% exact for a price that moves in percentage steps; 51.0% in a coarse simulation).
3. "What's left is your zero: the fee in, and the fee out." / "But a fee of a tenth of a percent feels like nothing." 0.1% a side is an example, said as one, not a claim about any platform. The entry-level spot rates we read run on both sides of it: Blockchain.com Exchange, tier 1 (under $10,000 a month), maker 0.40% / taker 0.45% (https://exchange.blockchain.com/fees, no date shown); Binance.US, standard pairs, maker 0% / taker 0.019% for Advanced orders, while its Buy/Sell screens take a spread instead (https://www.binance.us/fees, read 17 Dec 2026). The spread is left out of our sums, so a real trade's zero is larger. No platform is named in the video or caption.
4. "Play for a 1% move, and that's a wheel with nine zeros." Our own sums (`odds.py`), an example and not a real strategy: target +1% and stop −1% from the entry, 0.1% fee on the way in and again on the way out, a price with no trend.
   - Win: +1% − 0.2% = +0.8%; loss: −1% − 0.2% = −1.2%; expected −0.2% a trade, −20% of the 1% you play for.
   - A wheel with 36 coloured pockets and z zeros loses z/(36 + z) of an even bet; z/(36 + z) = 0.2 gives z = 9 exactly (first order; 8.7 with the exit fee on the exit value and the barrier odds of a price that moves in percentage steps). The spread of results matches too (per unit: the nine-zero wheel −0.200 ± 0.980, the trade −0.195 ± 0.999). "About 9 zeros" in the footnote.
   - Break-even win rate: (1% + 0.2%) / (2 × 1%) = 60% ("to break even, win 60 trades in 100" on screen). The casino's wheel: 1 zero, the player wins 18 spins in 37.
   - Not said, for scale: a red player is ahead after 1,000 spins 18.8% of the time (exact binomial; 18.5% simulated), after 10,000 spins 0.3%; the no-edge trader above is ahead after 100 trades 1.8% of the time (46.0% without the fees).
   - Other targets with the same fee (not shown in the video): 0.5% → 24 zeros, 2% → 4, 5% → 1.5, 10% → 0.73.
5. The ending ("You'd never bet on a wheel with nine zeros. But you'd take that trade." / "Maybe it was never bad luck. Maybe you just never counted the zeros.") follows from 1 and 4; "maybe" because a trader with a real edge, or a bigger target, has a smaller zero. The last card's check ("Before you trade: put both fees next to the move you want.") is a check, never advice to buy, sell or hold.

## Not used, and why
- Wikipedia's "Roulette" page did not load in this run (permission request not answered); the four pages above were enough.
- Wizard of Odds and the gambling-industry guides in the search results (esports.gg, gambling.com, dotesports) were not opened as sources.
- "Most traders lose because of fees": no study opened; the video says only what the sums show for the example.
- Ritual (RITUAL), +1,074% then −80% around 2-5 Dec 2026 (trends/2026-12-17.md): no two reliable sources and no everyday mechanism in common with the luck theme; not used.

## Not sure
- 0.1% a side is an example; real fees run from near zero to about half a percent a side, plus the spread. The video says "a fee of a tenth of a percent" as the case it works through, and the footnote says "our sums".
- Whether this hook (a puzzle about covering both colours) holds viewers better than the quote hooks of episodes 73 and 76: unknown until it is scored (trends/hooklab.md).
