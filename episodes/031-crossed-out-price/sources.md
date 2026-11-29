# The Crossed-Out Price (episode 31, turn format, 30 Nov 2026)

**Mechanism both halves share: anchoring.** The first number you see becomes the ruler you measure the next one with, whether or not it says anything about value. On a sale tag the ruler is the crossed-out "was" price; on a chart it is the old high. So $80 under a crossed-out $200 feels cheap, and a price 60% below its old high looks like a sale, though neither number says what the thing is worth.

The idea is from ideas.md (second batch: "Was 200, now 99"). Everyday half: the sale tag. Trading half: "it is 60% below its high, so it is cheap".

## Opening (hook lab, `python3 hooklab.py pick` for episode 31)
`OPEN = {"words": "whatif", "text": "banner", "picture": "action", "beat2": "event", "lock": "turn"}`, `CTA_ARM = "N"`. Built as picked:
- words whatif: "What if the crossed-out price is the reason you buy?" (10 words).
- text banner: "Why “was $200” / makes $80 feel *cheap*", tag "the crossed-out price".
- picture action: frame 0 is the whole shop on the first day of a sale, in sun: shoppers walking in, the screen at the back reading SALE, you (amber, ring, "you" tag) lifting a jacket with a big tag.
- beat2 event: at 1.4-1.9 s every rack tag flips from $150 to a red SALE -60% tag and two more shoppers rush in.
- lock turn: "You trade the same way." starts at 3.7 s, then "Here's why."

## Facts
1. "In one study, a wheel stopped on ten or sixty-five before a quiz. The sixty-five group guessed almost twice as high." On screen: "the quiz · what % of UN members are African?", wheel 10 → 25%, wheel 65 → 45%, "almost 2×", "median guesses · Tversky & Kahneman, Science, 1974".
   - Tversky and Kahneman, "Judgment under Uncertainty: Heuristics and Biases", Science 185, 27 Sep 1974, section "Adjustment and anchoring" (copy of the paper: https://sites.stat.washington.edu/peter/498.Sp16/Tversky.pdf; PubMed 17835457). Opened on 30 Nov 2026: "For each quantity, a number between 0 and 100 was determined by spinning a wheel of fortune in the subjects' presence." … "the median estimates of the percentage of African countries in the United Nations were 25 and 45 for groups that received 10 and 65, respectively, as starting points. Payoffs for accuracy did not reduce the anchoring effect."
   - Daniel Kahneman, Thinking, Fast and Slow (2011), chapter 11 "Anchors", as summarised by LitCharts (https://www.litcharts.com/lit/thinking-fast-and-slow/part-2-chapter-11, opened 30 Nov 2026): the wheel, marked 0 to 100, was rigged to stop only at 10 or 65; estimates 25% and 45%. (The summary calls them averages; the paper says medians, which is what the board says.)
   - 45 / 25 = 1.8: "almost twice" (odds.py).
   - The quiz is shown as "what % of UN members are African?", the same question as the paper's "percentage of African countries in the United Nations".
   - The picture puts the two wheels in the shop as its prize wheels; the study used one wheel of fortune in front of its participants, not in a shop. The board names the study and the footnote says the shop is drawn.
2. "The first number becomes the ruler." The paper's own summary of anchoring: estimates start from an initial value and are adjusted too little, so different starting points give different estimates, biased towards the starting point (same section).
3. "On a chart, the old high is the crossed-out price. So sixty percent below it looks like a sale." A picture of a habit, said about the viewer's chart; no claim about what most traders do. Behind it, not quoted: George and Hwang, "The 52-Week High and Momentum Investing", Journal of Finance, 2004: traders appear to use the 52-week high as a reference point, and near it "are reluctant to bid the price of the stock higher even if the information warrants it" (as quoted by Alpha Architect, 11 Nov 2014: https://alphaarchitect.com/the-secret-to-momentum-is-the-52-week-high/).
4. "Every price that fell ninety percent was down sixty percent first. Then it lost three quarters of what was left." Arithmetic (odds.py): from an old high of 100, down 60% is 40, down 90% is 10, and 40 → 10 is -75%. A price cannot get from 100 to 10 without passing 40 on the way (a gap can jump over the exact level, but it is still 60% or more below the high before it is 90% below); odds.py checks it on 20,000 random paths: every one that fell 90% had been 60% below the high first. The video names no coin or share and gives no count of real ones.
5. The tag: WAS $200, NOW $80 is 60% off (odds.py). The tag, the shop, the prize wheels, the ruler and the chart are drawn; the chart is a made-up price, not a real asset.
6. The last two lines ("Sixty percent off a jacket, or a chart. Neither tells you what it's worth." / "Maybe it was never cheap. Maybe you just saw the old price first.") are the ending, not facts. The card's check, "Before you call it cheap: cheap compared to what?", is a question; no advice to buy, sell or hold, no promise, no prediction, no Bybit.

## Not sure
- The study measured guesses about a quiz question, not prices; the video uses it for the mechanism (a random first number moved the answer) and says nothing about how much a "was" price moves what people pay.
- The hook is a what-if: the video does not say that shops' "was" prices are false.
- The numbers in the trading half are arithmetic, not a measured result about traders.
