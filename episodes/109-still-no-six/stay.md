# Stay check

Fill `picture` and `stay` for every row while looking at the keyframe sheet (two frames a row: the times are below).
A row where nothing visibly changes, or where no question is open and nothing lands, is where a viewer swipes: rewrite, cut or move something until it has both.
Every warning needs a fix or a reason in `note`. `python3 staycheck.py --check` must print OK before posting.

| time | part | said | warning | picture: what visibly changes | stay: the question still open, or the payoff that lands | note: what you changed, or why the warning is fine |
|---|---|---|---|---|---|---|
| 0–3 s | hook | Game night, and you still can't throw a six. |  | frame 0: the square at golden hour, your die in the air over the board; it lands on a three at 0.85 s and you slump; at 1.5 s green throws a six, a green piece hops out and green cheers; the camera pushes in | why can't I throw a six? CURSED? sits over it |  |
| 3–6 s | hook | Your trading strategy is stuck in the same corner. |  | CURSED? lifts away; a big screen rises behind the table (YOUR STRATEGY, still waiting for a win, a row of red bars); then the camera dives to your four yellow pieces in their corner | how is my trading strategy stuck in a Ludo corner? |  |
| 6–9 s | lock | Here's why. A six comes once every |  | close on your corner (STUCK IN THE CORNER), then onto your die; the panel pops up: six faces, the six in amber, 1 in 6; the faces light up one by one | why, then? a six comes once in six: so why am I still waiting? |  |
| 9–12 s | body1 | six throws, on average. But at a table |  | the waits strip types in under 1 in 6: 2, 9, 1, 4, 13, 7 (two long ones in red), then the camera lifts straight up off the board | if the average is 6, why do waits of 9 and 13 happen? and what about my table? | the first sheet showed the same panel for 3 s here: added the waits strip (our example, average 6) and the lift |
| 12–15 s | body1 | of four, someone throws ten times without a |  | the camera rises over the square: two rows of café tables, four players each; every table's die hops five times | who is the someone throwing ten times? |  |
| 15–18 s | body1 | six in half the games. Now picture a trading |  | five tables ring amber (someone still waiting), five ring green and cheer; the panel 1 game in 2 lands; the camera flies to the screen | payoff: it is normal, half the games; new question: so what about trading? |  |
| 18–21 s | body1 | strategy that wins one trade in six, and lives |  | the screen: bars appear one by one, short red losses and a tall green win about every sixth; chip: an example, wins 1 trade in 6 | so what happens to a strategy like that? |  |
| 21–24 s | body1 | off the big wins. So a run of ten losses |  | the tall green bars glow on 'big wins'; then a run of red bars starts, each outlined, the counter starts | how long can the losses run? |  |
| 24–27 s | rehook | feels like proof it's broken. It |  | the counter reaches 10 losses in a row; a red BROKEN? stamp slams onto the screen; the camera moves closer | isn't ten in a row proof it's broken? |  |
| 27–30 s | body2 | isn't. Over a hundred trades, that happens to |  | BROKEN? is struck through on 'It isn't'; the screen turns into 100 trades filling cell by cell; the run of ten lights up in amber | how often does a run like that happen? |  |
| 30–33 s | body2 | it 98% of the time. You'll throw |  | the 98% panel pops up under the screen; then the camera sweeps back down to your table | payoff: 98%; new question: so why do I quit it? |  |
| 33–36 s | lesson | ten times for a six and never leave the table. |  | you throw ten times in a row, the die hopping, a throw counter over you (throw 1 to 10); the top row of the panel fills with ten amber dots | will a six come? I stay at the table |  |
| 36–39 s | lesson | But after ten losing trades, you walk away. |  | the second row fills with ten red trades; on 'walk away' a dashed 11th slot appears, then it turns green: the 11th was its six | so was I just unlucky, or did I leave too soon? |  |
| 39–42 s | lesson | Maybe you were never cursed. Maybe you just |  | the last card: Maybe, You were never cursed; your die goes up again in a slow tumble over the board | will this throw be the six? |  |
| 42–45 s | lesson | walked away before your six. |  | the second line, You left before your six; the die lands on SIX, a yellow piece hops out of your corner, everyone cheers | payoff: the six comes to the one who stays; the hook (cursed?) is closed |  |
| 45–46 s | end card | (no words) |  | the check line fades in, then the amber pointer foot opens (Run your own numbers) | the check to take away, and where to run the numbers |  |

Keyframes for the sheet: `node render.mjs keys 0,0.5,1,1.6,2.3,3.2,4.5,6,7.5,9,10.5,12,13.5,15,16.5,18,19.5,21,22.5,24,25.5,27,28.5,30,31.5,33,34.5,36,37.5,39,40.5,42,43.5,45 frames/k`
