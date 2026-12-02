# Stay check

Fill `picture` and `stay` for every row while looking at the keyframe sheet (two frames a row: the times are below).
A row where nothing visibly changes, or where no question is open and nothing lands, is where a viewer swipes: rewrite, cut or move something until it has both.
Every warning needs a fix or a reason in `note`. `python3 staycheck.py --check` must print OK before posting.

| time | part | said | warning | picture: what visibly changes | stay: the question still open, or the payoff that lands | note: what you changed, or why the warning is fine |
|---|---|---|---|---|---|---|
| 0–3 s | hook | Thirty percent chance of rain, you get soaked, |  | The sunny park: kite, dog and jogger moving, the camera pushing in; at 1.45 s the grey cloud rolls over the top and the rain starts; at 2.3 s close on you, soaked, while everyone runs | You got soaked on a 30% day: so the forecast was wrong? |  |
| 3–6 s | hook | and the forecast wasn't wrong. Maybe neither was |  | The camera swings to the board (30% chance of rain), '✓ not wrong' pops on, then the board flips edge-on | Wasn't wrong? How? And the jump: neither was what? |  |
| 6–9 s | lock | your last losing trade. Here's why. |  | The board is your last trade now: the line falls to a red LOSS, 'your last losing trade' tag; on 'Here's why' the camera cranes up over the park in the rain | What do the rain and a losing trade have in common? |  |
| 9–12 s | lock | Thirty percent means that on ten days like this one, | 3+ numbers | High over the park in the rain; the '10 days · 30% chance of rain' strip pops in and ten sunny tiles appear one by one on 'ten days' | How many of the ten get rain? | 3+ numbers: one idea (30% = about 3 days in 10), each number on screen as it is said |
| 12–15 s | body1 | about three get rain. So you just got one of the three. | dense (12 words); 3+ numbers | Three tiles turn to rain clouds on 'three'; the camera drops down to you, your tile gets an amber ring and YOU | Payoff: you were just one of the three. Open: what is the trade's version? | Dense and numbers: two short sentences, the tiles do the counting (3 of 10, then 1 of the 3) |
| 15–18 s | body1 | A trading plan is a forecast too. |  | The board flips from your trade to YOUR PLAN · 70% chance to win; the tiles empty and become ten trade slots; the camera moves from you to the board | What does a 70% plan do over ten trades? | Weakest row of the first cut (one short sentence, empty tiles): the board's flip to a forecast for your plan (70%) lands here, and the camera travels from you to the board |
| 18–21 s | body1 | Say yours wins seven trades in ten. Three still | 3+ numbers | Seven tiles tick green one by one, then the red ones land; the camera pulls back to show the board and you in one shot | Are the three losers the same three as the wet days? | 3+ numbers: 7, 10 and 3 are one ratio, shown tile by tile as said |
| 21–24 s | body1 | lose. But a red trade still feels like |  | The three red tiles sit where the rain clouds were; the camera swings round to you alone on the blanket; a red card '1 losing trade · proof?' pops up | Is one red trade proof the plan is wrong? |  |
| 24–27 s | rehook | proof. It isn't. Judge a plan on one |  | 'not proof' stamps onto the card; the camera moves to the gold coin on the lawn by your blanket | How do you judge a plan, then? |  |
| 27–30 s | body2 | trade, and a coin flip passes half the time. |  | The coin flips high and lands heads (✓ pass); the 'judged on 1 trade' board fills its first row: 5 green, 5 red | And your plan on the same test? |  |
| 30–33 s | body2 | Your seven-in-ten plan fails three times |  | The second row fills: 3 of 10 red for your 7-in-10 plan; the camera circles you and the coin | So one trade can't tell skill from luck? |  |
| 33–36 s | body2 | in ten. One trade can't tell them apart. |  | 'one trade can't tell them apart' appears under the rows; the camera pulls back to the coin and you side by side | Then what does it mean for you? (the ending) |  |
| 36–39 s | body2 | One wet day doesn't break a forecast. One red |  | The rain stops, the sun comes back, people walk back to their blankets; the board flips to '30% · ✓ still right' | Payoff on the everyday side: one wet day doesn't break the forecast |  |
| 39–42 s | lesson | trade doesn't break a plan. Maybe your plan |  | The board flips to '70% · ✓ still fine'; the camera comes down to you as you stand up in the sun | Payoff on the trading side; the felt line starts |  |
| 42–45 s | lesson | was fine. Maybe it just rained. |  | A rainbow over the park; the last card 'Maybe · Your plan was fine. It just rained.' | The line that lands (about you) |  |
| 45–46 s | end card | (no words) |  | The check line 'Before you drop a plan: was it judged on one trade?' fades in; the camera rises toward the rainbow | The check to take away |  |

Keyframes for the sheet: `node render.mjs keys 0,0.5,1,1.6,2.3,3.2,4.5,6,7.5,9,10.5,12,13.5,15,16.5,18,19.5,21,22.5,24,25.5,27,28.5,30,31.5,33,34.5,36,37.5,39,40.5,42,43.5,45 frames/k`

