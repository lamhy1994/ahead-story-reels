# Stay check

Fill `picture` and `stay` for every row while looking at the keyframe sheet (two frames a row: the times are below).
A row where nothing visibly changes, or where no question is open and nothing lands, is where a viewer swipes: rewrite, cut or move something until it has both.
Every warning needs a fix or a reason in `note`. `python3 staycheck.py --check` must print OK before posting.

| time | part | said | warning | picture: what visibly changes | stay: the question still open, or the payoff that lands | note: what you changed, or why the warning is fine |
|---|---|---|---|---|---|---|
| 0–3 s | hook | Pizza night, and you're sure two pizzas beat one big one. | dense (11 words); 3+ numbers | frame 0: the terrace in gold light, the waiter walking in, the chef behind the counter; your bubble '2 > 1 ✓' pops at 1.2 s, your two pizzas drop on your table at 1.5 s, the camera pushes in, the big one drops next door on 'big' with its 18″ tag | don't two pizzas beat one? (the hook) | dense: the hook is one cold-open line at 161 wpm, and the picture carries it (two pizzas land on 'two', the big one on 'big'); 3+ numbers: they are 'two' and 'one' said as words, no figures on screen |
| 3–6 s | hook | You make the same mistake every time you trade. |  | the camera leaves the tables and rises to the menu board, which turns into a price chart; chip 'same mistake · your trades' | what mistake do I make when I trade? |  |
| 6–9 s | lock | Here's why. One 18-inch pizza |  | the camera drops over the tables, almost top-down: your two smalls against their one big, tags 2 × 12″ and 18″; the panel opens on one 18″ = 254 in² | why, then? how can one hold more than two? |  |
| 9–12 s | body1 | holds more than two 12-inch ones. Your eye |  | the two 12″ circles pop into the panel and count up to 226 in²; a ✓ lands on 254 | how can one hold more? (the numbers land, the reason doesn't yet) |  |
| 12–15 s | body1 | reads the width. But a pizza grows width times |  | width arrows across the three circles, '×1.5 wide', then square tiles fill the big pizza, '×2.25 pizza' | so what has that got to do with my trades? |  |
| 15–18 s | body1 | width. Money multiplies the same way. Up 10%, |  | the camera flies over the shop to the board: YOUR MONEY drawn as a pizza, a line starts up, '+10%' | money multiplies how? |  |
| 18–21 s | body1 | then down 10, and you're down one. |  | the line turns down, '−10%', a thin slice flies off the money pizza, '−1%' | only one percent, so what? |  |
| 21–24 s | body1 | Then 20 each way, and you're down four. |  | the board redraws with a bigger swing, '+20%' then '−20%', and a slice four times wider flies off, '−4%' | and when the swing is big? |  |
| 24–27 s | body1 | But fall 50%, bounce 50, and it feels |  | the music stops and the camera swings in low and close on the board; the line crashes to '−50%' and climbs '+50%'; an 'EVEN?' stamp | aren't I even, then? (the rehook) |  |
| 27–30 s | rehook | even. You're down a quarter. Twice |  | chip 'feels like proof'; then a quarter of the money pizza drops out and '−25%' lands big over the board | the payoff lands (a quarter gone); why didn't I see that? |  |
| 30–33 s | lesson | the width, four times the pizza. Twice the swing, four | 3+ numbers | the camera comes down to you as you turn to face us; the panel builds: twice the width → 4× pizza, then twice the swing → 4× loss (one red tile becomes four) | the payoff: the same square on both sides; so what was happening to my coin? | 3+ numbers: 'twice/four/twice/four' is the line with the same number on both sides; the panel shows each pair as a picture (a circle twice as wide, one tile becoming four) |
| 33–36 s | lesson | times the loss. Maybe your coin wasn't falling. |  | sunset; the panel gives way to the last card 'Maybe / Your coin wasn't falling.'; the camera eases in on you and your two pizzas | if it wasn't falling, what was it? |  |
| 36–39 s | lesson | Maybe the swings were eating it, slice by slice. |  | dusk; your own pizzas lose a slice on 'eating', 'slice', 'by', 'slice' (they fly off one by one); the card's second line comes up | the payoff: the swings ate it, slice by slice (closes the hook's two-against-one) |  |
| 39–41 s | lesson | (no words) |  | the last slices go, the string lights glow, the check line fades in under the card | the check to keep: swing × swing is what one round trip costs |  |

Keyframes for the sheet: `node render.mjs keys 0,0.5,1,1.6,2.3,3.2,4.5,6,7.5,9,10.5,12,13.5,15,16.5,18,19.5,21,22.5,24,25.5,27,28.5,30,31.5,33,34.5,36,37.5,39,40.5 frames/k`
