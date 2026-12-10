# Sources for wave 3, "Claude just killed the price alert" (all read on 10 Dec 2026)
The exchange is Bybit. Its name is never said or shown in the video or the caption (WAVE.md).
Repository: github.com/bybit-exchange/skills, fresh clone, commit cb60cd3 (4 Dec 2026), VERSION 1.7.14. We read the files; we have
not run the skill or placed an order through it (the guide page says so). Help Center pages read through WebFetch.

| what the video says or shows | source |
|---|---|
| "Thirty alerts": the wall in the hook | Our own drawing: 30 chips, each a coin ticker with an arrow. No real app screen, no price |
| "Now you just text it" ("if btc drops 5%, get me out" -> an order preview) | modules/derivatives.md: "User might say: ... Set take profit at 90000"; stop loss on a position (`/v5/position/trading-stop`, `stopLoss`, `tpslMode: Full` = entire position). README: "Tell any AI assistant one sentence". The preview is an EXAMPLE and shows no price |
| "A major exchange built this itself" | README: "Bybit AI Trading Skill", MIT |
| "Four smart orders, one chat" and the four chips (exit price, target, trailing stop, trigger order) | README, Derivatives row: "TP/SL, trailing stop, conditional orders"; modules/derivatives.md (stopLoss, takeProfit, trailingStop, triggerPrice). "Smart orders" is our word for the four |
| "every trade gets an exit under it" | modules/derivatives.md: Modify take profit / stop loss per position (`stopLoss`), or with the order itself |
| "it sells when your target hits" | modules/derivatives.md: `takeProfit`. Help Center, Take Profit and Stop Loss (updated 8 Dec 2026): "Once the preset trigger price is reached, the TP/SL order will be executed as a market order"; Types of Orders (30 Sep 2026): "A Take Profit Order will automatically close a position when a certain profit level is achieved" |
| "a trailing stop follows the price up, step by step" | modules/derivatives.md, Trailing stop (`trailingStop`, `activePrice`). Help Center, Trailing Stop Order (5 Nov 2026): "automatically adjusts the stop order ... as the price moves in the trader's favor" |
| "a buy order waits for the dip" | modules/derivatives.md, Conditional order: "Buy BTC when it hits 85000", `triggerDirection=2` "buying the dip". Help Center, Types of Orders: "When the trigger price set is reached, a Market or Limit order will be placed into the order book" |
| "Changed your mind? Text the new number." | modules/derivatives.md: Modify take profit / stop loss (`/v5/position/trading-stop`); Amend Order (`triggerPrice`, `takeProfit`, `stopLoss`). The two figures on screen are an EXAMPLE |
| "You stop watching ... the exchange itself pulls the trigger at your price" | Help Center, Take Profit and Stop Loss: "you can automatically close trades or positions when the market reaches your predetermined price levels"; Trailing Stop Order: "without constant monitoring of price movements". "At your price" means at the trigger price: the order that follows is a market or limit order |
| "This used to mean staring at a screen all night. Now it's one sentence." | Our contrast; README: "one sentence" |
| "Setup is one line. Paste it into Claude."; toast "Skill saved · 15 modules" | README, "How It Works"; SKILL.md module index: 15 module files. The line on screen is our guide page's wording with the exchange's name covered |

Cut from the topic line because no source says it: "they work with your phone off" (no Bybit page says offline or app closed in so many
words; the video says "you stop watching" and "phone face down", which the two quotes above support). The hook is "the price alert"
instead of "the 3 a.m. alarm": wave 1's surprise was already a 3 a.m. scene.
Not said in the video (it is on the guide page, "Limits, safety and fine print"): the skill shows a card and waits for CONFIRM before
every mainnet write; a triggered market order can fill at a different price (slippage) and a triggered limit order may not fill
(Help Center, Take Profit and Stop Loss: "Limit order execution is not guaranteed").

Examples on screen (all on panels marked EXAMPLE): the order preview, three open trades, three charts without a price axis, the target
104,000 -> 108,000, the dinner scene's chart. None is a real quote or a result. No balance, no P&L.
Voice: bm_george at 1.25. Checks: 47.6 s, 139 words, qa PASS (one hard cut at 24.37 s: the rehook flash, by design). The listening
check heard "texts the new number" for "Text the new number" and "pasted into" for "Paste it into": the same sounds, accepted.
