# Five Thousand to One (episode 108, turn format, theme luck, 29 Dec 2026)

**Mapping test (the mechanism both halves share):** survivorship among long shots. Of all the long shots, only the one that came in is ever retold, so long shots feel likelier than they are; of all the coins listed, only the ones that soared are ever posted, while more than half have stopped trading.

Evergreen: no crypto move passed today (trends/2026-12-29.md, 21:50 run). The coin half uses a dated statistic, not a news-fed move, and names no coin.

## Opening (hook lab, `python3 hooklab.py pick` for episode 108)
`OPEN = {"words": "climax", "text": "captions", "picture": "action", "beat2": "event", "lock": "turn"}`, `CTA_ARM = "N"`. Built as picked:
- words = climax: "Seconds to go, and a five-thousand-to-one team is about to win the league." (13 words; stops before the result: "about to"; the result lands on "They win" at 8.5 s).
- text = captions: the first words as captions from frame 0; HOOK_SUB chip "the last seconds · a 5,000-to-1 long shot".
- picture = action: frame 0 is the stadium in daylight in the last seconds, the clock at 93:11 and 1-0 on the big screen, the stand on its feet, players running on the pitch, you (amber, ring and tag) in the front row.
- beat2 = event: at 1.5 s a giant 5000-1 banner unrolls down the stand.
- lock = turn: "This moment is picking your next trade." at 5.0 s, then "Here's why."

## Facts
1. **Leicester City won the 2015-16 Premier League from odds of 5,000-1 before the season; the title was confirmed on 2 May 2016.**
   - Premier League, "2015/16 Season Review" (https://premierleague.com/news/693680): "with Leicester City going from 5,000-1 outsiders to top-flight champions for the first time"; the title "sealed as Spurs let a 2-0 lead slip to draw 2-2 at Chelsea" the day after Leicester's draw at Manchester United.
   - Wikipedia, "2015–16 Premier League" (mirror https://wikiwand.com/en/articles/2015%E2%80%9316_Premier_League): "At the beginning of the season, bookmakers had given Leicester City odds of 5000/1 to win the league"; "Following a 2–2 draw between Chelsea and Tottenham Hotspur at Stamford Bridge on 2 May 2016 ... Leicester City were confirmed champions".
   - CBS Sports, 3 May 2016 (https://www.cbssports.com/soccer/news/bookmakers-lose-114-million-thanks-to-5000-to-1-leicester-city): "Bookmakers lose $11.4 million thanks to 5000-to-1 Leicester City". Yahoo / Business Insider (WSJ's Joshua Robinson): "overcoming 5,000-to-1 odds to win the Premier League".
2. **Aston Villa were 5,000-1 that season too.**
   - The Week, "The intelligent punter's guide to the Premier League 2015-16", 6 Aug 2015 (https://theweek.com/premier-league/64700/the-intelligent-punters-guide-to-the-premier-league-2015-16): "ASTON VILLA . Best odds: 5,000-1." (Leicester, Sunderland, Newcastle and West Brom are also 5,000-1 there.)
   - Business Insider, after the WSJ (https://www.businessinsider.in/the-5000-1-odds-on-leicester-city-were-a-sham-and-it-cost-bookmakers-15-million/articleshow/52157102.cms): "Aston Villa and Sunderland were also 5,000-1 before the season".
   - Disagreement noted: Sports Betting Dime (16 Aug 2015) lists Aston Villa at 2000/1 and Leicester at 1500/1, theScore's table gives Leicester 2000-3000/1: prices differed by bookmaker and date. The script says only "five thousand to one", the best price two sources give for both clubs.
3. **"They went down."** Aston Villa were relegated in April 2016, the first team to go down that season.
   - Wikipedia (mirror above): "were the first team to be relegated, after a 1–0 loss at Manchester United on 16 April".
   - Premier League season review: "Aston Villa were cut adrift and relegated from the Premier League for the first time in April."
4. **"You only hear the one that came in": survivorship.** Michael Shermer, "How the Survivor Bias Distorts Reality", Scientific American, Sep 2014 (https://www.scientificamerican.com/article/how-the-survivor-bias-distorts-reality/); Wikipedia, "Survivorship bias" (https://www.wikipedia.org/wiki/Survivor_bias). The video applies it as a picture of habit (said to "you"), not as a measured claim about football fans.
5. **"More than half the coins listed since 2021 have stopped trading. Thirteen million of them."**
   - CoinGecko Research, "How Many Cryptocurrencies Have Failed?" (updated 17 Apr 2026; https://www.coingecko.com/research/publications/how-many-cryptocurrencies-failed): "53.2% of all cryptocurrencies on GeckoTerminal have failed"; "Of the over 25.2 million cryptocurrencies listed on GeckoTerminal, 13.4 million have since stopped trading"; method: coins and tokens once listed on GeckoTerminal that are no longer actively traded, data from 1 Jul 2021 to 31 Dec 2025, only tokens with at least one trade, pump.fun tokens only once graduated.
   - CryptoPotato, 12 Jan 2026 (https://cryptopotato.com/over-half-of-all-crypto-tokens-are-now-dead-coingecko/): "53.2% of all cryptocurrencies listed on GeckoTerminal are classified as dead". Crowdfund Insider, 11 Jan 2026 (https://www.crowdfundinsider.com/2026/01/257221-dead-coins-over-50-of-cryptocurrencies-have-failed-report-reveals/): "as of December 31, 2025, the majority or 53.2% of cryptocurrencies tracked on platforms like GeckoTerminal have failed".
   - `odds.py`: CoinGecko's table by year sums to 13,407,627 (13.4 million), 53.2% of 25.2 million; 86.3% in 2025 alone. The page's body also says "nearly 20.2 million" listed by 2025 and gives a Q4 share (34.9%) that does not match its own totals: neither is used. On screen: "53%", "13.4M of 25.2M", "CoinGecko Research · data to 31 Dec 2025".
   - The stand of cards: 1,865 cards, 992 turn grey (53.2%; `odds.py` checks the count scene.js exports).
6. **Examples, not facts:** "the one that went up a hundred times" is said to "you" as a picture of what people post; the gold 100x card and the likes counter on the big screen are labelled "an example". The clock (93:11) and the 1-0 score are the scene, not a record of the real match (Leicester's title was settled by a 2-2 draw between Chelsea and Tottenham; the hook says only that a 5,000-to-1 team is about to win the league).
7. The last lines ("One long shot won, and you know its name. Thirteen million died, and you can't name one." / "Maybe you're not early. Maybe you only see the one that made it.") are the ending, not advice. The check on the last card is a question ("how many coins like it stopped trading?"). No buy, sell or hold, no promise, no prediction, no Bybit, no coin named.

## Not sure
- "Five thousand to one" is the best price The Week found for both clubs in August 2015; other books had Villa at 2,000-1. Saying 5,000-1 for both follows two sources (The Week, Business Insider/WSJ).
- Whether football fans really "never hear" of the long shots that lost: survivorship is a well-documented bias, but the video tells it as a habit, with no study of football memory.
- CoinGecko counts every token ever traded on GeckoTerminal (mostly meme tokens launched on decentralised exchanges); "coins listed" in the script means that population.

## The world
A football stadium on a sunny afternoon (the stand of episode 71, rebuilt): you stand in the front row (amber, a ring, a tag); the big screen shows the last seconds; a giant blue 5000-1 banner (THE LONG SHOT) unrolls down the left of the stand at 1.5 s; at the turn the screen becomes YOUR NEXT TRADE; the whistle brings confetti and the stand jumps (Leicester City · 2016). To the right a claret-and-blue section unrolls its own 5000-1 banner (Aston Villa · 5000-1 too); it rolls back up, the fans sit down and turn grey (relegated), and the camera sweeps back to the blue banner. Coins: the whole stand holds up green cards, every card a coin; one gold card says 100x; your amber card with a ? goes up (proof?); then a grey wave runs along the stand until 53% of the cards are grey, and the screen counts 13.4 MILLION. Golden light, then sunset on you with your card. New in the engine: banners laid along the stand's slope (`banner()` in scene.js) and the instanced card stunt; no kit.js change.
