# Stay check

Fill `picture` and `stay` for every row while looking at the keyframe sheet (two frames a row: the times are below).
A row where nothing visibly changes, or where no question is open and nothing lands, is where a viewer swipes: rewrite, cut or move something until it has both.
Every warning needs a fix or a reason in `note`. `python3 staycheck.py --check` must print OK before posting.

| time | part | said | warning | picture: what visibly changes | stay: the question still open, or the payoff that lands | note: what you changed, or why the warning is fine |
|---|---|---|---|---|---|---|
| 0–3 s | hook | Only four teams bottom of the Premier League at Christmas |  | the snowy stadium, the tree, the lights, you in the front row, the players; the camera pushes in; at 1.6 s the table flashes red and 34 seasons start filling the screen | only four? which four, and who is bottom this year (the chip says Man Utd)? |  |
| 3–6 s | hook | have ever stayed up. And you say what their fans |  | the last tiles land, four green STAYED UP tiles pulse, the 26/27 MAN UTD ? tile pops in amber; at 5 s the screen turns into your trading year | what do their fans say, and why would I say it too? |  |
| 6–9 s | lock | say, about your trading. Here's why that fails. |  | the red year line draws itself, BOTTOM AT CHRISTMAS? stamps on it, the YOUR TRADING YEAR chip; then the camera lifts over the snowy pitch | why does it fail? |  |
| 9–12 s | lock | “There's still half a season to go.” This |  | the HALF A SEASON TO GO! banner rises in the home end, the fans around it cheer, THE FANS tag | but isn't that true? |  |
| 12–15 s | body1 | year it's Manchester United: 22 games left, |  | on the screen MAN UTD · 38 GAMES: 16 boxes fill red, PLAYED 16 and TO GO 22 light up; the United strip (16 played, 11 points, 22 to go) | 22 games left: so why do almost all of them go down? |  |
| 15–18 s | body1 | more than they've played. But the same team plays |  | 22 > 16 stamps; eleven shirts over both halves and SAME TEAM; the camera drops to the pitch | why does the same team matter, and what has it got to do with me? |  |
| 18–21 s | body1 | them. You lose all year and say there's still time. |  | the six home players line up facing you, THE SAME ELEVEN, the screen above them; then your year again, a dashed NEXT YEAR line runs on | but isn't there still time? |  |
| 21–24 s | body1 | Then one green week feels like the turnaround. |  | a green week ticks up at the end of your line, you jump with your arms up, the crowd cheers, ONE GREEN WEEK chip, then TURNAROUND? stamps | is one green week the turnaround? |  |
| 24–27 s | rehook | But time only helps the side with |  | the screen: TIME, two lines from 10 trades to 100: 43% against 33%, then 62% against 31% | which side am I on, and does time help me at all? |  |
| 27–30 s | body2 | the edge. Day traders in Brazil who lasted |  | 89% against 10% at 1,000 trades lands with the example strip; the camera swings to a block of 100 grey seats framed in amber, the 100 DAY TRADERS tag | what happened to the ones who lasted? |  |
| 30–33 s | body2 | 300 days? 97 in 100 | 3+ numbers | the 100 seats turn red one by one as it is said; three stay green and glow | payoff: 97 of 100 lost; so what do that team and I have in common? | three numbers in one row (300, 97, 100), but the picture counts them as they are heard: the seats turn red while the voice says it, and the strip gives the source |
| 33–36 s | body2 | lost money. More games rarely save the same |  | the 97 in 100 strip; the camera returns to the screen: MORE GAMES | MORE DAYS, 34 tiles and 100 dots light up | if more time doesn't save them, what does? |  |
| 36–39 s | lesson | team. More days didn't save the same trades. |  | 30 OF 34 DOWN and SAME TEAM stamp, then 97 OF 100 LOST and SAME TRADES; the light turns golden | so if it isn't time, what is it? |  |
| 39–42 s | lesson | Maybe it isn't the season. Maybe it's your team. |  | the camera comes down to you at sunset under the floodlights; the last card, line one, then line two | payoff: it was never the season (the hook's question closes) |  |
| 42–44 s | lesson | (no words) |  | the check line fades in under the card; FULL TIME on the screen behind | the check to take away: what changes next year, besides the date? |  |

Keyframes for the sheet: `node render.mjs keys 0,0.5,1,1.6,2.3,3.2,4.5,6,7.5,9,10.5,12,13.5,15,16.5,18,19.5,21,22.5,24,25.5,27,28.5,30,31.5,33,34.5,36,37.5,39,40.5,42,43.5 frames/k`
