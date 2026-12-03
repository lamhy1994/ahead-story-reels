# Everyone's Shortcut (episode 42, turn format, evergreen, 3 Dec 2026)

**Mechanism both halves share: crowding.** A shortcut is fast only while few take it: every driver picks the road that is fastest for them, so they all pick the same one and it jams. A trading pattern is the same kind of shortcut: it pays only while few trade it, and once everyone knows it, the crowd takes the gap away.

## The everyday half: the map-app shortcut that is jammed (Braess's paradox)
1. "Every driver picks the road that's fastest for them. In the classic example, all four thousand pick the same one. And the shortcut makes every one of them fifteen minutes later."
   - Wikipedia, "Braess's paradox" (read 3 Dec 2026): https://en.wikipedia.org/wiki/Braess%27s_paradox. The example: 4,000 drivers; Start-A takes (drivers)/100 minutes, Start-B a constant 45; a shortcut of about 0 minutes; "costing everyone 80 minutes instead of the original 65". Why: "if each driver is making the optimal self-interested decision as to which route is quickest, a shortcut could be chosen too often for drivers to have the shortest travel times possible." Braess named it in 1968 (Pigou described it in 1920).
   - Rafael Pass, A Course in Networks and Markets: Game-theoretic Models and Reasoning, ch. 7 "Traffic Network Games", Example 7.1 (Cornell; read 3 Dec 2026): https://www.cs.cornell.edu/~rafael/networks-html/chapter7.html. "4,000 players traveling from A to B"; half and half: 20 + 45 = 65 minutes; with a road from C to D of time 0, "Highway" is strictly dominant: 40 + 40 = 80; "by adding an extra road, we have increased everyone's travel time from 65 to 80!"
   - Our own check: `odds.py` (no shortcut: 2,000 / 2,000, 65 minutes each way; everyone on the shortcut: 80 minutes, and leaving it costs 85; drivers who switch one at a time to their fastest route all end up on the shortcut, 4,000 of 4,000).
   - The hook ("Your map app finds a shortcut, and so does everyone else's") is said to "you" as an everyday experience; the video makes no claim about how any real navigation app routes traffic and names none.
   - Not said in the video: real cases on Wikipedia's page (Stuttgart 1969, New York's 42nd Street on Earth Day 1990, Seoul's Cheonggyecheon).

## The trading half: a pattern that stops working once everyone knows it
2. "A winning pattern is a shortcut too. It pays until everyone knows it." The mechanism, said to "you"; the study below is what backs it.
3. "One study tracked ninety-seven patterns from research papers. Once published, they paid less than half as much. The best ones fell the most."
   - R. David McLean and Jeffrey Pontiff, "Does Academic Research Destroy Stock Return Predictability?", The Journal of Finance 71(1), February 2016 (DOI 10.1111/jofi.12365), read 3 Dec 2026 from the published PDF: https://www.gwern.net/doc/economics/2016-mclean.pdf. "We study the out-of-sample and post-publication return predictability of 97 variables" (97 predictors from 79 studies); "Portfolio returns are 26% lower out-of-sample and 58% lower post-publication"; "We estimate a 32% (58%–26%) lower return from publication-informed trading"; "Post-publication declines are greater for predictors with higher in-sample returns"; after publication, trading volume and short interest in the predictor stocks rise, and the portfolios move more with other published ones; "Our findings suggest that investors learn about mispricing from academic publications."
   - CFA Institute digest by Rich Wiggins, 1 June 2016 (read 3 Dec 2026): https://rpc.cfainstitute.org/research/cfa-digest/2016/06/does-academic-research-destroy-stock-return-predictability-digest-summary ("this additional 32 pp (58% – 26%) reduction in the return after publication is because of other investors taking advantage of what they have learned").
   - "Less than half as much": 58% lower leaves 42% of the old return (odds.py). "Patterns" is our plain word for the paper's return predictors (variables shown to predict stock returns).
   - Honest limits, in the footnote: part of the 58% would have happened anyway, because some of the original results were luck in the old data (the paper puts that part at up to 26%; the 32% left is the crowd trading on the papers). The bars on screen show the average before and after, to scale; the 97 dots are a count, not data.
   - Not used: Fortune, 2 Nov 2012 (an earlier working paper with 82 characteristics and a 35% decay): superseded by the published paper.
4. "Four thousand cars, you'd see. Four thousand traders on a chart, you won't." The ending, with the same number on both sides: the 4,000 drivers are the classic example's; "four thousand traders" is a figure of speech, not a count. No advice to buy, sell or hold, no promise, no prediction, no platform, no coin, no Bybit.

## The opening (hook lab, episode 42)
`python3 hooklab.py pick`: words scene, text captions, picture action, beat2 event, lock turn, CTA N. Built as picked: a cold open in the moment, said to you, 11 words ("Your map app finds a shortcut, and so does everyone else's."), captions from frame 0 with the chip "rush hour · the shortcut"; frame 0 is the corner of the jammed avenue in morning light with you (amber car, ring, tag) already turning off and four people waiting to cross; at 1.5 s the same "shortcut →" tip pops over every car behind you (beat 2); the turn starts at 4.2 s.

## Crypto news channel (SKILL.md §0)
Looked at by this run (21:50 MYT): nothing passed. EVAA Protocol's rise (+1,316% inside 72 h, 28-30 Nov) now has an ending (59% under its top) but no reliable source explains it; Ritual's launch is covered only by exchange blogs; Bitcoin's 13.66% fall today is far under the threshold. Details in trends/2026-12-03.md.

## Not sure
- Nothing in the facts. The chart on the board is a drawing of the idea (a line that climbs, then flattens as dots pile on), not a real price; the board says nothing about any asset.
