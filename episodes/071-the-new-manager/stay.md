# Stay check

Fill `picture` and `stay` for every row while looking at the keyframe sheet (two frames a row: the times are below).
A row where nothing visibly changes, or where no question is open and nothing lands, is where a viewer swipes: rewrite, cut or move something until it has both.
Every warning needs a fix or a reason in `note`. `python3 staycheck.py --check` must print OK before posting.

| time | part | said | warning | picture: what visibly changes | stay: the question still open, or the payoff that lands | note: what you changed, or why the warning is fine |
|---|---|---|---|---|---|---|
| 0–3 s | hook | Your club sacks the manager, results pick up, |  | frame 0: the whole stadium, the crowd, the screen's L L D L L, you in the front row, the manager pacing, players running; 1.5 s a red SACKED stamp lands on the screen, he turns for the tunnel; the camera pushes in; the results start to turn green | why did the club sack him, and did it work? |  |
| 3–6 s | hook | and it wasn't the new manager. You do the same |  | the row turns W W D W W, the crowd jumps; the new manager close up, a red ✕ NOT HIM tag; then the screen turns into YOUR STRATEGY, ten squares a week | if it wasn't the new manager, what was it? and what has my trading got to do with it? |  |
| 6–9 s | lock | thing when you trade. Here's why. Clubs |  | the turn chip, the strategy tag on the new manager, you under the screen; the camera flies up over the pitch to the whole stadium; the screen switches to POINTS A GAME | why, then? (the bridge: Here's why) |  |
| 9–12 s | body1 | sack at the bottom of a bad run. Sack |  | the camera drops onto the screen; the line dips and a red SACKED pin lands at the bottom of it | what happens after the bottom? |  |
| 12–15 s | body1 | him: about a quarter of a point more a game. |  | the line climbs back; an amber +0.28 pops on the screen and a board slides up: sacked after a bad run, +0.28 | and if they had kept him? |  |
| 15–18 s | body1 | Keep him through a run as bad: the same. |  | a white dashed line (kept) draws over it: the same dip, the same climb; +0.26 on the screen and on the board, the source under it; the camera pulls back over the crowd | the proof lands: the same bounce either way; so where do I do this? |  |
| 18–21 s | body1 | You drop a strategy after its worst week. |  | the screen becomes your strategy week by week; the worst week (3/10) rises in red; a red DROPPED stamp comes down on it | and what happens after I drop it? |  |
| 21–24 s | body1 | Then the next week's better, and the swap |  | NEXT 6/10 lights up; the camera swings to the new manager, who punches the air; you jump with your arms up | didn't the swap fix it? |  |
| 24–27 s | rehook | feels like the fix. It isn't. Even |  | FEELS LIKE THE FIX chip, the camera back on the screen with the stamp; on It isn't the screen clears to a year of empty tiles that start to fill | if it isn't the fix, what is it? |  |
| 27–30 s | body2 | a strategy that wins six in ten has weeks of three. | dense (11 words); 3+ numbers | 52 weekly tiles fill row by row with their win counts; on three, three tiles flip red (3, 2, 3) and the board under the screen says about 3 a year | so what comes after a week of three? | the numbers are the picture: each one appears as a tile while it is said, and the board repeats only the result |
| 30–33 s | body2 | And the week after averages six, with nothing |  | the tile after each red one flips bright green with a white border (6, 7, 5); the board changes to: the week after: 6 on average, nothing changed | so was my old strategy fine? |  |
| 33–36 s | body2 | changed. Sacked or kept, the club |  | the light turns golden, the camera flies down to the touchline: the old manager walks back out of the tunnel, players run past | sacked or kept: so the club was always going to bounce back? |  |
| 36–39 s | lesson | bounces back. So would your old strategy. |  | the old manager stands beside the new one and raises his hand; the camera closes in on him and the tag turns YOUR OLD STRATEGY | then why did I drop it? |  |
| 39–42 s | lesson | Maybe it was never broken. Maybe you |  | sunset, the floodlights glow; the camera finds you in the stand under the screen's two lines; the last card comes up: It was never broken | the hook's question closes: it was never the manager, it was the bottom of the run |  |
| 42–45 s | lesson | dropped it on its worst week. |  | the card's second line, You dropped it on its worst week, then the check line fades in; the camera eases back from you | the felt line lands; the check to use next time |  |
| 45–46 s | end card | (no words) |  | the last card holds over you at sunset | a beat to read the check line |  |

Keyframes for the sheet: `node render.mjs keys 0,0.5,1,1.6,2.3,3.2,4.5,6,7.5,9,10.5,12,13.5,15,16.5,18,19.5,21,22.5,24,25.5,27,28.5,30,31.5,33,34.5,36,37.5,39,40.5,42,43.5,45 frames/k`
