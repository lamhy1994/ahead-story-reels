# Stay check

Fill `picture` and `stay` for every row while looking at the keyframe sheet (two frames a row: the times are below).
A row where nothing visibly changes, or where no question is open and nothing lands, is where a viewer swipes: rewrite, cut or move something until it has both.
Every warning needs a fix or a reason in `note`. `python3 staycheck.py --check` must print OK before posting.

| time | part | said | warning | picture: what visibly changes | stay: the question still open, or the payoff that lands | note: what you changed, or why the warning is fine |
|---|---|---|---|---|---|---|
| 0–3 s | hook | The square you'll land on most in Monopoly isn't a street. | dense (11 words) | dice tumble across the board from your hands, mum hops along the top row; at 1.5 s your brother lands on GO TO JAIL and is flung across the whole board into the cage; the streets flash on 'street' | which square, if not a street? | the hook is one record line (2.9 s) shown as captions from frame 0; the picture changes every 1.5 s (the dice, the fling, the flashing streets) |
| 3–6 s | hook | It's Jail. Your trading app has a |  | close on the cage (dad and your brother inside), 'the square you land on most' and 'almost 2x any other square'; on 'trading' a giant phone rises from the middle of the board | why jail? and what has my trading app got to do with it? |  |
| 6–9 s | lock | jail too. Here's why. Three rules send |  | bars slam down over the phone's screen with a padlock; the camera pulls back over the whole board; the '3 ways into jail' panel slides in | my app has a jail? how? |  |
| 9–12 s | body1 | you there: a square, a card, three doubles. |  | the GO TO JAIL corner glows ('land here -> jail'), a card flips GO TO JAIL, three doubles bounce at your feet; the panel's three boxes light up one by one | and then? why would jail matter? |  |
| 12–15 s | body1 | So everyone leaves one corner, and the orange |  | you are flung into the cage; the door swings open; dad, your brother and you hop out up the left side; the jail column shoots up, the orange squares glow | why the orange streets, and what has that to do with trading? |  |
| 15–18 s | body1 | streets a roll away fill up. Your app's top |  | columns rise from every square (jail towers, orange leads the streets), pawns pile onto the orange squares; the camera swings to the phone | so where is my app's corner? |  |
| 18–21 s | body1 | movers list is that corner: it sends everyone |  | the bars lift off the phone: TOP MOVERS with the top three rows lit; pawns start flying from the phone to the orange squares | where does it send them, and so what? |  |
| 21–24 s | body1 | to the same stocks. But a stock on that |  | the three orange squares turn into stock squares (+38%, +31%, +27%), mum and gran walk over; the camera comes down to you | what's wrong with going where everyone goes? |  |
| 24–27 s | rehook | list feels like a lucky find. In one |  | close on you with your phone: sparkles, the 'a lucky find?' chip; the study panel slides in | is it a lucky find or not? |  |
| 27–30 s | body2 | study, the stocks one app's users piled into |  | high over the orange squares: more pawns pile in; the panel names the study | what happened to the ones they piled into? |  |
| 30–33 s | body2 | lost about five percent in a month. Out of |  | the three squares sink and turn red with a down arrow each, the counter runs to -4.7%; the camera swings back to the jail corner | it lands: not a lucky find; so how crowded is it? |  |
| 33–36 s | lesson | jail, a third of rolls hit orange. On that app, |  | 36 arcs fly out of the jail corner, the 14 that stop on orange glow amber, a pie fills to a third; the camera heads for the phone | and on the app? |  |
| 36–39 s | lesson | a third of buying hit ten stocks. |  | ten rows light up on the phone, the second pie fills to a third | the same third on both sides: so did I pick it, or was I sent? |  |
| 39–42 s | lesson | Maybe that stock didn't find you. Maybe the board sent |  | the light turns to sunset; close on you on the orange square; the last card rises | the hook closes: the board sends everyone to the same few squares |  |
| 42–45 s | lesson | you, with everyone else. |  | pull back: the family and the pawns all stand on the same three squares, the tree lit | the line that is felt lands; the check line follows |  |
| 45–45 s | end card | (no words) |  | the check line fades in under the card; the camera keeps drifting | the check to use before the next trade |  |

Keyframes for the sheet: `node render.mjs keys 0,0.5,1,1.6,2.3,3.2,4.5,6,7.5,9,10.5,12,13.5,15,16.5,18,19.5,21,22.5,24,25.5,27,28.5,30,31.5,33,34.5,36,37.5,39,40.5,42,43.5,45 frames/k`
