# Stay check

Fill `picture` and `stay` for every row while looking at the keyframe sheet (two frames a row: the times are below).
A row where nothing visibly changes, or where no question is open and nothing lands, is where a viewer swipes: rewrite, cut or move something until it has both.
Every warning needs a fix or a reason in `note`. `python3 staycheck.py --check` must print OK before posting.

| time | part | said | warning | picture: what visibly changes | stay: the question still open, or the payoff that lands | note: what you changed, or why the warning is fine |
|---|---|---|---|---|---|---|
| 0–3 s | hook | Don't call it fifty-fifty. You do it every |  | The coin spins up off your thumb over the café table: your one amber chip against his blue tower of nine, friends round the table; at 1.5 s the camera rises and coins fly up over the ten café tables. | Why shouldn't I call a coin flip fifty-fifty? |  |
| 3–6 s | lock | time you trade. Here's why. Your one chip against |  | A big screen rises at the end of the square: a price chart and 50/50?; then the camera drops to the chips. | What has a coin game got to do with my trades? |  |
| 6–9 s | body1 | his nine, one chip a flip. Every flip |  | Close on the chips: 'your 1 chip' and 'his 9' pop up, 'one chip a flip'; the coin hangs overhead. | Who wins a game like that? |  |
| 9–12 s | body1 | is fifty-fifty. But you take all ten just one |  | Up to the coin hanging in slow motion: the EVERY FLIP 50/50 board; then the camera lifts over the square. | Then why not call it fifty-fifty? |  |
| 12–15 s | body1 | time in ten. Your chance is your share |  | High over the square: nine café tables ring red, one rings green with ALL 10; then the panel 'your share of the chips' with one amber pip in ten. | Why only one in ten? (answered: your share) |  |
| 15–18 s | body1 | of the chips. So win the first flip, and it |  | Back down to your table: the coin falls and lands heads, the crowd cheers, a blue chip arcs over to your pile; 'you win the first flip · your night?' | Is it my night now? |  |
| 18–21 s | rehook | feels like your night. It isn't. Two against |  | Tags 'him 8' and 'you 2'; close on two against eight; the 1 in 5 panel. | Is it my night? (it isn't: one in five); what is the chip when I trade? |  |
| 21–24 s | body2 | eight is one in five. Your account is that chip: | 3+ numbers | The camera flies to the screen: YOUR ACCOUNT; your amber chip slides in to $100. | What is the chip when I trade? | 3+ numbers: 'two against eight is one in five' is on the panel as it is said, and '$100' appears on the screen only on 'a hundred'; one number per picture. |
| 24–27 s | body2 | a hundred, chasing a thousand. With |  | '$100 · you' pops; the green $1,000 line draws itself across the screen on 'a thousand'. | What are my odds of getting to a thousand? |  |
| 27–30 s | body2 | no edge, you get there one time in ten at best. | dense (11 words) | Ten account walks: nine drop to $0 with red dots, the green one climbs to $1,000; the counter goes 0 of 9 to 1 of 10; the chip '1 in 10 · at best'. | Can't leverage beat that? | dense (11 words): each word lands on a walk finishing and the counter carries the number, so the eye does not have to read the sentence. |
| 30–33 s | body2 | Leverage only gets you there, or to zero, |  | LEVERAGE lights; the same ten walks replay in a second and end the same way, 1 of 10; 'leverage · faster, not more often'. | Then why do I keep calling it fifty-fifty? |  |
| 33–36 s | body2 | faster. Nobody calls one chip against |  | The camera sweeps back across the square to your table; a blue chip slides back to his pile: one against nine again. | Why do I call it fifty-fifty? |  |
| 36–39 s | lesson | nine fifty-fifty. Yet that's your hundred chasing a |  | The panel 'one chip against nine = $100 chasing $1,000', 50/50 struck out, 1 in 10; the camera eases in. | So was I just unlucky? |  |
| 39–42 s | lesson | thousand. Maybe you weren't unlucky. Maybe |  | The panel goes, the light turns golden, the camera rises over the square and the last card comes in: 'You weren't unlucky.' | The payoff lands: the hook's question closes. |  |
| 42–45 s | lesson | you were one chip against nine. |  | The second line fades in, 'You were one chip against nine.'; the coin goes up again; the screen goes dark; the check line appears. | The check to take away: stake ÷ goal. |  |
| 45–46 s | end card | (no words) |  | The check line holds while the camera keeps rising over the café tables. | The card stays up long enough to read and screenshot. |  |

Keyframes for the sheet: `node render.mjs keys 0,0.5,1,1.6,2.3,3.2,4.5,6,7.5,9,10.5,12,13.5,15,16.5,18,19.5,21,22.5,24,25.5,27,28.5,30,31.5,33,34.5,36,37.5,39,40.5,42,43.5,45 frames/k`
