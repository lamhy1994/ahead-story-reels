# Stay check

Fill `picture` and `stay` for every row while looking at the keyframe sheet (two frames a row: the times are below).
A row where nothing visibly changes, or where no question is open and nothing lands, is where a viewer swipes: rewrite, cut or move something until it has both.
Every warning needs a fix or a reason in `note`. `python3 staycheck.py --check` must print OK before posting.

| time | part | said | warning | picture: what visibly changes | stay: the question still open, or the payoff that lands | note: what you changed, or why the warning is fine |
|---|---|---|---|---|---|---|
| 0–3 s | hook | Last race of the day, and you bet on the outsider. | dense (11 words) | the whole racecourse in daylight: the field canters past you at the rail; at 1.5 s LAST RACE flashes, the outsider's odds tumble 40-1 to 25-1, the stand's tickets go up and fly into the screen; the camera rises over the horses to you raising your ticket | why bet the outsider, of all horses? | dense: 11 words over 3.5 s and every word is the scene; the giant LAST? and the captions carry it |
| 3–6 s | hook | Tonight, you'll do it with a trade. Here's |  | the odds board flips to a price chart, TONIGHT · 31 DEC, the last candle magenta (YOUR TRADE); the chip 'tonight · 31 dec · your trades'; WHY? fills the screen | what does a horse race have to do with my trades tonight? |  |
| 6–9 s | lock | why. In one experiment, people bet real money, |  | AN EXPERIMENT: eight race boxes on the screen, seen from the left; $ REAL MONEY $ pops | what did the experiment find? |  |
| 9–12 s | body1 | race after race. Told race eight was the |  | races 1 to 8 light up one after another, the 8th magenta; the screen cuts to TOLD: LAST RACE and a grid of 100 dots; the source chip | what happened in the last race? |  |
| 12–15 s | body1 | last, 65 in 100 took the long shot. |  | the camera closes in; 65 of the 100 dots turn magenta and the panel under the screen counts up to 65 | 65 compared with what? |  |
| 15–18 s | body1 | With two more to come, half did. |  | the screen splits: a second grid, 2 MORE TO COME, fills to 50; the panel's right side counts to 50, then 'half' | so is it the losers chasing their money back? |  |
| 18–21 s | body1 | And not just losers: winners did it too. |  | rehook: the camera pulls back over the stand, the crowd raises its magenta tickets; the screen pops DOWN ON THE DAY and then UP ON THE DAY, both with the outsider ticket; NOT JUST LOSERS | then why would winners take the long shot? |  |
| 21–24 s | rehook | The last one feels like a finale. Tonight |  | a wide shot of the whole course; FINALE! on the screen; daylight fireworks burst over the roof, the stand cheers | what's a finale got to do with tonight? |  |
| 24–27 s | body2 | is the last race of your trading year. |  | the camera comes back to the screen: a calendar pops, DECEMBER 31, THE LAST RACE; the sky turns golden; the chip 'the last race of your trading year' | so what will tonight do to my trades? |  |
| 27–30 s | body2 | So the wild trade you'd skip in March looks right. |  | THE SAME WILD TRADE: two 100x tickets, MARCH gets a red cross and SKIP, 31 DEC lights up LOOKS RIGHT | but is tonight really the end? |  |
| 30–33 s | body2 | But crypto has no last race. It trades |  | the camera sweeps down the home straight past the post: the track runs on to the horizon in a sunset; at midnight fireworks go up over the far straight | is there a last race at all? |  |
| 33–36 s | body2 | all 365 days. | quiet (3 words) | the 365 panel pops (no last race, midnight too); the camera swings back to the screen: 1 JAN 00:00:0x, the chart runs on past a dashed MIDNIGHT line, 365 DAYS · NO CLOSING BELL | so how does that trade look without the clock? | quiet: only 'all 365 days' is said, but the panel, the midnight fireworks and the camera's swing to the clock fill it |
| 36–39 s | body2 | Two more races, and half pass. In two days, | 3+ numbers | night is falling; you at the rail; a two-row panel: '2 more races to come · half pass', then '2 days later · 2 January' | and my trade? | 3+ numbers: 'two' twice and 'half' are the hit's same number on both sides, shown in the panel as they are said |
| 39–42 s | lesson | you'd pass on that trade. Maybe you didn't find |  | 'you'd pass' lights up green; the camera pulls back into the night, fireworks over the course; the last card arrives | so why does it look right tonight? |  |
| 42–45 s | lesson | a better trade. Maybe it just feels like the last |  | the card's second line 'It feels like the last one.'; more fireworks above it, the stand lamps glow | the answer to the hook: it only feels like the last one |  |
| 45–48 s | lesson | one. | quiet (1 words) | the check line 'Before a year-end trade: would you take it on January 2?', then the amber pointer foot opens; a firework | the payoff lands: a check to use tonight; the pointer to run your own numbers | quiet: the last word, then the card's check line and the pointer to read |
| 48–48 s | end card | (no words) |  | the hold on the last card with its pointer; a last firework over the course | the pointer: run your own numbers |  |

Keyframes for the sheet: `node render.mjs keys 0,0.5,1,1.6,2.3,3.2,4.5,6,7.5,9,10.5,12,13.5,15,16.5,18,19.5,21,22.5,24,25.5,27,28.5,30,31.5,33,34.5,36,37.5,39,40.5,42,43.5,45,46.5,48 frames/k`
