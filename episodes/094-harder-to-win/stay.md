# Stay check

Fill `picture` and `stay` for every row while looking at the keyframe sheet (two frames a row: the times are below).
A row where nothing visibly changes, or where no question is open and nothing lands, is where a viewer swipes: rewrite, cut or move something until it has both.
Every warning needs a fix or a reason in `note`. `python3 staycheck.py --check` must print OK before posting.

| time | part | said | warning | picture: what visibly changes | stay: the question still open, or the payoff that lands | note: what you changed, or why the warning is fine |
|---|---|---|---|---|---|---|
| 0–3 s | hook | The biggest lottery jackpot ever came after the lottery |  | the billboard's digits roll up to $2.04 BILLION while three buyers run to the queue; at 1.5 s it lands, confetti bursts and a second wave runs in; the camera pushes in | why would a lottery make winning harder, and how did that make the biggest jackpot ever? |  |
| 3–6 s | hook | made winning harder, on purpose. And in jackpot |  | down to the drum: ten white balls drop down the chute (+10 balls · harder to win, on purpose); at 5.5 s the camera swings to the café's small traders under the MARKET screen | who makes a lottery harder on purpose? then: why would a jackpot touch my trading? |  |
| 6–9 s | lock | weeks, traders like you trade less. Here's why. |  | the café: three traders at laptops, you in the middle; on "less" your laptop shuts and the screen's bars dip; you walk off "to the queue" | why would a jackpot make me trade less? ("Here's why.") |  |
| 9–12 s | lock | Longer odds, one in 292 million, | 3+ numbers | the drum again under the odds tile: 1 in 175M struck through, 1 in 292M (Oct 2015) | how does making it harder make it bigger? | "one in 292 million" is one figure, shown as one tile; the 175M on the tile is not spoken |
| 12–15 s | body1 | keep the jackpot rolling over. And a billion-dollar |  | up to the billboard: NO WINNER · ROLLS OVER, $20 MILLION climbing in steps to $1.1 BILLION | the rollover answers it; but who keeps buying into odds that bad? |  |
| 15–18 s | body1 | jackpot sells eighteen times the tickets. |  | two stacks of red-striped tickets rise: a short one ($20M jackpot · <6M tickets), then one eighteen times taller ($1.1B · 111M+) | same odds, so what are they paying for? |  |
| 18–21 s | body1 | Same odds. In Taiwan, on big-jackpot |  | the "same odds" chip; the stacks sink; the camera swings to the café as the Taiwan board slides in | what has a lottery in Taiwan got to do with stocks? |  |
| 21–24 s | body1 | days, small investors' stocks traded up to nine |  | the board's amber bar for small investors' stocks shrinks and counts down; the other two traders shut their laptops and walk to the queue | why would a lottery move the stock market? |  |
| 24–27 s | body1 | percent less. But the stocks big funds favour |  | "−5 to −9%" lands; the rehook chip "so who stopped trading?"; the camera cranes up the big funds' tower and a blue bar rises beside the amber one | who stopped, and why only them? |  |
| 27–30 s | rehook | didn't change at all. Because some of their trades |  | the blue bar reads "no change" against the tower; back down to the street as a dream cloud pops up over the café's screen | why only the small traders? |  |
| 30–33 s | body2 | and their tickets were buying the same thing: a dream. |  | a second cloud pops up over the billboard: the same mansion, palm and car in both; "the same dream" | what has a dream got to do with a trade? |  |
| 33–36 s | body2 | Then the lottery offered a bigger one. Nobody buys |  | the billboard flips back to $2.04 BILLION and glows; the lottery's cloud grows and the café's floats into it; the camera dives to you in the queue | so what does that say about my trades? |  |
| 36–39 s | lesson | a lottery ticket for the odds. Some trades are bought |  | close on you in the queue: a lotto ticket card, odds 1 in 292,201,338, "nobody reads this line"; then your phone card with a rising chart | are some of my trades bought the same way? |  |
| 39–42 s | lesson | the same way. Maybe you weren't trading. Maybe |  | the phone's chart flips into a ticket (MY "TRADE"); the camera pulls back as the sky turns to sunset; the last card comes in | payoff: the trade was a ticket; maybe I wasn't trading |  |
| 42–45 s | lesson | you were buying tickets. |  | the card's second line, then its check line, over the store, the drum and you in the queue | payoff lands: am I buying the odds, or the dream? |  |
| 45–45 s | end card | (no words) |  | the card holds over the queue in the sunset | the check line to keep | end card |

Keyframes for the sheet: `node render.mjs keys 0,0.5,1,1.6,2.3,3.2,4.5,6,7.5,9,10.5,12,13.5,15,16.5,18,19.5,21,22.5,24,25.5,27,28.5,30,31.5,33,34.5,36,37.5,39,40.5,42,43.5,45 frames/k`
