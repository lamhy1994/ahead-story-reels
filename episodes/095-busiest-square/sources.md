# Sources: The Busiest Square (episode 95)

**Mechanism both halves share (the mapping test):** crowding through one shared corner. A rule sends everyone to the same place, so the same few squares get everyone's visits at once. In Monopoly three rules send you to Jail, so Jail is the square you stop on most, and because everyone leaves from that one corner, the streets one roll away (the orange set) are where the crowd lands. A trading app's list of top movers does the same to its users: it shows everyone the same few stocks, a third of all their buying goes into ten stocks a day, and the stocks they pile into then fall.

Theme: luck (Keith's topic focus of 15 Dec 2026; "Monopoly is all luck": the dice are fair, the board is not). Posted on Christmas Day. Window: evergreen. No crypto move passed the news channel's tests in this run (trends/2026-12-25.md, 13:50 run). A new idea, close to the open idea "Monopoly is all luck" in ideas.md (Chance and luck first, added 22 Dec 2026), which asked for a trading half with the same mechanism: that line is marked taken. Two earlier episodes used the round-number stop and target clusters (49, 85), so this one does not: its trading half is the attention funnel of an app's list.

Opening (hooklab.py pick for episode 95): words record ("The square you'll land on most in Monopoly isn't a street. It's Jail."), text captions (the first words as captions from frame 0, the chip "Monopoly · Jail: almost 2× any other square"), picture action (frame 0: a living room on Christmas Day, a giant board game on the floor, the family standing on its squares as the tokens; you have just thrown two big dice, which tumble across the board, and your mum is hopping along the top row), beat2 event (at 1.5 s your brother lands on GO TO JAIL and is flung across the whole board into the cage), lock turn ("Your trading app has a jail too. Here's why."). Built as picked.

## The everyday half: the board

1. **The record: "The square you'll land on most in Monopoly isn't a street. It's Jail."**
   - Ian Stewart, "Monopoly Revisited", Mathematical Recreations, Scientific American, October 1996 (copy at https://abel.math.harvard.edu/archive/21b_fall_05/Articles/monopolyrevisited.pdf): "players are almost twice as likely to occupy the Jail square (5.89 percent) as any other"; "The next most frequented square is Illinois Avenue (3.18 percent)"; the model counts "three consecutive doubles", the GO TO JAIL square and "The CHANCE and COMMUNITY CHEST cards, which may send a player to Jail".
   - Faisal Rashed, "Oh, the Places You'll Go in Monopoly", Towards Data Science, 15 Sep 2020 (https://towardsdatascience.com/oh-the-places-youll-go-in-monopoly-96abf70cdbd7): Jail is "by a large margin the most commonly landed-on space, with a steady-state probability of 0.0587"; counts jail and just visiting together; leaves out doubles.
   - Tim Heng, "Actuarial Monopoly: Bringing Markov Home to the Family", SOA Compact, 2012 (https://www.soa.org/news-and-publications/newsletters/compact/2012/may/com-2012-iss43/actuarial-monopoly--bringing-markov-home-to-the-family): "Jail is the most frequently occupied square"; square 24 (Trafalgar Square in the UK, Illinois Avenue in the US) second.
   - Plus Magazine (University of Cambridge), "Monte Carlo Monopoly", 1 May 1999 (https://plus.maths.org/monte-carlo-monopoly), on John Haigh's simulation (it calls it "Go To Jail ... the most frequently visited square").
   - odds.py (an exact Markov chain over whole turns, classic US board and cards, checked by a 2,000,000-turn simulation): the Jail corner takes 6.2% of all stops (sent there 3.9% + just visiting 2.3%), Illinois Avenue 3.18% (the same as Stewart's), so jail is 1.95 times the busiest street and 2.5 times an average square (1/40). Whether Jail and Just Visiting are counted together changes the percentage (5.87-6.2%), never the order: jail is first by far. The video says "almost twice".

2. **"Three rules send you there: a square, a card, three doubles."**
   - Stewart 1996 (above): the GO TO JAIL square, the cards, three doubles in a row. odds.py assumes one "Go to Jail" card in each deck (Chance and Community Chest), as in the classic US and UK games; the video says "a card".

3. **"So everyone leaves one corner, and the orange streets a roll away fill up."**
   - Plus Magazine 1999 (above): "the orange squares - Vine Street, Bow Street and Marlborough Street - are the handiest squares to own, because of their proximity to the Jail square"; Haigh: "The orange and red squares are best".
   - Heng, SOA 2012 (above): Red and Orange "represent good value"; they are "1-2 rolls from the Jail square".
   - Stanford MS&E 220 team report, "Monopoly: A Game of Strategy...Or Luck?", Autumn 2008 (https://web.stanford.edu/class/msande220/monopoly2.pdf): "after the effect of jail was considered in Model 2, Orange had the highest probability of being landed on."
   - odds.py: the orange set takes 8.8% of all stops, the most of any colour set (red 8.7%); from the jail corner an ordinary roll stops on orange 7 times in 18 (38.9%: totals 6, 8 and 9 are 5 + 5 + 4 of the 36 ways), a prisoner on the long stay 37.2%. "Fill up" is the picture of that: more stops than any other set.

## The trading half: the list

4. **"Your app's top movers list is that corner: it sends everyone to the same stocks."**
   - Barber, Huang, Odean & Schwarz, "Attention-Induced Trading and Returns: Evidence from Robinhood Users", Journal of Finance 77(6), 3141-3190, 2022 (abstract at https://econpapers.repec.org/RePEc:bla:jfinan:v:77:y:2022:i:6:p:3141-3190; working paper of July 2021 read in full at https://iimb.ac.in/sites/default/files/inline-files/attention-induced-trading.pdf): the app's "Top Mover" list "lists only 20 stocks and changes every day" and "displays stocks with the largest absolute percentage price changes from the previous day close"; stocks are shown only above $300 million of market value, and buying jumps at that cut-off (a regression discontinuity); a higher rank on the list goes with more buying; "Robinhood investors engage in more attention-induced trading than other retail investors". Robinhood users, May 2018 to August 2020; 4,884 herding events.
   - The video names no app and shows no app screen: the phone's screen is our drawing, with no names.

5. **The rehook: "But a stock on that list feels like a lucky find."** No claim: it is the viewer's feeling, answered by the next line.

6. **The number that teaches: "In one study, the stocks one app's users piled into lost about five percent in a month."**
   - Barber et al. 2022, abstract (published and working paper alike): "intense buying by Robinhood users forecasts negative returns. Average 20-day abnormal returns are -4.7% for the top stocks purchased each day." Working paper: "the top 0.5% of stocks bought every day lose about 4.7% over the subsequent month" (Table 8, day 20: -4.74%).
   - UC Davis, "What is the Continuing Effect of Brokerage Robinhood on the Stock Market?" (Karen Nikos-Rose, 5 Feb 2021, updated 18 Oct 2021, https://www.ucdavis.edu/curiosity/blog/what-continuing-effect-brokerage-robinhood-stock-market): "the top stocks bought by Robinhood users fall by five percent over the next month"; "Robinhood investors flocking into the same stocks at the same time".
   - The on-screen figure is -4.7% "over the next 20 trading days, on average"; 20 trading days is about a month. The pawns and the three squares going red are the picture of it; the +38%, +31%, +27% on the squares and the list are illustrations, not quoted figures.

7. **The hit: "Out of jail, a third of rolls hit orange. On that app, a third of buying hit ten stocks."**
   - Board: odds.py, 38.9% (an ordinary roll from the corner) and 37.2% (a prisoner): a little more than a third.
   - App: Barber et al., working paper: "about 35% of all net buying is in the top 10 stocks; for TAQ retail trades, 24% of net buying is observed in these stocks" (Table 3: 34.6% a day on average against 23.6%). The published version was not read in full; the abstract's figures match.

8. **The last line and card: "Maybe that stock didn't find you. Maybe the board sent you, with everyone else."** Card: "That stock didn't find you. / The board sent everyone." Check: "Before you trade a top mover, ask: who else did this list just send?" No buy, sell or hold; no promise; no prediction.

## Notes
- Monopoly is named in words only (as Powerball was in episode 94). The board in the video is our own drawing: a ring of 40 squares with colour bands and simple icons, no street names, no logo, no mascot, no card art; the corners say GO, JAIL and GO TO JAIL, which are the game's rules, not its artwork.
- Nothing here involves Bybit, a politician or a coin.
- Not reviewed by a native speaker; the voice is Kokoro bm_george.
