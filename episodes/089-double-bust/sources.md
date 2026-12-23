# Double Bust (episode 89, 23 Dec 2026, turn format, theme luck)

**Mechanism both halves share:** an early settlement rule under chance. Whoever is settled first loses the cases where, had they still been in at the end, they would have won: at blackjack the player acts first, so when player and dealer both bust the player loses (the double bust); with leverage the trader is settled at the liquidation price, so when the price dips and comes back the trader has lost and the market plays on.

## The idea
- Everyday half (a scene of chance, Keith's topic focus of 15 Dec 2026): you bust, the dealer busts too, and he still takes your chips.
- Trading half: losing a trade you called right, because leverage makes you go first.
- A new idea (not in ideas.md). Not in episodes.json: blackjack has not been used; episodes 37, 70, 80 and 81 touched leverage, but none told it as being settled first while the price plays on (37: a floor so close the trade is lost before it starts; 70: choosing leverage by the slider's middle; 80: betting it all; 81: a rare wipe-out repeated).
- News channel: looked, nothing passed (trends/2026-12-23.md, 13:50 run).

## The everyday half: blackjack
- Las Vegas Advisor, Question of the Day, 7 Dec 2011 (https://www.lasvegasadvisor.com/amp/question/2011-12-07/): "you lose on the "double bust"" … "because the player acts (and busts) first." "This effect alone gives the house an advantage of about 8%." Mimicking the dealer: Baldwin, Cantey, Maisel and McDermott (1956) "calculated a -5.6% expectation (house advantage) against a player using this strategy"; "Ed Thorp later revised the number to -5.73%"; "Adding back the approximate 2.3% you gain for the 3-2 bonus on naturals gets you to -5.7%."
- Cornell, Math Explorers' Club, "Blackjack" (https://pi.math.cornell.edu/~mec/2006-2007/Probability/Blackjack.htm): "(observe that if both the player and the dealer bust, the player loses)"; "Many people assume that the best strategy for the player is to mimic the dealer." … "a player disadvantage of about 6%."
- Duke, "How to play blackjack" (https://sites.math.duke.edu/~rtd/MEC/prob/blackjack.html): "a player disadvantage of about 6 per cent".
- Howard, "Optimal Blackjack Strategy", Texas A&M (https://people.tamu.edu/~phoward/m442/strategy21.pdf): "it means that even if the dealer eventually busts, the player has lost—the casino's primary advantage."
- odds.py, exact for an infinite deck (dealer stands on all 17s, the player copies him, no doubling or splitting, a natural pays 3 to 2): -5.67% a hand, both bust 7.9% of hands, the natural bonus gives back 2.3 points; simulation of 400,000 hands -5.77%. Said as "almost six cents a dollar"; the hit line rounds it to "six cents" right after.
- The felt in the picture says what casino tables say ("BLACKJACK PAYS 3 TO 2", "DEALER MUST DRAW TO 16 AND STAND ON ALL 17s"). No casino, brand or logo is named or drawn.

## The trading half: leverage
- At 10x the margin is a tenth of the position, so a dip of about 10% takes it (arithmetic; the same line as aheadlearn.app: "at 10x a move of about 10% takes the margin"). Exchanges liquidate a little before that (maintenance margin): odds.py's -9.5% variant.
- The number that teaches is ours (odds.py), said as an example, not a claim about any real coin: a price with no trend, 3% standard deviation a day (the house example of episodes 70 and 72), watched all the time; a month = 30 days; "a month you call right" = the price ends above the entry. Exact (reflection principle): 52.1% of months touch -10% at some point; 10.0% touch it and still end higher; that is 20.0% of the months that end higher. Simulation, 200,000 paths at 5-minute steps with the Brownian-bridge correction: 20.2%; with no trend in the price itself (a martingale) 20.7%; with the liquidation at -9.5% 22.4% exact, 22.7% simulated. So "one in five" holds for all three.
- Fees, funding and the liquidation fee are left out (they make it worse, never better). Nothing in the video says to use or avoid leverage, or to buy, sell or hold anything.

## The opening (hooklab.py pick for episode 89)
- words = scene: "You bust, the dealer busts too, and he still takes your chips." (12 words, present tense, no figure).
- text = captions: no card; the first words as captions from frame 0; HOOK_SUB "blackjack · both bust" as a small chip.
- picture = action: on frame 0 the dealer's card is already in the air towards your hand, the table and the hall in daylight under the glass roof, five players, the dealer, onlookers; the camera already moving in.
- beat2 = event: at about 1.5 s ("busts") the dealer turns his hidden card and draws: he busts too.
- lock = turn: "You lose trades you called right the same way. Here's why." (starts at 4.3 s).

## Checks
- tts.sh: 48.5 s, 125 words, 160 wpm; turns at sentences 3, 5, 8; rehook at 24.1 s (50%); loops ladder clean; every caption word heard (hearcheck.py). The first last line, "Maybe you weren't wrong about the price", was heard as "went wrong": changed to "Maybe you were right about the price", which also answers the rehook's "So you were right?".
- Footnote on screen: the sources of the 5.7% and the assumptions of the one-in-five.
