# Stay check

Fill `picture` and `stay` for every row while looking at the keyframe sheet (two frames a row: the times are below).
A row where nothing visibly changes, or where no question is open and nothing lands, is where a viewer swipes: rewrite, cut or move something until it has both.
Every warning needs a fix or a reason in `note`. `python3 staycheck.py --check` must print OK before posting.

| time | part | said | warning | picture: what visibly changes | stay: the question still open, or the payoff that lands | note: what you changed, or why the warning is fine |
|---|---|---|---|---|---|---|
| 0–3 s | hook | Game night, and you miss the easiest shot of the game. | dense (11 words) | the arrow is already in the air on the TV (HIT CHANCE 90%); at 1.5 s it sails over the monster, MISS stamps, the friends throw their arms up, popcorn flies, NO WAY! and 90%?! pop up | how did I miss a shot that easy? | dense: 11 words is the hook itself, one sentence; the picture carries two events (the shot, the miss) so nothing needs reading |
| 3–6 s | hook | It's the same reason trading feels rigged. |  | the camera pushes into the TV as it wipes from the game to your trading screen (WIN RATE 90%); a red candle drops and RIGGED? stamps | how is trading rigged like a game? |  |
| 6–9 s | lock | Here's why. The screen said ninety percent, |  | the TV wipes back to the game, dimmed; THE SCREEN SAID: 90% TO HIT, a giant 90% pops | why did it feel like cheating, then? |  |
| 9–12 s | body1 | and one shot in ten still misses. |  | ten shot tiles flip in, one red MISS ringed; 1 SHOT IN 10 STILL MISSES | then why did it feel like cheating? |  |
| 12–15 s | body1 | But players call that cheating, so game makers quietly |  | the camera whips across the room over the popcorn to the sofa from the front: the friends shout CHEATING! and RIGGED!, arms up; the TV fills with players' complaint bubbles; it whips back | how do game makers bend it? | the whip passes over the coffee table, not a bare wall (waypoint moved after the first sheet) |
| 15–18 s | body1 | bend the odds. One studio admitted |  | the hidden dial swings from REAL ODDS to YOUR WAY and QUIETLY stamps; the studio's 0-100% bar slides in | how much do they bend it? |  |
| 18–21 s | body1 | it: above seventy-six percent, you could never |  | the 76% marker drops onto the bar, AUTO-WIN fills above it, the shots over 76% start flipping in | what does that do to a miss? |  |
| 21–24 s | body1 | miss twice in a row. But nobody bends |  | after the one MISS the next shots get AUTO locks, TWO MISSES IN A ROW: NEVER stamps; then the camera pulls up to the whole room from the high corner and NOBODY BENDS A TRADE lands | so what does an unbent chance look like? |  |
| 24–27 s | rehook | the odds of a trade. Take a setup that wins nine | dense (11 words) | the dial snaps back to REAL ODDS; the TV wipes to ten trade tiles with one red LOSS; 9 IN 10 pops | how often does it lose, then? | dense: two short clauses over one picture; the tiles carry the count |
| 27–30 s | body2 | trades in ten. Within a hundred trades, |  | 9 IN 10 fills the TV; then a hundred trade tiles pour in, ten of them red | how often does it lose two in a row? |  |
| 30–33 s | body2 | it loses two in a row more often than not. |  | two red tiles side by side get a white ring and 2 IN A ROW; the 59.8% panel lands under the TV | payoff: more often than not, 59.8% (and: is the market cheating me?) |  |
| 33–36 s | body2 | In the game, two misses in a row never came. |  | the TV splits: THE GAME and THE MARKET; NEVER stamps on the game side; the two-row panel fills in | is the market cheating me, then? |  |
| 36–39 s | lesson | In the market, they're normal. Maybe the |  | NORMAL stamps on the market side and the 59.8% row lights; the last card comes up | then why does it feel rigged? |  |
| 39–42 s | lesson | market isn't rigged against you. Maybe your games |  | the camera drifts back behind the sofa, the TV above the card; your archer draws again; the friends below the card | the hook closes: your games were rigged for you |  |
| 42–45 s | lesson | were rigged for you. |  | the shot lands: HIT, a gold horseshoe and + LUCK on the TV; the check line, then the pointer foot opens | payoff: the last line, and a check to use |  |
| 45–46 s | end card | (no words) |  | the pointer foot stays open (Run your own numbers) | the pointer: run your own numbers |  |

Keyframes for the sheet: `node render.mjs keys 0,0.5,1,1.6,2.3,3.2,4.5,6,7.5,9,10.5,12,13.5,15,16.5,18,19.5,21,22.5,24,25.5,27,28.5,30,31.5,33,34.5,36,37.5,39,40.5,42,43.5,45 frames/k`
