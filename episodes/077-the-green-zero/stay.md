# Stay check

Fill `picture` and `stay` for every row while looking at the keyframe sheet (two frames a row: the times are below).
A row where nothing visibly changes, or where no question is open and nothing lands, is where a viewer swipes: rewrite, cut or move something until it has both.
Every warning needs a fix or a reason in `note`. `python3 staycheck.py --check` must print OK before posting.

| time | part | said | warning | picture: what visibly changes | stay: the question still open, or the payoff that lands | note: what you changed, or why the warning is fine |
|---|---|---|---|---|---|---|
| 0–3 s | hook | Bet on red and black at the same time, and |  | the hall under the glass: you cover red and black, the wheel turns, the ball runs, the camera pushes in; at 1.5 s the ball drops into 32 and '32 red' pops on the wheel; the camera falls to your chips, red is paid ('red +2') | how can betting on both colours never win? |  |
| 3–6 s | hook | you still never win. You make that same |  | black is raked ('black −2'), '0 · you, after both' pops on your stack; at 5.2 s a board rises out of the floor behind the wheel | what has a roulette table got to do with my trades? |  |
| 6–9 s | lock | bet when you trade. Here's why. Only |  | the board draws a trade: candles, then '▲ UP? ▼ DOWN?', then a big '?'; the camera lifts over the whole table | why is a trade the same bet? |  |
| 9–12 s | body1 | one pocket in 37 is a green zero, | 3+ numbers | the wheel from straight above: 37 pockets turning, the ball running round; the chip '37 pockets · 1 green'; at 11.3 s the zero lights up with its tag '0 · 1 pocket in 37' | what does one green pocket do to my two bets? | the numbers are one, 37 and the pocket's name (zero); 37 is the only figure, and the wheel and the chip show it as it is said |
| 12–15 s | body1 | and when it hits, both bets lose. |  | the ball drops into the zero at 13.0 s; the camera falls to the felt and the croupier rakes both your stacks: 'both bets −2 −2' | so what is my zero when I trade? |  |
| 15–18 s | body1 | Now guess up or down, and your wins and losses |  | the board again: ten trades land one by one, green up, red down, a white line that keeps coming back to 0 | if they cancel, where does my money go? |  |
| 18–21 s | body1 | cancel out, like red and black. What's left |  | 'wins and losses: 0' on the board; the camera swings back over the table and the red and black diamonds glow | then what's left over? |  |
| 21–24 s | body1 | is your zero: the fee in, and the fee out. |  | every bar gets two amber fee bites, the amber line slides under 0 to '−2%', 'fee in + fee out, every trade', 'your zero' | is a fee really that big? |  |
| 24–27 s | body1 | But a fee of a tenth of a percent feels like | dense (11 words) | the camera comes round to your face: you hold up a tiny glowing chip, '0.1% a fee'; the music stops | (rehook) a tenth of a percent: how big is my zero, really? | dense: the rehook is one sentence of 11 words, 3.1 s long, and the picture is one clear object (the tiny chip), so nothing competes with the words |
| 27–30 s | rehook | nothing. Play for a 1% move, and that's |  | the board: PLAY FOR A 1% MOVE, then WIN +1% − 0.2% = +0.8% and LOSE −1% − 0.2% = −1.2% | so what kind of wheel is that? |  |
| 30–33 s | body2 | a wheel with nine zeros. You'd |  | the wheel from above grows eight more green pockets one by one, the tag counts 2 … 9 zeros | nine zeros? who would play that? |  |
| 33–36 s | lesson | never bet on a wheel with nine zeros. |  | the camera pulls up: the players turn and walk away from the table, the board shows '= 9 GREEN ZEROS', the strip 'to break even, win 60 trades in 100' | then why do I take the trade? |  |
| 36–39 s | lesson | But you'd take that trade. Maybe it was |  | you, alone at the table, hold up your phone: '9 zeros · your trade'; the light turns golden; at 38.3 s the last card | why did I never see it? |  |
| 39–42 s | lesson | never bad luck. Maybe you just never counted the |  | the camera pulls back to the empty table in sunset light, the board sinks away, the croupier spins again; the card's second line | payoff: it was never bad luck; it was the zeros |  |
| 42–45 s | lesson | zeros. | quiet (1 words) | the check line fades in under the card; the ball keeps running; sunset through the glass | payoff: the check you can use (put both fees next to the move you want) | quiet: the hold on the last card (TAIL 2.9 s), the end of the video |

Keyframes for the sheet: `node render.mjs keys 0,0.5,1,1.6,2.3,3.2,4.5,6,7.5,9,10.5,12,13.5,15,16.5,18,19.5,21,22.5,24,25.5,27,28.5,30,31.5,33,34.5,36,37.5,39,40.5,42,43.5 frames/k`
