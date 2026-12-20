# The Award Curse (episode 83, turn format, theme luck)

**Mechanism both halves share:** regression to the mean. An award, or your own pride, picks the best month out of many; the best of many is partly luck, so the next month falls back to normal whatever anyone does, and the fall gets called a curse. Football: the Manager of the Month is given for an exceptional month, and the month after is the team's normal again. Trading: your best month of the year is your luckiest one too, so the month after it is almost always worse with nothing changed.

Claimed and made on 20 Dec 2026 by the 21:50 run. Evergreen: no crypto move passed on 20 Dec (trends/2026-12-20.md: Bitway's largest 72 h fall -49.7%, under the threshold; Jelly-My-Jelly and Permacast still without a reliable source; DeXe's July 2026 fall is older and covered only by aggregators).

## Opening (python3 ../../hooklab.py pick, episode 83)
`OPEN = {"words": "wrong", "text": "board", "picture": "place", "beat2": "event", "lock": "turn"}`, CTA arm N. All five built as picked:
- wrong: "You've seen the Manager of the Month curse, and it's not a curse." (13 words: what everybody believes, turned over with "not", said to you; no figure).
- board: the scoreboard from frame 0 to the end: MANAGER OF THE MONTH · award month 2.6 · next month ?; then the goal against, your trading account, the month after (1.6), the rest of the season (1.6), the luck above normal, your trading months (12 normal, 15 best), the bigger size, nine in ten worse, one month each side, your touch.
- place: frame 0 is a wide shot of the stadium in afternoon sun, slowly pushing in: the manager on the touchline holding up the gold Manager of the Month trophy beside a presenter and a photographer (flashes), the players lined up, the crowd, you in the front row (amber, the ring and a tag), the big screen above the stand.
- event: at 1.5 s the ball goes into the home net behind him; the board's next-month cell turns red (0-1).
- turn: "Your trading account has the same curse. Here's why." at 4.2 s; the big screen flips to your trading months.

## Facts
1. "In the award month, their teams took two point six points a game." / "The month after, one point six, the same as the rest of their season."
   - Kevin Pullein, "Why the EFL Manager of the Month award is a blessing not a curse", Racing Post, 12 Sep 2019: "I investigated EFL Managers of the Month in the ten seasons 2009-10 to 2018-19"; an award every month from August to April in the Championship, League One and League Two, "a total of 270"; "In the month their manager won the award teams averaged 2.6 points per game." "The next month they averaged 1.6 points per game." "Over the rest of the season – that is to say, every month apart from the month of the award and the next month – they also averaged 1.6 points per game." "I have heard people call the Manager of the Month award a curse. It is not." "the Manager of the Month award is given for an exception, after which results return to normal." https://www.racingpost.com/sport/opinion/kevin-pullein/why-the-efl-manager-of-the-month-award-is-a-blessing-not-a-curse-afnkN2D0OumA/
   - Lower Tiers, "Is the EFL Manager of the Month curse real — or just football folklore?" (Championship, the past two seasons, FBRef match logs; no byline or date shown): "Across the dataset, there is a noticeable decline of around one point per game after managers receive the award." https://lowertiers.co.uk/manager-of-the-month-curse
   - Football365 (Ian Watson, 13 Oct 2023), every Premier League Manager of the Month from Aug 2022 to Sep 2023: 8 of the 9 listed winners had fewer points a game the month after (a case list, not a study; not said in the video). https://www.football365.com/news/feature-premier-league-manager-of-the-month-2022-23-winners-curse
2. "The award just picks their luckiest month."
   - Significance (Royal Statistical Society), "Dr Fisher's Casebook: Back to the average", vol 17 issue 1, Feb 2020, pp. 44-45: "football's 'manager of the month', for example, tends not to do so well the following month"; of the Sports Illustrated jinx, "Regression towards the mean again tells us we should expect this". https://academic.oup.com/jrssig/article/17/1/44/7029427
   - Paul Kirkham, Nottingham University Business School blog, 1 Oct 2015: "Usually he doesn't do so well the next month." "Exceptional performance, good or bad, always regresses to the mean." https://blogs.nottingham.ac.uk/mba/?p=741
   - Pullein (as above) makes the same point with Kahneman's flight instructors: "the cadet was probably just lucky on that particular attempt and therefore likely to deteriorate regardless"; "The instructor had attached a causal interpretation to the inevitable fluctuations of a random process."
   - "Luckiest" is the video's plain word for "an exception, after which results return to normal": the part of the award month above the team's normal (2.6 against 1.6) did not last. The board labels it "above normal", not "luck".
3. "But your best trading month feels like proof you've cracked it." / "It isn't. It's your luckiest month, picked the same way." / "So you go bigger, and you're back to normal." Said to you as a picture of a habit; no study is cited for what traders do. On screen the example's numbers (odds.py): 12 wins in 20 trades in a normal month; the best of 12 months averages 15.5 wins (most often 15), so about 3 of its wins are luck.
4. "About nine times in ten, the month after your best is worse." odds.py: with 12 wins in 20 normally and months independent, the month after the best month of the year has fewer wins 88.5% of the time (the same 6.3%, more 5.1%; simulated, 200,000 years: 88.5%); with any smooth, independent monthly result the next month would have to be the best of 13, so it is worse 12 times in 13 (92.3%). "About nine times in ten" covers both.
5. The last two lines ("His team didn't get worse in a month. You didn't get better in one." / "Maybe you never lost your touch. That month was just your luckiest.") are the ending, said to you with "maybe", not facts. The card's check ("Ask: was that my normal month, or my luckiest?") tells nobody to buy, sell or hold.

## What the video does not say
- No manager, club, league table or real match: the stadium, the trophy and the goal are drawn, and no real person's likeness is shown. The data is EFL (the second to fourth tiers); the video says "their teams", not the Premier League.
- Nothing about any platform, coin or real trade; no promise and no prediction. The trading months are an example (the board says "example").
- It does not say the award month is pure luck: part of a good month can be real; what the data shows is that the part above the season's normal did not last.

## Not sure
- Pullein's figures are one columnist's own count (270 awards); Lower Tiers (about one point a game, two seasons) and Football365 (8 of 9, one season) point the same way but are small and not studies. No page gives a test or a control group.
- The Significance column names no author in the text read; it applies regression towards the mean to jinxes in general and mentions the football award in passing.
