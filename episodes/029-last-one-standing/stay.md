# Stay check

Fill `picture` and `stay` for every row while looking at the keyframe sheet (two frames a row: the times are below).
A row where nothing visibly changes, or where no question is open and nothing lands, is where a viewer swipes: rewrite, cut or move something until it has both.
Every warning needs a fix or a reason in `note`. `python3 staycheck.py --check` must print OK before posting.

| time | part | said | warning | picture: what visibly changes | stay: the question still open, or the payoff that lands | note: what you changed, or why the warning is fine |
|---|---|---|---|---|---|---|
| 0–3 s | hook | Ten coin tosses in a row: how does one person |  | from behind the crowd: a wave of people sitting down runs back from the stage, the coin flies up over the screen (TOSS 1 · HEADS · 500 STANDING); at 1.5 s it lands again, the screen drops to 250, you sit down ('you · out on toss 2') and the camera pushes in to you | ten coin tosses in a row: how? who will be the last one standing? |  |
| 3–6 s | hook | do it? You follow people like that when you |  | tosses 3 and 4 land (125, then 63 standing); a line of amber dots rises from you, in your seat, to someone still standing ('still standing') | 'you follow people like that when you trade' makes no sense yet: why? |  |
| 6–9 s | lock | trade. Here's why. A thousand people started. |  | the stage screen turns into a chart of green candles ('same game · when you trade', '63 left'); the camera swoops up over the whole crowd; the board '1,000 people · guessing: 31 standing' | 'here's why': the answer is promised; who will be left? |  |
| 9–12 s | body1 | Every toss, the wrong half sits down. |  | from above, two more tosses land: a light over each one still standing, the board drops 31 → 16 → 8 and its pips fill | how many tosses until one is left? |  |
| 12–15 s | body1 | After ten tosses, about one is still standing. |  | tosses 8, 9 and 10 (4, 2, 1); the camera swoops down; spotlight and confetti on the last one standing; the board '1 standing · nobody had a gift' | payoff: about one is left after ten tosses; but what has it got to do with trading? |  |
| 15–18 s | body1 | That's not a gift. That's a big crowd. |  | close on the last one standing ('10 in a row', 'luck · not a gift'), then up and out: one standing among 999 sitting | payoff: it is the size of the crowd, not a gift; so what about trading? |  |
| 18–21 s | body1 | So trading is the same game, only |  | up and up: the crowd grows out of the fair to the horizon, the fair's trees and stalls sink ('the same game · only bigger') | how big does it get, and who is standing in it? |  |
| 21–24 s | body1 | bigger. And you only see who's still standing. |  | lights come on all over the field, one over each person still standing ('the ones you see'); the sky turns golden | the ones you notice are only the ones still standing: so are they good, or lucky? |  |
| 24–27 s | body1 | But ten wins in a row feels like skill. |  | down to the last one standing on a gold podium, ten green candles on the screen behind ('ten wins in a row', 'skill?') | rehook: surely ten wins in a row is skill? |  |
| 27–30 s | rehook | It isn't proof. Out of a million people just |  | back up over the field; the board 'a million people · just guessing: 1,000,000' | 'it isn't proof': then what does a million people guessing give? |  |
| 30–33 s | body2 | guessing, about a thousand would do it. |  | '≈ 1,000 win ten in a row' appears and every light in the field flares; the source line (977 expected, 1 in 1,024) | payoff: the number that teaches |  |
| 33–36 s | lesson | Ten tosses, you'd call it luck. Ten trades, you'd call |  | the field folds back into the fair at sunset; two rows of ten fill: ten amber tosses ('you call it luck'), ten green trades ('you call it skill') | the same ten, two names: where does that leave me? |  |
| 36–39 s | lesson | it skill. Maybe you didn't find a genius. |  | 'the same 10 calls'; down behind you in your seat at dusk, the last one standing in the spotlight ahead; the last card's first line | the felt line lands: you didn't find a genius |  |
| 39–42 s | lesson | Maybe you found the last one standing. |  | night falls; the amber dots run from you to the one in the light again; the card's second line | payoff: you found the last one standing |  |
| 42–44 s | lesson | (no words) |  | the last card holds and its check line fades in; the spotlight, you and the dots under it | time to read the check and screenshot it |  |

Keyframes for the sheet: `node render.mjs keys 0,0.5,1,1.6,2.3,3.2,4.5,6,7.5,9,10.5,12,13.5,15,16.5,18,19.5,21,22.5,24,25.5,27,28.5,30,31.5,33,34.5,36,37.5,39,40.5,42,43.5 frames/k`
