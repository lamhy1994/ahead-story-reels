# Sources for wave 6, "Your coins moved on their own?" (all read on 13 Dec 2026)
The exchange is Bybit. Its name is never said or shown in the video or the caption (WAVE.md).
Topic line: "Claude just killed the savings spreadsheet" (wave/topics.md). Written as open and close loops; the ladder is LOOPS in
script.py, and tts_wave.py printed it with no line that opens or answers nothing.
Repository: github.com/bybit-exchange/skills, fresh clone, commit cb60cd3 (4 Dec 2026), version 1.7.14. We read the files; we have not
run the skill (the guide page says so).
Help Center pages were read through stored copies of 7 Dec 2026: FAQ - Easy Earn (last updated 28 Jun 2026),
https://www.bybit.com/en/help-center/article/FAQ-Easy-Earn ; How to Get Started With Easy Earn (last updated 8 Apr 2026),
https://www.bybit.com/en/help-center/article/How-to-Get-Started-With-Easy-Earn . Bybit Learn, "Bybit Auto Earn" (16 Jul 2025),
https://www.bybit.com/en/learn/bybit-guide/what-is-bybit-auto-earn .

| what the video says or shows | source |
|---|---|
| "Your idle coins just moved. You never touched them." Lock screen 10:00, a note "Idle USDT · moved in ✓ / flexible savings · auto" | Get Started: "Auto-Earn is a feature that allows you to automatically invest idle assets from your Funding Account into Easy Earn Flexible Term products." The note is an EXAMPLE (tagged); no amount |
| "Nobody moved them. They go into savings every day, at the same hour." Seven days, a coin in each, "10:00" | Get Started: "idle assets of your specified coins will be automatically invested at 10AM UTC daily." Learn: a daily snapshot of the Funding Account's available balance; the amount must meet the product's minimum; each coin has an Auto Earn limit. The drawing is an EXAMPLE; 10:00 is the UTC hour |
| "Because once, you sent one text. To Claude." The text "turn on auto savings"; the card Auto savings ON, all idle coins, into flexible savings, saved | modules/earn.md, "Flexible Saving Auto Savings": user might say "enable BTC auto savings"; POST /v5/earn/flexible-saving/auto-savings with isSelected, one coin or (coin omitted) the global setting; purchaseImmediately defaults to false. On the live exchange the skill shows the change and waits for a word of confirmation: that is on the guide page ("Limits, safety and fine print"), not in the video (WAVE.md, Keith 8 Dec). The card is an EXAMPLE. Inference: the skill's "auto savings" setting is the feature the Help Center calls Auto-Earn (both subscribe the Funding Account's idle balance to Flexible Savings; the Help Center's own URL for it still says "Auto-Savings") |
| "A major exchange wrote Claude a trading skill. Savings is one of its fifteen modules." Card "SKILL.md · v1.7.14 · 15 modules", 15 chips, "earn" lit | README (works with Claude; Earn row: "Flexible saving, on-chain staking, dual assets"); SKILL.md version 1.7.14; modules/: 15 .md files, earn.md among them |
| "And in savings, the yield is counted every hour." A 24-tick dial, "yield counted", no amount and no rate | FAQ: "Yields are calculated hourly ... and are automatically credited to your Funding Account daily at 12:30AM UTC." earn.md: /v5/earn/hourly-yield. Not said: any rate (the FAQ: the APR is a floating rate, "for reference only and is not guaranteed") |
| "Locked? No. There's no lock-up." | FAQ, on Flexible products: "There is no lock-up period, which means you're free to redeem your assets at any time." Fixed-term products do lock: the video is about flexible savings only |
| "Want them back? Text: take it out." The card: redeem, back to your account, done | earn.md: "Redeem", POST /v5/earn/place-order with orderType Redeem (FlexibleSaving). The card is an EXAMPLE. How long a redemption takes is not in the Help Center (Learn says "processed immediately"); the video gives no time |
| "But here's the strangest part." | rehook |
| "Tomorrow's idle coins go in too. You never ask again." Three days of coins, "Texts you send: 0" | Get Started and Learn: invested daily at 10AM UTC from the day's snapshot, once the setting is on. Limits the video leaves to the guide page: Funding Account only, supported coins, the product's minimum, a per-coin limit. EXAMPLE |
| "This used to be a spreadsheet and a reminder. Now it's one sentence." | Our contrast |
| "Setup is one line. Paste it into Claude."; toast "Skill saved · 15 modules" | README, "How It Works"; our guide's install line (aheadlearn.app/claude) with the exchange's name covered |
| CTA: comment TRADER -> the whole setup | aheadlearn.app/claude: install, account, AI Subaccount, first order, and the request "Idle coins" (CL_W5: "Which flexible Earn products can I use for my idle USDT?") |

Examples on screen (all tagged EXAMPLE): the lock-screen note, the week of coins, the setting card, the redeem card, the three days.
No price, no rate, no balance, no P&L, no amount. "Yield" is named once as what the product counts, never as a figure or a promise.
Voice: bm_george at 1.22. Checks: 42.7 s, 114 words, 164 wpm, every caption word heard in the final mix, qa PASS (one hard cut at
23.9 s: the rehook flash, by design). The voice-only listening check wrote "fifteen" as "15" and "lock-up" as "lock up": the same words.
The hook ends at 3.3 s (tts_wave.py warns over 3 s).
