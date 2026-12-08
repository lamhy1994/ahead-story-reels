# Stay check

Fill `picture` and `stay` for every row while looking at the keyframe sheet (two frames a row: the times are below).
A row where nothing visibly changes, or where no question is open and nothing lands, is where a viewer swipes: rewrite, cut or move something until it has both.
Every warning needs a fix or a reason in `note`. `python3 staycheck.py --check` must print OK before posting.

| time | part | said | warning | picture: what visibly changes | stay: the question still open, or the payoff that lands | note: what you changed, or why the warning is fine |
|---|---|---|---|---|---|---|
| 0–3 s | hook | You find twenty dollars in a coat, and it's gone |  | A sunny shopping street at lunch, people walking, you holding up a green twenty ($20 FOUND tag at 1.0 s); at 1.5 s you spin to the stalls and the note goes: −$5 coffee, −$7 cake, −$8 balloon pop over three stalls while your tag counts $15, $8, $0 GONE | Where did the twenty go so fast? The banner asks why found money is gone by lunch |  |
| 3–6 s | hook | by lunch. You do the same thing after a winning |  | The clock hands snap to twelve (12:00 · lunch), you hold a coffee, a cake and a red balloon; then the camera cranes up as a dark price board rises over the shops | The jump: you do the same after a winning trade. What has a coffee to do with a trade? It makes no sense yet |  |
| 6–9 s | lock | trade. Here's why. Your head keeps |  | A big green candle shoots up on the board (winning trade +$20), coins rain down to you; on Here's why the camera pulls up and back over the whole street | The promised why is still to come |  |
| 9–12 s | body1 | money in jars, by where it came from. In one |  | Two glass jars rise out of the street, PAY and FOUND; coins stream in, from work into PAY and from you into FOUND (from work / from luck) | Why two jars, and what happens to the found one |  |
| 12–15 s | body1 | study, people spent over four times as |  | The study card slides in (one lab study, the same $25), over 4× lands; the found jar starts to empty into the stalls | Four times what? The bars are still empty |  |
| 15–18 s | body1 | much of a bonus as of a rebate. A winning |  | The bonus bar fills to $11.16, the rebate bar to $2.43; the found jar is almost empty; the camera swings back up to the board | Payoff: only the label changed and spending went up more than four times. Now: what does that do to a trade |  |
| 18–21 s | body1 | trade goes in that jar too: the market's money. |  | A second green candle lights up, coins arc from the board into the FOUND jar, its label turns into the market's money | Is profit really the market's money |  |
| 21–24 s | body1 | So your next trade gets bigger. |  | A coin stack rises beside the jar (next trade $10), coins pour from the found jar into it and it jumps to $30 | What does treating it as found money cost you | The camera move into this row passes close to the jars for half a second; the stack and its $10 to $30 tag carry the row |
| 24–27 s | body1 | But it feels like free money. It isn't. |  | The camera rises high over the whole street; a green FREE sign pops on the found jar, then flips to a red NOT FREE with a shake on It isn't | Rehook: if it isn't free, what did it cost |  |
| 27–30 s | body2 | Say you risk ten dollars a trade, and win six |  | The camera flies up to the board, the trades card slides in, ten trades tick onto the board and the card one by one, green and red | How much do ten trades leave you |  |
| 30–33 s | body2 | in ten. Ten trades leave you about twenty | 3+ numbers | Each red trade cancels a green one (four pairs fade), two greens stay lit, +$20 pops; you walk out between the jars | Payoff: ten trades, twenty dollars | 3+ numbers: they are shown as they are said (six green tiles, four red, the pairs cancel, +$20), so the ear never carries them alone |
| 33–36 s | body2 | dollars. The twenty in your coat was free. |  | The camera swoops down to you, now in front of the jars; the twenty is back in your hand (your coat tag); the card: in your coat, $20, free | The same twenty on both sides: what's the difference |  |
| 36–39 s | lesson | The twenty from trading took ten trades. |  | The second row fills: from trading, $20, ten trade tiles tick in; the sky turns to sunset | Payoff: the coat twenty was free, the trading twenty took ten trades |  |
| 39–42 s | lesson | Maybe it was never the market's money. |  | The last card rises (Maybe · It was never the market's money), wide sunset shot: the street, both jars, you in front with the balloon | The felt line lands |  |
| 42–45 s | lesson | Maybe it was always yours. |  | The card's second line appears, both jars' labels turn to YOURS, then the check line fades in | The check the viewer keeps: would I risk this much of my pay |  |
| 45–46 s | end card | (no words) |  | The card holds over the evening street, walkers still moving | Time to read the check line |  |

Keyframes for the sheet: `node render.mjs keys 0,0.5,1,1.6,2.3,3.2,4.5,6,7.5,9,10.5,12,13.5,15,16.5,18,19.5,21,22.5,24,25.5,27,28.5,30,31.5,33,34.5,36,37.5,39,40.5,42,43.5,45 frames/k`
