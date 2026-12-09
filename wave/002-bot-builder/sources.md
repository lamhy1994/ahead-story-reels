# Sources for wave 2, "Claude just killed the bot builder" (all read on 9 Dec 2026)
The exchange is Bybit. Its name is never said or shown in the video or the caption (WAVE.md).
Repository: github.com/bybit-exchange/skills, fresh clone, commit cb60cd3 (4 Dec 2026), VERSION 1.7.14. We read the files; we have
not run the skill or created a bot through it (the guide page says so).

| what the video says or shows | source |
|---|---|
| "Twenty settings": the bot builder in the hook | Our own drawing with exactly 20 fields. Every label is a real bot parameter from modules/trading-bot.md (upper/lower price, grid count, mode, investment, leverage, entry price, TP, SL, trailing up/down, direction; DCA frequency, amount per buy, max invest, pairs; martingale multiplier, max orders, profit target; combo rebalance %). It is no real app screen |
| "Now you just text it" ("grid bot on btc" -> a bot preview) | modules/trading-bot.md, Beginner Flow: trigger words "grid", "bot", "DCA"; "Fill-in principle: the less the user provides, the more you fill in"; no strategy named -> Spot Grid; the plan is shown as one card. The preview's figures are an EXAMPLE |
| "A major exchange built this itself" | README: "Bybit AI Trading Skill", MIT |
| "Six kinds of bot, one chat" and the six chips | modules/trading-bot.md, first lines: Spot Grid, Futures Grid, Futures Martingale, Futures Combo, DCA, plus the TradFi Combo section. README, Trading Bot row |
| "a grid bot buys every dip and sells every bounce" | README, Trading Bot row (spot/futures grid bots); modules/trading-bot.md, Spot Grid (price range, 2 to 200 grids). It says what a grid does, not what it earns |
| "a bot stacks your coin every hour, on schedule" | modules/trading-bot.md, Spot DCA: `frequency_in_second: 3600`, a fixed amount per pair, up to 5 pairs |
| "ten coins run as one basket that rebalances itself" | modules/trading-bot.md, Futures Combo: 2 to 10 contracts, weights sum to 100%, Auto Rebalance by threshold and/or by time. The weights on screen are an EXAMPLE |
| "Stocks. Gold. Oil. All in one bot." | modules/trading-bot.md, TradFi Combo: portfolio rebalance bot over stocks, commodities (XAUUSD+ gold, USOUSD oil), forex, indices, metals |
| "Had enough? Just text stop." | modules/trading-bot.md, Beginner Flow: "say \"stop\" to terminate the bot"; Stop Bot section (close endpoints for each bot type) |
| "You pick nothing... the exchange's own AI has filled in every setting" | modules/trading-bot.md: "Bybit Trading Bot + Aurora AI"; "No params specified -> use Aurora AI recommendation"; "never ask" (only question allowed: which coin); no amount named -> the minimum, rounded up |
| "This used to be a form with twenty fields. Now it's one sentence." | The same drawing as the hook; README: "Tell any AI assistant one sentence" |
| "Setup is one line. Paste it into Claude."; toast "Skill saved · 15 modules" | README, "How It Works" (one line that points the assistant at SKILL.md); SKILL.md module index: 15 module files. The line on screen is our guide page's wording with the exchange's name covered |

Cut from the topic line because the source does not support it: "change a bot by text" (Modify Parameters: site only, not in the
API) and "no subscription page" (not stated anywhere). Not said in the video: listing all bots and a DCA bot's status are not in
the public API (the skill sends the user to the app for those).

Examples on screen (all on panels marked EXAMPLE): the bot preview (BTCUSDT, range 88,000 to 104,000, 24 grids, 100 USDT), the grid
chart, the hourly buys, the ten weights. None is a real quote or a result. No balance, no P&L.
Voice: bm_george at 1.25 (1.22 gave 50.4 s). "bot" and "Stocks." carry a forced British short o so that they are heard as written.
Checks: 49.4 s, 138 words, every caption word heard in the final mix, qa PASS (one hard cut at 26.33 s: the rehook flash, by design).
