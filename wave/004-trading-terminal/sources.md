# Sources for wave 4, "Claude just killed the trading terminal" (all read on 11 Dec 2026)
The exchange is Bybit. Its name is never said or shown in the video or the caption (WAVE.md).
Repository: github.com/bybit-exchange/skills, fresh clone, commit cb60cd3 (4 Dec 2026), VERSION 1.7.14. We read the files; we have
not run the skill (the guide page says so). Bybit's API reference pages (bybit-exchange.github.io/docs) could not be opened from this
session on 11 Dec, so every claim rests on the skill's own files only.

| what the video says or shows | source |
|---|---|
| "Thirty-six panels": the wall in the hook | Our own drawing: 36 chips with generic terminal words (Chart, Depth, Tape, RSI…). No real app screen |
| "Now you just ask" ("what's btc doing right now?" -> a market snapshot) | modules/market.md: "User might say: \"What's the BTC price?\", \"Show me ETH chart\", \"What's the current funding rate?\""; tickers, funding history, open interest, long/short ratio endpoints. Every figure on the card is an EXAMPLE |
| "A major exchange built this itself" | README: "Bybit AI Trading Skill", MIT |
| "Six live data feeds, one chat" and the six chips | README, Market row: "Real-time prices, klines (13 intervals), orderbook (500 levels), funding rates, open interest, volatility": six items. "Feeds" is our word; "live" stands for the README's "Real-time" |
| "it reads any chart, thirteen timeframes" and the 13 pills | modules/market.md: Kline `/v5/market/kline`; interval `1 3 5 15 30 60 120 240 360 720 D W M` (13). The assistant gets the candles; the sentence it says about them on screen is an EXAMPLE |
| "it reads the order book, five hundred levels deep" | README: "orderbook (500 levels)"; modules/market.md: Orderbook `/v5/market/orderbook` |
| "you get the funding rate on any contract" | modules/market.md: Funding Rate History `/v5/market/funding/history` (categories linear, inverse), `limit=10` in its example (the panel shows ten bars). "Any contract" = any linear or inverse perpetual symbol |
| "you see open interest, hour by hour" | modules/market.md: Open Interest `/v5/market/open-interest`, intervalTime `5min 15min 30min 1h 4h 1d` |
| "Is the crowd long or short? Just ask." | modules/market.md: Long/Short Ratio `/v5/market/account-ratio` (period 5min … 1d) |
| "You don't even need an account ... signed up for nothing, and live data lands in your chat" | modules/market.md: "Public market-data endpoints require no authentication"; "Market data endpoints require no authentication and can be called directly." SKILL.md, Confirmation Mechanism: "Public query (no auth): Tickers, orderbook, kline, funding rate". Our guide's step 1 is this request (aheadlearn.app/claude) |
| "No login. No API key. No dashboards." | Same lines: no authentication for public market data. It is true of market data only; trading needs an account and a key (the guide's steps 2 and 3) |
| "This used to take six monitors. Now it's one question." | Our contrast; README: "Tell any AI assistant one sentence" |
| "Setup is one line. Paste it into Claude."; toast "Skill saved · 15 modules" | README, "How It Works"; modules/: 15 module files. The line on screen is our guide page's wording with the exchange's name covered |

Cut from the topic line: "top movers". The skill's files list the tickers endpoint (symbol optional, so every symbol at once) but do not
name a 24-hour change field, and the API reference could not be opened today, so the video does not rank coins. The hook is "the
trading terminal" instead of "the screener" for the same reason: a screener ranks.
Not said in the video (it is on the guide page, "Limits, safety and fine print"): the skill tells an assistant without tool access to
label output "SIMULATED EXAMPLE — NOT LIVE DATA"; orders need an account, a key and CONFIRM.

Examples on screen (all on panels marked EXAMPLE): the market snapshot, the candle chart and its one-line read-out, the order book,
0.0100% and ten funding bars, twelve open-interest bars, 62 : 38, the three data cards on the couch. None is a real quote. No balance, no P&L.
Voice: bm_george at 1.25. Checks: 49.4 s, 138 words, 171 wpm, every caption word heard in the final mix, qa PASS (one hard cut at
26.97 s: the rehook flash, by design). The voice-only listening check wrote numbers as digits ("36", "6", "13", "500"): the same words.
