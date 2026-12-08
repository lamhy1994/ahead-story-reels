# Sources for special 001 (all read on 8 Dec 2026)
The exchange is Bybit. Its name is never said or shown in the video or the caption (ai-reel-formula §0).

| what the video says or shows | source |
|---|---|
| An exchange lets an AI assistant trade from a plain sentence; "its own skill", open source (MIT); "v1.7.14 · updated 3 Dec 2026" | github.com/bybit-exchange/skills: README and SKILL.md (version 1.7.14, frontmatter `updated: 2026-12-03`, release commit 4 Dec 2026). Bybit's AI Hub page (bybit.com/ai, copy of 21 Nov 2026) links to the repository |
| 15 modules, and their names on the chips | SKILL.md, "Module Index": market, spot, derivatives, earn, account, advanced, fiat, copy-trading, trading-bot, alpha-trade, strategy, tradfi, card, activity, oauth |
| One reads live prices and funding rates | README, Market row; SKILL.md index (market) |
| Another opens a long or a short with a stop and a target | README, Derivatives row (long/short, leverage, TP/SL); modules/derivatives.md |
| Another sets up grid bots | README, Trading Bot row (spot/futures grid bots, DCA, martingale, combo) |
| The AI gets its own sub-account, capped at 5,000 USD by default | Help Center, "Introduction to the AI Subaccount" (last updated 20 Nov 2026): Cap Limit, default 5,000 USD |
| The AI can't raise that limit; only you can | Bybit Learn, "AI subaccount: How to execute your first trade" (3 Jul 2026): permissions are set from the main account and the agent can't change them |
| Before any real order it asks you to type CONFIRM | SKILL.md, "Structured Operation Confirmation (Mainnet only)": a card, then CONFIRM as a message of its own, from a person, one per operation. This is a rule the skill gives the assistant, so the video says "asks", never "can't" |
| Paste one line into Claude | README "How It Works" and the AI Hub page: one sentence that points the assistant at SKILL.md. The line on screen is our wording (the guide page's), with the exchange's name covered |
| "No key for the AI" on the main account | SKILL.md, "Mandatory Key hygiene": a dedicated sub-account for AI trading |

Examples on screen (all marked EXAMPLE): the order preview (BTCUSDT perp, long, 0.01 BTC, stop -2.0%, target +4.0%), the price card
(97,458.8), the chart with entry, stop and target, the grid bot, the order summary. None is a real quote or a result.

Not in the video, and on the guide page under "What we couldn't confirm": the key's lifetime (90 days in the Help Center and Bybit
Learn, 30 in SKILL.md); whether the AI Subaccount is offered everywhere; that we have not run the skill ourselves.

The reference Reels were watched with vidIQ (20 credits, 8 Dec 2026). Their subject: github.com/Jakeschincariol/day-trader-skill
(11 skills, US stocks, paper trading through Alpaca).

## Added for version 3
| what the video says or shows | source |
|---|---|
| "Forty buttons": the order form in the hook | Our own drawing with exactly 40 buttons, all generic trading terms. It is no real app and claims nothing about one |
| "Scared of a crash while you sleep? Tell it where to get you out." (a stop that takes you out at -5%, EXAMPLE) | README, Derivatives row: TP/SL, trailing stop, conditional orders. A stop is an order on the exchange, so it does not need the assistant awake |
| "Too lazy to check the price? Just ask." | README, Market row; SKILL.md: public market data needs no key |
| "Want a grid bot? One sentence. No code." | README, Trading Bot row; "No packages, no CLI tools, no config files" (README) |
| "It won't predict the market. It just does the boring part." | SKILL.md is a set of API instructions: nothing in it forecasts prices |

## Added for version 4
| what the video says or shows | source |
|---|---|
| "it scans the whole market for you" (top movers, EXAMPLE figures) | README, Market row: prices and tickers; public market data needs no key (SKILL.md) |
| "a bot trades every dip and every pump, around the clock" | README, Trading Bot row: spot and futures grid bots, DCA. A grid bot's orders sit on the exchange, so it runs with the chat closed. It says what the bot does, not what it earns |
| "you're copying one of the top pros" | README, Copy Trading row: follow top traders, classic and TradFi copy trading |
| "Gold. Oil. Even stocks. Same chat." | SKILL.md index, tradfi: xStocks (tokenized stocks), XAUUSDT, XAGUSDT, CLUSDT |
| "Idle coins? Tell it to put them to work." | README, Earn row: flexible savings, on-chain staking, dual assets. No rate is shown |
| "It never sleeps ... your bots are still trading while you snore." (trade counter, EXAMPLE) | as the grid bot above |
| "No charts. No code." "This used to take a developer." | README: no packages, CLI tools or config files; before, the same calls meant writing code against the API |
| Not in the video any more | the AI Subaccount's cap, CONFIRM and the honest line: they are on the guide page, in "Limits, safety and fine print" |
