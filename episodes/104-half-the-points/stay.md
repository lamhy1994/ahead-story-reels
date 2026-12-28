# Stay check

Fill `picture` and `stay` for every row while looking at the keyframe sheet (two frames a row: the times are below).
A row where nothing visibly changes, or where no question is open and nothing lands, is where a viewer swipes: rewrite, cut or move something until it has both.
Every warning needs a fix or a reason in `note`. `python3 staycheck.py --check` must print OK before posting.

| time | part | said | warning | picture: what visibly changes | stay: the question still open, or the payoff that lands | note: what you changed, or why the warning is fine |
|---|---|---|---|---|---|---|
| 0–3 s | hook | Match point, the ball clips the net, and it's still in | dense (11 words) | the wide stadium in daylight; the ball sits on the net tape and rises in slow motion; MATCH POINT pops at 0.2 s; at 1.5 s the stands rise with a burst of flashes; the camera pushes in to the net | match point: will the ball fall on his side or over? | the hook sentence is 13 words by design (climax: at most 14); the picture carries it in slow motion |
| 3–6 s | hook | the air. It drops back on his side. |  | low beside the net, the ball big against the crowd; it drops back on his side and bounces; his face; 'point lost · deuce' over him | it fell his side (answered): so has he lost? |  |
| 6–9 s | lock | He still wins the match. That's the part you forget |  | pull back: GAME · SET · MATCH, his arms up, the stands up and clapping; at 8 s the big board rises beside you and you raise your phone | he won anyway: what do I forget when I trade? |  |
| 9–12 s | lock | when you trade. Here's why. Even Roger |  | the board fills with your last ten trades (4 won, 6 lost) and a red QUIT?; then the whole stadium from high; the board turns to his career | why would I quit? why, then? |  |
| 12–15 s | body1 | Federer won only fifty-four percent of |  | 100 point tiles fill in shuffled, then sort into 54 green and 46 red; 54% counts up and pops | only 54%? then how is he the best? |  |
| 15–18 s | body1 | the points he played. But he won about eighty percent |  | 54% won; the board splits into a points bar and ten match tiles that drop in with cups (8 won, 2 lost) | how do 54% of points make 80% of matches? |  |
| 18–21 s | body1 | of his matches. So over a long match, a |  | 'about 80% · 1,251 of 1,526'; then the camera drops to the court, the champion waving to the stands | so how does a small edge win, and what about my trades? |  |
| 21–24 s | body1 | small edge adds up. Now say you win |  | twelve match lines climb point by point, 10 of 12 end ahead; then close on you, your phone up (rehook) | what if I win 54% of my trades? |  |
| 24–27 s | rehook | fifty-four percent of your trades. After a |  | the board turns amber: YOU, 54 green and 46 red trade tiles; 'where are you after...?' pulses; the fan axes appear | where do I stand after 100 trades? |  |
| 27–30 s | body2 | hundred trades, you're ahead about three times in four. | 3+ numbers | 100 runs draw left to right in grey, recolour by where they end; the tally counts up to 76 ahead, 6 level, 18 behind; close on the 76 | and after only ten trades? | 'a hundred', 'three' and 'four' are one figure said as 'three times in four'; the board shows it as 76 of 100 |
| 30–33 s | body2 | After ten, less than half the time. |  | the chart zooms into the first ten trades, the lattice recolours; the tally counts up to 48, 24, 28; close on the 48 | so what does that say about me? |  |
| 33–36 s | body2 | He lost almost half his points and lifted the |  | back on court at golden hour: the champion lifts the trophy overhead, its glow; 'lost 46 in 100 points' over him | the same 46 on his side: and on mine? |  |
| 36–39 s | lesson | trophy. You lose almost half your trades and quit. |  | you with your phone up, 'lost 46 in 100 trades'; the red QUIT stamp slams; behind you the board shows HIM 46 · YOU 46 and QUIT | is losing almost half failing? |  |
| 39–42 s | lesson | Maybe you're not failing. Maybe losing |  | sunset sweeps in as the camera rises over the court; the last card opens with its first line | the hook closes: losing a point isn't losing |  |
| 42–45 s | lesson | almost half is what winning looks like up close. |  | the champion carries the trophy across to the rail beside you; the card's second line lands, 'winning' in gold | payoff: this is what winning looks like up close |  |
| 45–47 s | lesson | (no words) |  | the check line fades in under the card; the champion stands by you with the trophy | the check to use: judge 100 trades, not the last 10 |  |

Keyframes for the sheet: `node render.mjs keys 0,0.5,1,1.6,2.3,3.2,4.5,6,7.5,9,10.5,12,13.5,15,16.5,18,19.5,21,22.5,24,25.5,27,28.5,30,31.5,33,34.5,36,37.5,39,40.5,42,43.5,45,46.5 frames/k`
