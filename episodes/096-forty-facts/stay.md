# Stay check

Fill `picture` and `stay` for every row while looking at the keyframe sheet (two frames a row: the times are below).
A row where nothing visibly changes, or where no question is open and nothing lands, is where a viewer swipes: rewrite, cut or move something until it has both.
Every warning needs a fix or a reason in `note`. `python3 staycheck.py --check` must print OK before posting.

| time | part | said | warning | picture: what visibly changes | stay: the question still open, or the payoff that lands | note: what you changed, or why the warning is fine |
|---|---|---|---|---|---|---|
| 0–3 s | hook | Ten minutes before the race, more homework won't pick you more | dense (11 words) | the field canters away left past the stand while the camera pushes in; at 1.5 s the whole stand raises its form guides and the big screen floods with facts on every horse; the clock ticks down from 10:00 | why wouldn't more homework pick more winners? (SURE? on screen) | the hook is the whole clock line (time first, then the oddity); it ends at 3.9 s, when SURE? lifts away |
| 3–6 s | hook | winners. Your trading screen has the same problem. |  | the camera rises to the big screen: the facts turn into a trading screen, nine indicator lines pile on, a red TOO MUCH? stamp; chip: your trading screen | what problem does my trading screen have? |  |
| 6–9 s | lock | Here's why. Racing experts picked the |  | WHY? on the screen; the camera drops to the rail: eight experts in trilbies raise their papers, tag racing experts ×8 | why, then? did the experts pick more winners? |  |
| 9–12 s | body1 | same races four times, with more facts each time. |  | chip: the same 40 races · picked 4 times; the first five sheets drop onto a stack beside you (5 facts) | did they pick more winners each time? |  |
| 12–15 s | body1 | Five facts, ten, twenty, forty: their | 3+ numbers | the stack jumps 5, 10, 20, 40 sheets, one jump on each number word, taller than you; the panel's white winners line draws flat across the four counts | did they pick more winners? so did anything change at all? | the four numbers are the experiment's four rounds, each one seen as the stack grows on its word and as a dot on the panel |
| 15–18 s | body1 | winners stayed flat. Only their confidence climbed, |  | winners: flat lands; the pink confidence line starts to climb away from the white one | what's wrong with feeling surer? |  |
| 18–21 s | body1 | until it ran ahead of their hits. But every new fact | dense (11 words) | overconfident lands as the pink line pulls far above the white; then the camera whips round behind you and the field appears far down the straight | what happens when a trader feels that proof? | dense because the rehook begins at 20.2 s; the picture carries it (the whip pan, the field coming into view) |
| 21–24 s | rehook | felt like proof. None of them was. So |  | the field thunders down the straight past you; the forty sheets blow off the stack into the sky; chip none of them was proof; a crane up over the course | so what happens when a trader feels that proof? |  |
| 24–27 s | body2 | investors who moved from phoning a broker to trading online |  | back in front of you: a big red desk phone pops up and rings (phone a broker), then drops away as the first screens rise behind you on online | what happened to the investors who went online? |  |
| 27–30 s | body2 | got far more information. And they traded more. |  | screens keep rising until forty fill the lawn behind you; tags more information, then red more trades; your phone shows a busy chart | did trading more pay off? |  |
| 30–33 s | body2 | Before, they beat the market by over 2% |  | the panel slides in under you: the green bar grows to +2% for phoning a broker | and online? |  |
| 33–36 s | body2 | a year. Online, they trailed it by over 3%. |  | the online row appears and its red bar grows to −3%; the wall of screens flickers | so is my extra chart doing the same to me? |  |
| 36–39 s | body2 | Forty facts didn't find more winners. Forty |  | the forty sheets fly back into a stack beside you (40 facts), then 40 charts over the wall; the light turns golden | then what is all that homework doing to me? |  |
| 39–42 s | lesson | charts won't either. Maybe the extra chart |  | the last card rises (It isn't making you right.); sunset begins; the screens start to go dark one by one | payoff: more facts never made the experts right, only surer |  |
| 42–45 s | lesson | isn't making you right. Maybe it's just making you brave. |  | the card's second line appears (It's making you brave.); the screens go dark, one stays lit beside you; the you tag returns | payoff: the line about the viewer lands |  |
| 45–47 s | lesson | (no words) | quiet (0 words) | the check line fades in under the card; the last screens go dark in the sunset | the check to use: would I take it with half the charts? | the tail holds the last card for reading (2.9 s), as in every turn episode |

Keyframes for the sheet: `node render.mjs keys 0,0.5,1,1.6,2.3,3.2,4.5,6,7.5,9,10.5,12,13.5,15,16.5,18,19.5,21,22.5,24,25.5,27,28.5,30,31.5,33,34.5,36,37.5,39,40.5,42,43.5,45,46.5 frames/k`
