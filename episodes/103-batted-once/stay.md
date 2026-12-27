# Stay check

Fill `picture` and `stay` for every row while looking at the keyframe sheet (two frames a row: the times are below).
A row where nothing visibly changes, or where no question is open and nothing lands, is where a viewer swipes: rewrite, cut or move something until it has both.
Every warning needs a fix or a reason in `note`. `python3 staycheck.py --check` must print OK before posting.

| time | part | said | warning | picture: what visibly changes | stay: the question still open, or the payoff that lands | note: what you changed, or why the warning is fine |
|---|---|---|---|---|---|---|
| 0–3 s | hook | Cricket's greatest needs four to average a hundred, |  | from behind the bowler the whole ground: the ball glows down the pitch in slow motion, at 1.5 s the stand gets to its feet in a burst of camera flashes, NEEDS 4 pops over the batsman, the camera pushes in | does he make it? (the giant 100? asks it) |  |
| 3–6 s | hook | and the ball's in the air. He's out for zero. |  | the camera drops to the stumps as the ball bounces; the stumps break and the bails fly; OUT FOR 0; the fielders throw their arms up | payoff: out for zero; new question: so is he still the best? |  |
| 6–9 s | lock | But two men beat his average, and you copy |  | the scoreboard rises beside you; 144.00 and 112.00 slide in above 99.94 and his rank turns red; amber COPY pills pop on the two short careers | who are these two, and why would I copy them? |  |
| 9–12 s | lock | them when you trade. Here's why. He batted |  | you raise your phone (amber glow) under the board, the chip 'you copy them · when you trade'; then the camera pulls back to the whole ground | why would I copy them? (Here's why) |  |
| 12–15 s | body1 | eighty times. They batted once and twice. |  | 80 gold innings tiles run along his row; then one tile, then two, on the rows above | payoff: 80 innings against 1 and 2; how can one innings beat eighty? |  |
| 15–18 s | body1 | The fewer the tries, the wilder the average. |  | the board flips to the funnel (same skill): dots for few tries jump top to bottom, dots for many tries hug the green line; the chip 'fewer tries · wilder average' | and what does that do to a list of traders? |  |
| 18–21 s | rehook | Now sort traders by win rate, and guess who's on top. | dense (11 words) | the board flips to a list of traders that sorts itself, seen from low beside you; the top three rows stay '?' and pulse | who is on top? (the rehook chip asks it) | one short question (11 words) said while the list sorts itself; no number in it |
| 21–24 s | rehook | The shortest records, because five coin flips |  | the top rows open one by one: 100% · 3 trades, 100% · 5 trades, 86% · 7 trades; the coin panel rises and the first coins flip | payoff: the shortest records; why them? |  |
| 24–27 s | body2 | are perfect one time in thirty-two. Over a thousand |  | five coins land heads one after another, 'perfect 1 time in 32'; the camera drops to the long records | payoff: 1 in 32; and with a long record? |  |
| 27–30 s | body2 | trades, a coin almost never beats fifty-five |  | the 1,000-trade row lights green, the chip 'a coin · 1,000 trades', the red 55% line drops across every bar | so what does that mean for the top of my list? |  |
| 30–33 s | body2 | percent. Nobody crowns a batsman after |  | 'about 1 time in 1,400' writes itself under the list; the camera sweeps to the field, where a gold crown comes down over the next batsman, '5 innings' | will the crown land? |  |
| 33–36 s | lesson | five innings. But you'll copy a trader after five |  | NOT YET stamps over the crown; the camera swings to you raising your phone; COPY on the 5-trade row turns COPIED | the same five on both sides: do I do that? |  |
| 36–39 s | lesson | trades. Maybe the best record on your list |  | the last card fades in and the camera pulls back into the sunset; the top of the board glows | the felt line lands: is the top of my list just the shortest? |  |
| 39–42 s | lesson | isn't the best trader. Maybe it's just the shortest. |  | 'top of your list · 5 trades' over the board; the card's second line; the people on the bank applaud | payoff: it's just the shortest |  |
| 42–44 s | lesson | (no words) |  | the check line slides in under the card: out of how many trades? | the check to take away |  |

Keyframes for the sheet: `node render.mjs keys 0,0.5,1,1.6,2.3,3.2,4.5,6,7.5,9,10.5,12,13.5,15,16.5,18,19.5,21,22.5,24,25.5,27,28.5,30,31.5,33,34.5,36,37.5,39,40.5,42,43.5 frames/k`
