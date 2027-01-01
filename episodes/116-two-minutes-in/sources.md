# Two Minutes In (episode 116, 1 Jan 2027, turn format, theme luck)

**Mechanism both halves share:** how much a head start tells you about the final result depends on how big a share of the whole it is. In football one goal is about a third of the score, so even between two equal teams with random goals the side that scores first wins about two games in three; a week is one of fifty-two in a trading year, so with no edge a winning first week ends in a winning year only about 54 times in 100.

## The idea
- Everyday half (a scene of chance and luck, Keith's topic focus of 15 Dec 2026; football is his own example): one-nil after two minutes, and the pub is already singing.
- Trading half: reading your first week of the trading year as a sign of the year (posted on 1 January).
- A new idea (not in ideas.md). Not in episodes.json: no earlier episode used the first goal, a head start or the start of a year. Close in lesson to episode 82 (Too Short to Tell: luck in a short match, a strategy judged by ten trades) and 75 (Won the Toss): this one is about a start as a share of the whole, and why the pub is half right and you are not.
- News channel: looked, nothing passed (trends/2027-01-01.md, 13:50 run: TAC's bridge exploit of 20 Dec is a theft, no chance-and-luck everyday half; the rest are older, seen or under the thresholds).

## The everyday half: the first goal
- CIES Football Observatory, Weekly Post 293, "Impact of first goal: Red Star Belgrade at the top", 27 Apr 2020 (https://football-observatory.com/IMG/sites/b5wp/2019/wp293/en/; https://football-observatory.com/Impact-of-first-goal-Red-Star-Belgrade-at-the-top-2417): "Domestic league matches played between 01/01/2015 and 31/12/2019", 92 top divisions; "The average for the 92 competitions analysed is just below 70%"; "the percentages go from 71.1% in the English Premier League to 67.8% in the German Bundesliga".
- Inside World Football, "First goal wins, 70% of the time, unless you are the Saints or Central Coast Mariners", 28 Apr 2020 (https://www.insideworldfootball.com/2020/04/28/first-goal-wins-70-time-unless-saints-central-coast-mariners/): the same CIES figures ("generally goes on to win in about 70% of matches"). A press copy of CIES, not an independent source.
- Liu, T., García-de-Alcaraz, A., Wang, H., Hu, P. and Chen, Q., "Impact of Scoring First on Match Outcome in the Chinese Football Super League", Frontiers in Psychology 12 (2021), 662708 (https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2021.662708/full): 1,116 matches with at least one goal, 2014-2018: "Regarding the teams that scored first, 66.31% won their matches, 20.70% achieved a draw, and 12.99% lost." The independent second source (a different league: about two in three).
- Lago-Peñas, C., Gómez-Ruano, M., Megías-Navarro, D. and Pollard, R., "Home advantage in football: Examining the effect of scoring first on match outcome in the five major European leagues", International Journal of Performance Analysis in Sport 16(2), 411-421 (2016) (abstract: https://econpapers.repec.org/RePEc:taf:rpanxx:v:16:y:2016:i:2:p:411-421): 2014/15, the big five leagues; teams scoring first at home "went on the obtain 84.85% of points won in these games", away 76.25% (points, not wins: background only, not said).
- Said: "The team that scores first wins about seven matches in ten." (CIES: just below 70%, Premier League 71.1%; Liu et al.: 66.3%). Shown: ten balls, seven lit W, "7 in 10 win", "just under 70% · 92 top leagues, 2015–19 · CIES Football Observatory".

## Why: two equal teams, random goals
- Haigh, J., "On the ball", Plus Magazine (Millennium Mathematics Project, University of Cambridge), 1 May 2002 (https://plus.maths.org/ball): a Poisson model for evenly matched teams, goals at random; W = 0.717 at 2 goals a game down to 0.646 at 3.4; "we expect a team to win about 2/3 of the games in which it scores first, and draw about 1/5 of them"; "if the mean number of goals is small, the first goal is likely to be the only goal".
- odds.py reproduces Haigh exactly (0.717 at 2.0, 0.646 at 3.4; simulation within 0.001) and gives 0.675 win, 0.205 draw, 0.120 lose at 2.7 goals a game.
- Opta Analyst (Ali Tweedale), "Premier League goals low", 26 Sep 2025 (https://theanalyst.com/articles/premier-league-goals-low-stats): Premier League seasons 2021-22 to 2024-25 "each one averaged at least 2.82 goals per game"; the competition's lowest, "2.45 goals per game in 2006-07". So "a game with so few goals", "two or three goals", and one goal about a third of the score (1/2.7 = 0.37; 1/3 at 3 goals).
- Said: "Even between equal teams, with random goals, the first scorer wins two games in three." and "With so few goals, one goal is a third of the score." Shown: the equal-teams panel (2 of 3 balls W, "our model, about 2.7 goals a game · the same as Haigh, Plus Magazine 2002"), the screen: two equal shirts and a coin; three goal slots, one filled, "1 GOAL ≈ ⅓".
- Why the real figure (about 70%) is close to the equal-teams model (about 67%): the better team scores first more often, which pushes the real figure up, and a team that goes ahead tends to sit back while the other attacks, which pulls it down; the video says only that even equal teams get two in three (Haigh; odds.py), not that quality plays no part.

## The trading half: one week of fifty-two
- odds.py: 52 independent weekly results that average zero (no edge). Exact for normal weeks: P(year up | first week up) = 1/2 + arcsin(1/√52)/π = 0.5443, and 0.4557 after a losing first week. Simulated: 0.545 (normal), 0.535 (fat tails, Student t with 3 degrees of freedom), 0.545 (weeks of ten coin-flip trades of random size). For comparison, a trader whose years end up 60% of the time: 0.640 after a winning first week, 0.555 after a losing one.
- Said: "But a week is one of fifty-two." "With no edge, a winning first week ends in a winning year fifty-four times in a hundred." Shown: 100 dots, 54 green, "54 in 100 up", "after a losing first week 46", "our model: 52 independent weeks that average zero"; the calendar YOUR YEAR · 52 WEEKS over the pub with week 1 amber and the other 51 flipping green and red.
- Not runnable on /ig/: the chance that a winning first week ends in a winning year (54%, no edge) is not one of the three calculators (losing streak, fees, double or zero).
- What the video does not say: that a good start is bad, that weeks are always independent, or anything about buying, selling or holding. "No edge" is stated on screen and in the voice; the footnote calls it an illustration of chance. No coin, platform or exchange is named. "Your first week of trades" is a picture of a habit said to "you", not a study of traders.

## Numbers said or shown, and where each comes from
- "one-nil after two minutes, eighty-eight still to play": the scene (a 90-minute match); the screen clock runs from 2:01 in real time, so it reads 2:47 on the last card, "still 87 min to play".
- "about seven matches in ten" (CIES 2020; Liu et al. 2021 give 66%).
- "two games in three" for equal teams (Haigh 2002; odds.py 0.675 at 2.7 goals).
- "a third of the score" (one goal of about three: Opta Analyst 2025 on goals per game).
- "one of fifty-two" (weeks in a year).
- "fifty-four times in a hundred", and 46 on screen (odds.py, exact).

## The opening (hooklab.py pick for episode 116)
- words = climax: "One-nil after two minutes, eighty-eight still to play, and the pub is already singing." (14 words, present tense; the result of the match is held back until the last line says it is still early; the check word is "still").
- text = captions: no card; the first words as captions from frame 0; HOOK_SUB "your local · kick-off + 2 min" as a small chip.
- picture = place: frame 0 is the pub's beer garden on match day in bright afternoon light, seen from behind the crowd: three rows of picnic tables, fans in red with arms and red-and-white scarves up, pints on the tables, the big screen on the brick pub wall showing GOAL! and RED 1–0 BLU 2:01, festoon lights, and you (amber, with your ring and tag) in the front row; the camera pushes in slowly; the fans are already jumping.
- beat2 = event: at 1.5 s the whole garden leaps again, pints go up and beer sprays, music notes rise, and GOAL! pulses on the screen.
- lock = turn: "You'll do the same with your first week of trades. Here's why." (starts at 5.5 s); the camera goes to you as your phone lights green, then the screen wipes from the match to YOUR WEEK 1 with candles and ▲ UP.
- Whisper writes the spoken "one-nil" as "1 0", so the hearing check lists "One-nil" as not matched; the voice says it (the transcript has "1 0 after 2 minutes" in its place).

## The world
- A pub beer garden from a bright afternoon to dusk: a brick pub (THE LOCAL on a hanging sign) with a big screen on its garden wall (a canvas: the match with moving players, the score bug and a clock that keeps running, GOAL!, then YOUR WEEK 1, EQUAL TEAMS · RANDOM GOALS, three goal slots, WEEK 1 OF 52, the match again), nine picnic tables in three rows with 35 fans (armsUp from kit.js, scarves, pints), hedges, trees, festoon lights that glow at dusk, music notes and beer spray; at the rehook a 52-week calendar on stilts rises over the pub roof (week 1 amber, the rest flip green or red during the 54-in-100 line) and sinks back for the last line.
- kit.js unchanged: the pub, the screen, the tables, the calendar and the canvases live in scene.js.
