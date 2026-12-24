# Sources: The Treble Twenty (episode 93)

**Mechanism both halves share (the mapping test):** aiming under your own miss, next to a cliff. A throw (or a guess of the top) lands at random around where you aim; when the best target sits right beside a much worse one, aiming straight at it pays only if you rarely miss. The treble 20 sits between the 1 and the 5; the top of a chart sits right beside the drop.

Theme: luck (Keith's topic focus of 15 Dec 2026). Window: evergreen (the PDC World Darts Championship is on over Christmas; nothing in the video depends on it). No crypto move passed the news channel's tests in this run (trends/2026-12-24.md, 21:50 run).

Opening (hooklab.py pick for episode 93): words record ("The biggest score on a dartboard..."), text word ("UNLUCKY?"), picture place (the pub garden, wide, pushing in), beat2 event (at 1.5 s your dart thuds into the 1, right beside the treble 20), lock turn ("You aim at it every time you trade. Here's why."). Built as picked.

## The everyday half: darts

1. **The record: "The biggest score on a dartboard sits right between a one and a five."**
   - Tibshirani, Price & Taylor, "A statistician plays darts", Journal of the Royal Statistical Society A 174(1), 2011, pp. 213-226 (full text read 24 Dec 2026, https://www.stat.cmu.edu/~ryantibs/papers/darts.pdf; project page https://stat.cmu.edu/~ryantibs/darts/): "most players aim for the highest scoring region of the board (triple 20)" (project page); the board numbers and the BDO dimensions in Appendix A.1.
   - Graham Kendall (University of Nottingham), "Why the dartboard looks like it does, and how bad players can do better", The Conversation, 8 Jan 2016 (read 24 Dec 2026, https://theconversation.com/why-the-dartboard-looks-like-it-does-and-how-bad-players-can-do-better-52789): "by placing large numbers next to small numbers mistakes are heavily penalised"; "if you aim for 20 and are off target, you will score five or one by hitting one of the arcs that lie to either side". Republished by RTÉ Brainstorm, Dec 2025 (not an independent source).
   - The treble 20 (60) is the single biggest score on the board (the bull is 50): the same paper's score map (odds.py).

2. **The reason: "Miss the treble 20 by a finger's width, and you hit the one."**
   - Geometry (odds.py): the treble 20 bed spans 18 degrees; at its middle, 103 mm from the centre, half its width is 103 sin 9 = 16.1 mm, so a dart about 1.6 cm to the right of its centre is in the 1 (to the left, the 5). An adult finger is about 1.6-2 cm wide.
   - Why the board is like this: Kendall, above ("mistakes are heavily penalised"); the paper, section 5: the arrangement is credited to Brian Gamlin, 1896, who "boasted that his arrangement penalized drunkards for their inaccuracy" (citing Chaplin 2009). The video does not name Gamlin (darts historians question the story; Patrick Chaplin's page did not load).

3. **"But the pros aim at the treble 20. It only pays if your darts stray less than a finger's width."**
   - BBC Science Focus, "Where on the dartboard should useless players aim?" (Maddy Staple, 1 Aug 2011, read 24 Dec 2026, https://www.sciencefocus.com/science/where-on-the-dartboard-should-useless-players-aim/): "this strategy works well for professionals only because they're deadly accurate".
   - The paper, sections 2.1 and 4.2: "For sigma = 0 (perfect accuracy), the optimal mu lies in the T20"; "When sigma = 5, the best place to aim is still (the center of) the T20"; the best aim jumps to the treble 19 "at sigma = 16.4" (mm, the standard deviation of a throw on each axis). So "stray less than a finger's width" = a spread under about 1.6 cm. odds.py finds the same jump.

4. **The number that teaches: "So for a beginner, it averages about 10 a dart. Throw at random, and you'd average almost 13."**
   - Kendall, above, after Tibshirani: excellent players, "accuracy within 5mm", should aim for the treble 20; "Those accurate to only 60mm should aim 'somewhat lower than, and to the left of the board's centre'"; "A poor player aiming for treble 20 would average 10.2 points per throw, worse than the 12.8 points from just throwing randomly."
   - The paper: a dart landing at random on the board scores on average 370619.8075 / 28900 = 12.82, "a higher average than is achieved by many beginning players"; the first author (a spread of 64.6 mm) "scored an average of 11.65 over 100 throws, and he was trying his best!"
   - Science Focus: a random throw "typically scores around 12, which is better than a lot of beginners manage by aiming at the 20s".
   - odds.py: at a 60 mm spread, aiming at the treble 20 averages 10.25 (simulated 10.25); a dart landing at random 12.82 (simulated 12.80); the best aim at 60 mm is 12.43, low and left of the bull. "Beginner" follows the paper and Science Focus ("many beginning players", "a lot of beginners"); Kendall says "a poor player".

## The trading half

5. **"A chart's top is the same: the drop sits right beside it. Aim at your best guess of the top, and half the time it turns first."**
   - Said to you as a habit (no study of traders is claimed). The number is odds.py: a best guess, one as likely to be too high as too low, sits at the middle of where the top can land, so half the time the top comes below the order and the price turns before it fills, whatever the shape of the miss (normal and Laplace misses both give 50%).
   - Not said in the video, kept for the footnote and the report: if the guess is +20%, the top lands around it with a spread of 5 points, and a missed order means the price falls back to where you bought, aiming at +20% averages +10% and aiming one usual miss lower (+15%) averages +12.6% (filled 84 times in 100). It is an example, so it stays out of the voice.

6. **The hit: "You'd laugh at a beginner throwing for 60. Then you aim for the top. Maybe it isn't your aim. Maybe it's the target."**
   - The same thing on both sides (aiming at the best spot with an aim that cannot hold it), as in episode 92. No buy, sell or hold; the last card's check asks only how far your last guesses missed.

## What is uncertain
- The paper's model is a round normal spread; real throws spread more up and down than sideways (the paper's own general model), which moves the best aim but not the treble 20 result for poor players much.
- "A beginner" is not one fixed spread: 10.2 is for about 60 mm (Kendall); at 40 mm the treble 20 still averages 12.2, under the random 12.8.
- Who designed the board's order, and why, is a story told by the paper and by Kendall; the video says only what the layout does.
