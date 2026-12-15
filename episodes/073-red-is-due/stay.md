# Stay check

Fill `picture` and `stay` for every row while looking at the keyframe sheet (two frames a row: the times are below).
A row where nothing visibly changes, or where no question is open and nothing lands, is where a viewer swipes: rewrite, cut or move something until it has both.
Every warning needs a fix or a reason in `note`. `python3 staycheck.py --check` must print OK before posting.

| time | part | said | warning | picture: what visibly changes | stay: the question still open, or the payoff that lands | note: what you changed, or why the warning is fine |
|---|---|---|---|---|---|---|
| 0–3 s | hook | “Red is due,” says the whole table, after five |  | frame 0: the casino terrace in daylight, the whole table, the board behind it with 5 BLACK IN A ROW, you (amber, ring, YOU tag) and the first player already sliding chips to red, a speech bubble (“Red is due!”); at 1.5 s every stack slides onto the red diamond and the camera drops in on the felt | is red really due? |  |
| 3–6 s | hook | blacks in a row. You think it too, when the market | dense (11 words) | the board fills the frame (5 BLACK, everyone on RED); then the wheel close-up: the ball drops into a black pocket (6 in a row, red lost again), the players groan, the croupier rakes the chips; over your shoulder the board says 6 BLACK | what has roulette got to do with me? / so is a bounce due? | the 11 words are two short phrases on three pictures: the sixth black dropping in, you looking at the board, then the board turning into the market; the chip says the turn in five words |
| 6–9 s | lock | falls five days running. Here's the problem. |  | the board turns into THE MARKET · 5 DAYS and five red candles step down one by one; due a bounce?; then the camera lifts over the table and the board fills with a big ? | what problem? |  |
| 9–12 s | lock | In 1913, a Monte Carlo wheel |  | the board goes sepia: MONTE CARLO · 18 AUG 1913, black discs filling in and the counter running 1, 2, 3 … | how many in a row? what did the crowd do? |  |
| 12–15 s | body1 | hit black 26 times in a row. The crowd |  | the counter reaches 26 on the word 26, both rows of discs full; the camera moves down to the table | what did the crowd do? |  |
| 15–18 s | body1 | kept betting red, sure it was due. But a wheel |  | the crowd piles chips on red (70 chips rain onto the diamond), due! bubbles pop over four heads, the board adds the crowd: RED is due; then the wheel from straight above, the ball in its pocket | was red ever due? |  |
| 18–21 s | body1 | has no memory: red was never more likely. |  | on no memory the 26 black discs fade off the board one by one; a red-and-black wheel graphic: RED: 18 of 37, every spin, before and after, never more likely | and the market? |  |
| 21–24 s | body1 | A price with no trend has no memory |  | a new board: A PRICE WITH NO TREND, candles appear one a beat, green and red at random; each day: up or down, 50/50 | then why does it feel due? |  |
| 24–27 s | body1 | either. But five down days feel like a bounce |  | rehook: the camera pushes in, five red candles step down and a spring squeezes flat under them; a green arrow: a bounce is coming?; chip a bounce is coming? | aren't five down days rare? |  |
| 27–30 s | rehook | is coming. A price like that falls five days |  | a whole year draws itself on the board, 365 small candles in three rows; amber boxes start ringing the runs of 5+ down days and the counter starts at 0, 1 … | so how often? |  |
| 30–33 s | body2 | running about six times a year. Day six |  | the counter reaches 6 runs; the strip under the board: 5 down days in a row, about 6 times a year (our sums); then day 6: five red candles and a coin-flip candle spinning red/green | so what comes after the fifth? |  |
| 33–36 s | body2 | still goes either way. After five blacks, |  | the day-6 candle keeps flipping ↑ ↓, 50 · 50 appears; golden light, the camera pulls back to the table and the board splits in two: AFTER 5 BLACKS | does anything owe me a bounce? |  |
| 36–39 s | lesson | the wheel owes you nothing. After five down days, |  | left half: owes you · nothing; the camera crosses to the right half: AFTER 5 DOWN DAYS lights up | and the chart? |  |
| 39–42 s | lesson | neither does the chart. Maybe nothing |  | right half: owes you · nothing; sunset light; on Maybe the last card comes up (Nothing is due) | then why does it feel so due? |  |
| 42–45 s | lesson | is due. Maybe you're the only one keeping count. |  | the board forgets: the split fades to an empty row of circles; you turn round from the table with your tally card (BLACK, five marks and one), the wheel still spinning behind; the card's second line | the hook closes: nothing is due, you're the only one keeping count |  |
| 45–47 s | lesson | (no words) |  | the check line fades in under the card; the camera eases back from you and the table at sunset | a beat to read the check line |  |

Keyframes for the sheet: `node render.mjs keys 0,0.5,1,1.6,2.3,3.2,4.5,6,7.5,9,10.5,12,13.5,15,16.5,18,19.5,21,22.5,24,25.5,27,28.5,30,31.5,33,34.5,36,37.5,39,40.5,42,43.5,45,46.5 frames/k`
