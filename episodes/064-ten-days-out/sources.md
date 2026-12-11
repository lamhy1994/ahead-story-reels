# Ten Days Out (episode 64, turn format, 11 Dec 2026, 21:50 run)

**Mechanism both halves share (the mapping test):** unknowns pile up with every step ahead. Tomorrow's forecast carries one day of unknowns; a ten-day forecast carries all ten, so it is right about half the time where a five-day one is right about nine times in ten (NOAA), because every day ahead adds its own small errors and they grow (Lorenz's rounded number). A price target a year out carries 365 days of unknown moves: for a coin that moves about 3% on a normal day, even the best possible target lands within 10% of the price a year later only about one time in seven (odds.py). In both, the further the forecast reaches, the less often one number is right.

The everyday thing (`story`): you plan a picnic ten days out, and the forecast changes every time you look.
The trading behaviour (`angle`): trusting a price target a year away, as if it were tomorrow's forecast.

Opening (`python3 hooklab.py pick`, episode 64): words you · text banner · picture action · beat2 event · lock turn, CTA arm N. Built as picked. The first sentence speaks to "you" ("Plan a picnic 10 days out, and the forecast changes every time you look.", 14 words). The banner: "Why the 10-day forecast / keeps *changing*", tag "the far-away forecast". Frame 0: a park by a lake in the sun, you in amber on your ring by a checked blanket with a friend, a child and a dog; days 1-5 stand on posts near the shore and days 6-10 far out on the lake, and the far ones are already flipping (sun, cloud, rain). Beat 2 at 1.5 s: a storm cloud and lightning over day 10, days 9 and 8 flip, and a gust takes the napkins. The turn starts at 5.2 s ("You trust that same forecast when you trade.").

## Facts

1. "Five days out, it's right about nine times in ten. 10 days out, about half."
   - NOAA NESDIS, "How Reliable Are Weather Forecasts?", publication date 26 Aug 2025 (https://www.nesdis.noaa.gov/about/k-12-education/weather-forecasting/how-reliable-are-weather-forecasts): "a five-day forecast can accurately predict the weather approximately 90 percent of the time", "a seven-day forecast can accurately predict the weather about 80 percent of the time", "a 10-day—or longer—forecast is only right about half the time."
   - NOAA SciJinks, "How Reliable Are Weather Forecasts?" (https://scijinks.gov/forecast-reliability, no date shown): the same paragraph; its picture labels days 1-5 "90 percent accurate", days 6-7 "80 percent", days 8-10 "only 50 percent". The two pages are one NOAA claim in two places, and neither says how the figures were measured.
   - An independent check of the shape: Penn State, METEO 3 "Assessing Forecast Accuracy" (Steve Seman; original materials by Lee Grenci) (https://courses.ems.psu.edu/meteo3/node/2285): "the further into the future the forecast goes, generally the less accurate it will be"; seven-day maximum temperature forecasts have mean absolute errors "of about 5 to 6 degrees Fahrenheit" against about 3 to 4 for three- or four-day ones; "often by 9 or 10 days into the future, forecasts lose skill completely". It gives no percentages, so the video's numbers are NOAA's.
   - On screen: green ticks on days 1-5 and the tag "5 days out · right 9 in 10"; red question marks on days 8-10 and "10 days out · right ½".

2. "Every day ahead adds its own small errors, and they pile up."
   - NOAA NESDIS (above): "Since we can't collect data from the future, models have to use estimates and assumptions to predict future weather. The atmosphere is changing all the time, so those estimates are less reliable the further you get into the future."
   - Edward Lorenz, 1961. APS News, "This Month in Physics History: Circa January 1961: Lorenz and the Butterfly Effect", Jan 2003 (https://aps.org/publications/apsnews/200301/history.cfm): he restarted a run midway, typing the numbers from the printout; "Six decimal places were stored in the computer's memory: .506127. To save space on the printout, only three appeared: .506."; "within just a few virtual 'months', all resemblance between the two had disappeared". MIT Technology Review, Peter Dizikes, "When the Butterfly Effect Took Flight", 22 Feb 2011 (https://www.technologyreview.com/2011/02/22/196987/when-the-butterfly-effect-took-flight/): "had rounded off one variable from .506127 to .506"; "that tiny alteration drastically transformed the whole pattern his program produced, over two months of simulated weather"; "This sensitivity makes weather very difficult to forecast far in advance." The two disagree on the simulated time ("a few virtual months", "two months"), so the video gives no time and no Lorenz numbers: it says only that small errors pile up.
   - On screen: grey "error" chips pop onto the tiles, one on day 1, two on day 2 ... forty on day 10, until the far row is buried; tag "small errors · every day". The counts are a picture (they grow faster than the days, as errors do), not a measurement.

3. "So a price target a year out has 365 days of them."
   - Crypto trades every day, so a year is 365 days of price moves. Our framing of the same mechanism, no study. On screen: the tiles flip to price days, and a line of 355 more markers rises from day 10 out to a PRICE TARGET billboard on the horizon (365 in all), tags "365 days" and "a year".
   - The price days show "±3%", "±4%" ... "±9%": 3% × √k rounded, the usual one-day spread of k days under the model in item 5.

4. "But a target with a chart feels like a fact." The rehook: the billboard draws a rising chart and stamps "FACT ✓", chip "feels like a fact". A picture of how a target looks, no claim about any real target. No coin, no number and no platform on the billboard.

5. "Say a coin moves about 3% on a normal day. A year out, even the best possible target lands within 10% only one time in seven."
   - `odds.py`, our own maths. Model: independent daily log-returns, normal, mean 0 (no trend), standard deviation 3% ("a coin that moves about 3% on a normal day": an example, not any real coin); 365 days. After T days the log price has standard deviation 3% × √T (a year: 19.1 times one day's spread). "Lands within 10%": the price ends between 0.9 and 1.1 times the target. The best possible target for that test sits at the middle of where the price can go (the median, nudged 0.5% because the band is not symmetric in logs).
   - Exact (normal CDF): a year out 13.9% = 1 in 7.2, so "one time in seven". Simulated: 14.1% over 40,000 coins. Tomorrow 99.9%, a week 79.4% (simulated 79.4% over 200,000), a month 45.9%, three months 27.6%.
   - How much the 3% matters: 2% a day gives 20.7% (about 1 in 5), 2.5% 16.6%, 3.5% 11.9%, 4% 10.4%, 5% 8.4%. Real prices are not a random walk with a fixed spread (fat tails, trends, calm and wild spells), so this is an illustration of how spread grows with time; the footnote says "a coin moving 3% a day, no trend".
   - On screen: the panel "7 coins · each moves about 3% a day · one year": seven paths from TODAY to A YEAR that end at the seven evenly spaced points of the year's spread (Brownian bridges in the scene: log moves 0, ±0.21, ±0.45, ±0.84), the ±10% band around the TARGET, one dot inside it, "1 in 7 · lands within 10% of the best target", "our maths (odds.py): 3% a day, no trend · exact 13.9%".

6. "You trust that same forecast when you trade." and "But you'll plan a year on one price." are said to "you" as a picture of a habit, no study. Nothing names a coin, a platform or a target, and nothing tells anyone to buy, sell or hold.

7. The ending ("You won't plan a picnic 10 days out. But you'll plan a year on one price." and "Maybe nobody fooled you. Maybe nobody can see that far.") is the hit, not a fact; "maybe" because some targets are sold to fool people. The last card's check ("Before you trust a price target: how many days away is it?") asks a question; no promise, no prediction.

8. Made up and said so in the footnote: the park, the people, the forecast tiles and their icons, the PRICE TARGET billboard and its chart, the coin's hops and the seven paths.

## Not sure
- NOAA's 90 / 80 / 50 figures are from an education page with no method; Penn State's course shows the same shape (skill falls with lead time and is mostly gone by 9-10 days) in degrees, not percentages. The video says "about".
- "3% on a normal day" is an example. Bitcoin's own day-to-day moves have often been somewhat smaller and small coins' much larger; with 2% the answer is about 1 in 5, with 4% about 1 in 10 (item 5).
- Episode 38 (It Just Rained) also used a weather forecast, for a different point (one rainy day does not make a 30% forecast wrong) and a different picture (one forecast board). This one is about the horizon and is built as a park by a lake with two rows of forecast tiles.

## The news channel (SKILL.md §0)
Looked at 21:50 (trends/2026-12-11.md): Temo (+608,402% in 24 h, a tiny token near its top, no reliable source), Apro (+254% in 24 h, at its top, under +300% in 72 h), and others under the threshold; StablR (24 May 2026) is older and was not measured. Nothing passed, so this episode is evergreen.

## The stay check
`stay.md` filled while looking at the keyframe sheet; `python3 staycheck.py --check` OK. Weakest 3 s while building: 3-6 s, where an over-the-shoulder shot cut you off at the frame's edge and nothing changed; it is now days 8-10 close, day 10 flipping to sun on "changes" and to rain with lightning on "look". Also changed: the tiles were first one long row that hid days 4-10 behind each other; they are now two rows (1-5 near, 6-10 far), so the ticks and the question marks can be seen side by side.
