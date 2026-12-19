# The Long Shot (episode 79, turn format, theme luck)

**Mechanism both halves share:** the price of a long shot is set by a crowd that overrates tiny chances, so long shots pay back less per dollar. At the track the odds are the crowd's own bets (pari-mutuel) and bettors misperceive small probabilities (the favourite-longshot bias); in shares, investors overpay for lottery-like stocks that just jumped (the MAX effect).

Claimed on 17 Dec 2026 by the 21:50 run, which stopped before making it (no folder, nothing hosted); made by the 19 Dec 13:50 run with the same idea and the same opening. Evergreen: no crypto move passed on 19 Dec (trends/2026-12-19.md).

## Opening (python3 ../../hooklab.py pick 79)
`OPEN = {"words": "versus", "text": "board", "picture": "action", "beat2": "event", "lock": "turn"}`, CTA arm N. All five built as picked:
- versus: "The favourite, or the hundred-to-one long shot: which is the better bet?" Both sides are on the cover, side by side, tagged (favourite 2-1, long shot 100-1); most viewers pick the long shot after it wins at 1.5 s, and the join says why it is the worse bet.
- board: RACE 7 · TO WIN, favourite 2-1, long shot 100-1, to go 12 m counting down; 19 later phases (result, the ticket's $101, your trade, the crowd's bets, $1 came back, the jump, the month after, who overpays, your ticket).
- action: the field is mid-gallop on frame 0, the long shot nearest the camera; the camera tracks it.
- event: at 1.5 s the long shot wins by a nose: photo-finish flash, the board flips to WON, the stand jumps, torn tickets fly.
- turn: "You place that same bet when you trade. Here's why." at 4.7 s; the screen's odds board becomes a price chart whose last candle is the long shot.

## Facts
1. "The odds come from the crowd's own bets" (pari-mutuel betting).
   - JSTOR Daily, Mena Davidson, "Betting on the Longshot" (7 May 2022): all bets "are aggregated into a pool of money to be distributed among the winners ... with the house taking a small percentage off the top"; the odds are "calculated by the amount of money that has been wagered on them". https://daily.jstor.org/betting-on-the-longshot
   - Snowberg & Wolfers (below): US odds are "determined by pari-mutuel markets".
2. "... and crowds overestimate tiny chances."
   - Snowberg & Wolfers, "Explaining the Favorite-Longshot Bias: Is it Risk-Love or Misperceptions?", Journal of Political Economy 118(4), 2010, pp. 723-746; NBER Working Paper 15923 (April 2010), abstract: "we find evidence in favor of the view that misperceptions of probability drive the favorite-longshot bias, as suggested by Prospect Theory." https://www.nber.org/papers/w15923
   - NPR Planet Money (April 2010), Wolfers: "We're dreadful at perceiving the difference between a tiny probability and a small probability." https://www.npr.org/sections/money/2010/04/why_longshots_arent_long_enoug.html
   - Business Insider (21 Mar 2014): "people overestimate the likelihood of longshot horses winning and underestimate the likelihoods for favorites." JSTOR Daily quotes the paper: bettors "bet as though horses with tiny probabilities of winning actually have moderate probabilities of winning."
3. "Over ten years of American races, a dollar on favourites came back ninety-five cents. Only thirty-nine on hundred-to-one shots."
   - Snowberg & Wolfers, NBER w15923, p. 1: "Our data include all 6.4 million horse race starts in the United States from 1992 to 2001"; "the rate of return to betting on horses with odds of 100/1 or greater is about -61%, betting randomly yields average returns of -23%, while betting the favorite in every race yields losses of only 5.5%." Win bets (Figure 1). https://www.nber.org/system/files/working_papers/w15923/w15923.pdf
   - The same figures in NPR Planet Money (2010: "-61%", favourites "-5%") and Money (Taylor Tepper, June 2014, quoting the paper: -61%, -23%, 5.5%). https://money.com/dont-bet-but-if-you-do-bet-on-california-chrome/?amp=true
   - Our arithmetic (odds.py): 1 - 0.055 = 94.5 cents, said "ninety-five" and shown 95¢; 1 - 0.61 = 39 cents. The -61% is for odds of 100-1 *or longer*: the voice says "hundred-to-one shots", the board says "100-1 shot", the footnote names the paper.
   - The screen's "EVERY US RACE 1992-2001 · 6.4 MILLION STARTS · WIN BETS" is the paper's sample.
4. "It's whatever just jumped a quarter in one day. In American shares, those jumpers then trailed the calmest by about one percent a month."
   - Bali, Cakici & Whitelaw, "Maxing Out: Stocks as Lotteries and the Cross-Section of Expected Returns", Journal of Financial Economics 99(2), 2011, pp. 427-446; NBER w14804. Abstract: MAX is "the maximum daily return over the past one month"; "Average raw and risk-adjusted return differences between stocks in the lowest and highest MAX deciles exceed 1% per month." https://nber.org/papers/w14804 · https://econpapers.repec.org/RePEc:eee:jfinec:v:99:y:2011:i:2:p:427-446
   - Working paper (Aug 2008), https://archive.nyu.edu/jspui/bitstream/2451/27871/2/wpa08025.pdf: all NYSE, AMEX and NASDAQ stocks (CRSP), July 1962 to December 2005 (522 months); value-weighted decile 10 minus decile 1, -1.03% a month (Newey-West t -2.83), four-factor alpha -1.18%; equal-weighted -0.65%. Deciles 8, 9 and 10 hold stocks whose biggest daily return averaged "9%, 12%, and 24%" (so "a quarter in one day"); decile 10 returned -0.02% a month; deciles 1 to 7 "in the range of 1.00% to 1.16% per month". Decile 1 is about 1.01% by our arithmetic (-0.02 - (-1.03), odds.py): the board shows "calmest +1.0%", "biggest jumpers 0.0%". "The calmest" is our plain name for the lowest-MAX decile.
   - Why: "investors view these stocks as valuable lottery-like assets, with a small chance of a large gain"; "Errors in the probability weighting of investors cause them to over-value stocks that have a small probability of a large positive return" (working paper, p. 5). Summary: Alpha Architect, 7 Feb 2011 (quotes the same abstract). https://alphaarchitect.com/hot-off-the-jfe-press-maxing-out-your-returns/
   - These are American shares. The video says so and makes no claim about coins; we did not check whether the effect holds for crypto.
5. "At the track, the crowd overpays for long shots. On a chart, the crowd is you." The first half is facts 1-3 in other words (per dollar, long shots pay back less: bettors overpay for them). The second half is said to "you" as a picture of a habit, not a measured fact.
6. Examples, not data: race 7 and its odds (2-1 to 100-1), the long shot winning, "$1 on 7 pays $101" (a winning dollar at 100-1 returns the dollar plus 100: odds.py), the pool bars and the long shot's odds shortening from 150-1 to 100-1 as tickets fly in (how pari-mutuel odds move when money comes in; no real race), and the +25% chart (close to the top decile's 24% average). The footnote says the race and the chart are examples.
7. The last line ("Maybe you're not buying the breakout. Maybe you're buying the hundred to one.") and the card's check ("Ask: would I still want it without the jump?") are the ending, not facts. No buy, sell or hold, no promise, no prediction, no platform, no coin named.

## Script checks
118 words, 45.8 s, 160 wpm; parts: hook 0.1 s, lock 4.7 s, body1 8.1 s, rehook 21.7 s (47%), body2 25.1 s, lesson 33.7 s. Turns at sentences 3, 6, 7. Loops ladder clean. Hearing check: every caption word heard (hearcheck.py now accepts favorite/favourite and a hyphenated caption word heard as its parts, "hundred-to-one" as "100 to 1"). "Track odds" was heard as "trackards" and "overrate" as "overate", so S4 now says "The odds" and "overestimate".

## Stay check
Weakest 3 s on the first keyframe sheet: 27-30 s, where the month-after screen stood empty for 1.4 s before the jumpers' bar, and 24-27 s, where the counter sat at "+0%" for a second. Fixed: the bar labels show faded from the start of the month-after screen and the jumpers' bar lands on "jumpers"; the counter appears on "jumped". Also moved: the coins' camera pulled back so both coins and the screen above them are whole; the screen shots pulled back so the chart, the jump and the bars fit; the chips that repeated the board were removed (only the turn chip and the rehook chip stay); the crowd-overpays shot shows the screen's ticket with an OVERPAID stamp over the crowd raising magenta tickets.

## Not sure
- Whether a versus + board opening on a crowded racecourse holds viewers better than the last Reels: the hook lab scores it after 12 h.
- The month-after numbers are for 1962-2005; the paper's later robustness tables were not opened.
