# The Twin Chart (episode 40, turn format, evergreen, 3 Dec 2026)

**Mechanism both halves share: many comparisons make a coincidence almost certain.** 23 people make 253 pairs, so two of them share a birthday more often than not; a hundred coins on a watchlist make 4,950 pairs of charts, so some pairs look like twins by chance alone, and a twin says nothing about what comes next.

Opening (`python3 hooklab.py pick` for episode 40): words you · text captions · picture action · beat2 event · lock turn. Built as picked: the first sentence says "you're watching"; no headline box, the first words are captions from frame 0 with the chip "match day · 23 people on the pitch"; frame 0 is the stadium in daylight with the game already on (blue attacking the near goal, the ball and the players moving) and you (amber, tag) at the front of the near stand; at 1.45 s two players get birthday hats, confetti and the same date (the second event); the turn "And it's why some crypto chart always looks like the last pump" starts at 4.4 s. No CTA.

Crypto news channel: looked (trends/2026-12-03.md); nothing passed (Ritual and wojak still at their tops with no ending; nothing fell 80% inside three days; WLFI tied to a politician's family). This episode is evergreen.

## Facts

1. "Two people on the pitch you're watching probably share a birthday." 22 players and a referee are 23 people. With 365 equally likely birthdays (29 February left out) the chance that at least two of 23 people share one is 50.73% (exact, `odds.py`; 50.70% in 200,000 simulated groups). "Probably" = more likely than not.
   - Science Buddies, "Using Probability to Understand the Birthday Paradox", Scientific American (scientificamerican.com/article/bring-science-home-probability-birthday-paradox/): "there is actually about a 50–50 chance that two of them will have the same birthday"; "each group of 23 people involves 253 comparisons, or 253 chances for matching birthdays"; excludes 29 February.
   - Harvey Mudd College Math Fun Facts, "Birthday Problem" (Francis Su et al., math.hmc.edu/funfacts/birthday-problem/): "the answer is only 23 people to have at least a 50 percent chance of a match."
   - University of Washington CSE 312, "Birthday 'Paradox' Notes", Spring 2026 (courses.cs.washington.edu/courses/cse312/26sp/files/notes/birthday_paradox.html): "If you have at least 23 people, there is a greater than 50% chance that two people in the room have the same birthday" (365 equally likely days).
   - Real birthdays are not spread evenly over the year, which only raises the chance of a match a little (noted, not said).
2. "Twenty-three people on a pitch make 253 pairs." 23 × 22 / 2 = 253 (Scientific American above; `odds.py`). On screen: "253 pairs → 50.7%".
3. On screen only: "2014 World Cup: 16 of 32 squads of 23 had one."
   - BBC News Magazine, James Fletcher (More or Less, BBC Radio 4), "The birthday paradox at the World Cup", 16 Jun 2014 (bbc.com/news/magazine-27835311; read through a copy of the page whose canonical link is that address): "in any group of 23 people there is a 50% chance that two share a birthday"; "Using the birthdays from Fifa's official squad lists as of Tuesday 10 June, it turns out there are indeed 16 teams with at least one shared birthday - 50% of the total." Also "Five of those teams, in fact, have two pairs of birthdays." The page says it is "a quick look at the figures and not a definitive analysis".
   - AFP, "Football: World Cup demonstrates Birthday paradox", Tokyo, 16 Jun 2014 (as carried by Dunya News, dunyanews.tv/en/Sports/225640): "16 of the 32 teams at the World Cup have players who share a birthday"; "precisely half the competing teams have at least one shared special day, and five have two pairs of birthdays."
   - Longreads (16 Jun 2014) quotes the BBC count and links the BBC article.
   - Our check: 32 squads × 50.73% = about 16.2 squads expected (`odds.py`).
4. "A hundred coins on your watchlist make almost five thousand pairs." 100 × 99 / 2 = 4,950 (`odds.py`). "Your watchlist" is said to "you" as a picture of a habit; no count of real watchlists is claimed.
5. "So we drew a hundred charts from pure coin flips. About 30 pairs came out over 90% alike." Our own simulation (`odds.py`): 100 walks of ±1 a day (heads up, tails down), 60 days; "alike" = the correlation of the two price lines over the 60 days above 0.9. Over 2,000 draws of 100 charts: mean 30.2 twin pairs (median 29, middle half 21-38). Cross-checked in plain Python on the first 5 draws. The video shows draw 32 (30 twin pairs) and overlays its most look-alike pair (charts 7 and 16, correlation 0.957, "96% alike" on screen).
6. "What came next? The same way only half the time." In the next 31 days the two charts of a twin pair ended up both higher or both lower in 49.6% of 60,374 twin pairs (`odds.py`); in the draw on screen 15 of 30. Coin flips have no memory, so this is what the simulation must show: it is an illustration of the mechanism, not a claim about any market. The footnote says the charts are coin-flip walks and the sums are ours.
7. The chart on the big screen "before the last pump" is a drawing: one of the coin-flip charts with a rising line added after it. No coin, exchange or real chart is shown or named.
8. The last two lines ("Two people share a birthday, it's luck. Two charts share a shape, it's a signal?"; "Maybe that chart wasn't telling you anything. Maybe you just looked at enough of them.") are the ending, not facts. The last card's check, "Before you trust a twin chart: how many did you check?", asks the viewer to count their own comparisons; no advice to buy, sell or hold, no promise, no prediction, no Bybit.

## Not sure
- Instagram has had no retention chart from Keith for a turn Reel yet; the stay check is our own estimate (stay.md).
- The pitch is drawn small next to the players so the 253 threads read on a phone; it is a storybook stadium, not a scale model.
