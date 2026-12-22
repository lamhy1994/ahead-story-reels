# The Away Stand (episode 86, turn format, theme luck)

**Mechanism both halves share:** wanting a result makes it feel likely (desirability bias), in a contest with exactly two sides. An hour before kick-off both stands are sure of opposite results, and fans pick their own team to win at least six games in ten when it wins five. Open a trade and you are its fan: up looks likely because up is what you want; and in futures your trade has an away stand of exactly its own size, because every long is matched by a short.

Claimed on 21 Dec 2026 by the 21:50 run, which stopped before making it; made and posted by the 13:50 run of 22 Dec 2026 (the same takeover as episode 79). Evergreen: no crypto move passed on 22 Dec (`trends/2026-12-22.md`).

## Opening (hook lab, `python3 hooklab.py pick 86`)
clock / word / action / event / turn, built as picked:
- words = clock: "An hour before kick-off, ..." (the time first; the countdown on the big screen shows it passing, 59:58, 59:57 ...).
- text = word: `WORD = "SURE?"` over the sky and roof, the first words as captions under it, gone when the first sentence ends.
- picture = action: frame 0 is the ground in daylight with both blocks already singing (scarves up, bobbing), you in the front row of the home block (amber, ring, tag, arms up), three stewards in the segregation gap, players warming up; the camera moves from the first frame.
- beat2 = event: at 1.5 s the away block holds up its cards, row by row, into WIN!
- lock = turn: "You do the same thing every time you open a trade. Here's why."

## Facts and where they come from
1. **Fans pick their own team to win six games in ten. It wins five.**
   Massey, Simmons & Armor, "Hope Over Experience: Desirability and the Persistence of Optimism", *Psychological Science* 22(2), 274-281 (2011), doi 10.1177/0956797610396223. Read in full: https://faculty.wharton.upenn.edu/wp-content/uploads/2012/04/Massey-et-al.-2011.pdf
   - 902 NFL fans invited, 728 answered at least one weekly survey, 386 answered at least 14 of the 17 (the study's own rule for inclusion), 2008 season, relatively even numbers of fans of all 32 teams; each week they predicted the winner and the point difference of every Sunday and Monday game.
   - p. 277: "participants predicted their favorite team would win at least 60% of the time, and they predicted that all other teams would win approximately 50% of the time." Note 2: "On average, participants' favorite teams won exactly 50% of their games."
   - Table 1 gives 69% as the probability of predicting the favourite team to win (the text does not explain the difference from "at least 60%"): the video uses the text's lower figure, six in ten.
2. **Even paid to be right, they're just as sure after four months.**
   Same paper: up to $3.50 a week, less $0.25 for each point of average absolute error, $50 to each week's best and a $25 gift card to a random participant. Abstract: "Despite accuracy incentives and extensive feedback, predictions about preferred teams remained optimistically biased through the entire season. Optimism was as strong after 4 months as it was after 4 weeks." The screen and strip say "paid for accuracy" (the pay was for accuracy, not for each right pick).
   APS column on the study, "Irrational Optimism: 'On Any Given Sunday'" (Jan 2011): https://www.psychologicalscience.org/news/were-only-human/irrational-optimism-on-any-given-sunday.html ("if we want something to happen, we're more sanguine that it will happen").
3. **Both stands know they'll win (the hook) and "Your stand says six in ten. So does theirs."** Second source for the everyday half: Love, Kopeć & Guest, "Optimism Bias in Fans and Sports Reporters", *PLoS ONE* 10(9): e0137685 (2015), https://pmc.ncbi.nlm.nih.gov/articles/PMC4564281: 1,116 NFL fans (April 2015) gave the teams they favoured 9.59 wins of 16 and the teams they disliked 6.10, both "significantly different from the logically necessary mean of 8"; "Because success within the NFL is zero sum, these results make clear that bias exists"; ESPN's 32 team experts predicted 8.93 wins on average in 2014. UCL news, Sep 2015 (https://www.ucl.ac.uk/news/2015/sep/nfl-fans-and-espn-reporters-overly-optimistic-about-team-prospects): "people's collective expectations exceed the total number of wins possible."
   Massey et al. do not report fans of both teams in one game separately; they show that fans of every team favour their own, which is what the two stands picture.
4. **In futures, every long is matched by a short. Your side is never bigger than theirs. Exactly the same size.**
   CFTC, Commitments of Traders explanatory notes, https://www.cftc.gov/MarketReports/CommitmentsOfTraders/ExplanatoryNotes/index.htm: "Open interest is the total of all futures and/or option contracts entered into and not yet offset by a transaction, by delivery, by exercise, etc. The aggregate of all long open interest is equal to the aggregate of all short open interest."
   CME Group, Volume and Open Interest, https://www.cmegroup.com/market-data/volume-open-interest/about.html: "Each open transaction has a buyer and seller, but for calculation of open interest, only one side of the contract is counted." Also CME's lesson "Understanding Open Interest": https://cmegroup.com/education/lessons/open-interest.html
   `odds.py` checks the identity with a toy market (every opened position has a counterparty: longs = shorts after every one of 100,000 random trades) and the stadium sum (two stands at 6 in 10 each add up to 12 in 10 for one game that only one side can win).
5. **"Open a trade, and you become its fan. So up looks likely, because up is what you want."** Said to "you" as a picture of a habit: the studies are about sports fans; nothing is claimed as measured about traders.

## What the video does not say, and why
- Nothing about the other side being "as sure" as you: some shorts are hedges, not bets against you. The video says only that every long is matched by a short and that the two sides are the same size (the CFTC's identity), and the six-in-ten line stays with the two stands.
- "Every trade has an away stand" is narrowed to futures in the next line. In spot trading every buy has a seller too, but a seller may be taking profit rather than betting on a fall.
- The ground is drawn as a football (soccer) ground, the studies are of NFL fans: the strip under the screen and the footnote say "NFL fans, 2008 season".
- "Week 17 of 17 · still 6/10" on the screen: the paper says at least 60% (its Figure 1 plots it week by week) and as strong after four months as after four weeks; the weekly values were not read off the graph.
- No platform, no coin, nothing about buying, selling or holding. The last card's check is a question to ask yourself.

## Numbers on screen
- 386 fans, 17 weeks, 2008 season; picked their own team 6/10, it won 5/10; paid for accuracy; week 1 to 17 (Massey et al. 2011).
- The countdown (59:58 ...) is a drawing of an hour before kick-off. The bars of longs and shorts have no scale: they show only that the two are equal.
