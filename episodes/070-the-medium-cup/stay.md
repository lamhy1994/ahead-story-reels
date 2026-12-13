# Stay check

Fill `picture` and `stay` for every row while looking at the keyframe sheet (two frames a row: the times are below).
A row where nothing visibly changes, or where no question is open and nothing lands, is where a viewer swipes: rewrite, cut or move something until it has both.
Every warning needs a fix or a reason in `note`. `python3 staycheck.py --check` must print OK before posting.

| time | part | said | warning | picture: what visibly changes | stay: the question still open, or the payoff that lands | note: what you changed, or why the warning is fine |
|---|---|---|---|---|---|---|
| 0–3 s | hook | Cinema night: you order the medium, whatever size the |  | the cashier hands you a medium (the cup is in the air on frame 0), the camera drops down the two lines as a medium pops into every hand, then swings up to the four display cups, which grow on "whatever size" | whatever size? don't I pick it for its size? |  |
| 3–6 s | hook | medium is. You do the same thing every time you trade. | dense (11 words) | SMALL / MEDIUM / LARGE / GIANT pop over the display cups; on "same" a slider rail rises under them with 1x / 25x / 50x / 100x, amber chip "same thing · when you trade" | what same thing? what has a drink got to do with my trading? | dense: two short sentences, the second carried by the slider rising under the cups; fine |
| 6–9 s | lock | Here's why. You skip the smallest |  | the camera flies up over the lobby (a medium in every hand), then back to the shelf: the small cup greys out with ✕ SKIP | why, then? which size do I really pick? |  |
| 9–12 s | body1 | and the biggest, so the menu picks your size. Take |  | the giant cup greys out with ✕ SKIP, the medium lights up ("the menu picks your size"); you turn and walk away from the counter | how much does the menu really decide? |  |
| 12–15 s | body1 | away the cup below yours, and nearly one buyer in four | dense (11 words) | the small cup shrinks off the shelf, "yours · now the smallest" over the medium; then the crowd, and a board of 100 dots fills 23 amber | so what's my menu when I trade? | dense: the number lands on the dots board as it is said, in one breath; fine |
| 15–18 s | body1 | sizes up. Your leverage slider runs to |  | four people in the crowd jump to a large cup ("▲ sized up"); back at the shelf the small cup pops back and the slider fills amber towards 100x | so what do I pick? |  |
| 18–21 s | body1 | a hundred. So 25 feels like a medium. |  | 100x flashes red over the giant cup; the knob slides from 1x to 25x under the medium; "25x · feels like a medium" | isn't a medium the safe one? |  |
| 21–24 s | body1 | But the price never reads the menu. |  | the lights go down and the camera tilts up to the big screen: a price line starts across one week; chip "the price never reads the menu" | then what does the price do? (the rehook opens the biggest question) |  |
| 24–27 s | rehook | At 25 times, a 4% drop takes |  | "25x" tag over the medium; on the screen the price falls through the dashed −4% line and turns red | what does a 4% drop do at 25x? |  |
| 27–30 s | body2 | everything you put in. A coin moving 3% |  | the camera drops to the medium cup: it drains to empty and goes grey; board "4% × 25 = 100% of what you put in"; the screen splits into ten weeks | how often does a 4% drop happen? |  |
| 30–33 s | body2 | a day does that within a week, six times in ten. | dense (11 words) | week after week turns red with ✕ as its line touches −4%: six of ten; strip "−4% within a week: 6 weeks in 10" | then why did 25 feel so small? | dense: the screen counts the weeks off as they are said; fine |
| 33–36 s | body2 | 4% of your drink is a sip. At 25 |  | close on you in the lobby: you lift your cup and sip; the bar "your drink" drops to 96% | so what's 4% at 25x? |  |
| 36–39 s | lesson | times, it's the whole cup. Maybe |  | your cup empties in one go with a low hit; the bar "at 25x" falls to 0%; the last card comes up | so who picked 25? |  |
| 39–42 s | lesson | you never chose 25. Maybe the menu did. |  | night falls and the camera pulls back: the lobby empties into the film, you alone, the empty medium on the shelf, the knob still on 25x; the card's second line | payoff: the menu picked it (closes the hook's question) |  |
| 42–44 s | lesson | (no words) |  | the check line fades in under the card; the last people leave; the ten weeks glow on the screen | the check to keep: 100 ÷ leverage = the % drop that ends it |  |

Keyframes for the sheet: `node render.mjs keys 0,0.5,1,1.6,2.3,3.2,4.5,6,7.5,9,10.5,12,13.5,15,16.5,18,19.5,21,22.5,24,25.5,27,28.5,30,31.5,33,34.5,36,37.5,39,40.5,42,43.5 frames/k`
