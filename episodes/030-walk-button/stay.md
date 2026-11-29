# Stay check

Fill `picture` and `stay` for every row while looking at the keyframe sheet (two frames a row: the times are below).
A row where nothing visibly changes, or where no question is open and nothing lands, is where a viewer swipes: rewrite, cut or move something until it has both.
Every warning needs a fix or a reason in `note`. `python3 staycheck.py --check` must print OK before posting.

| time | part | said | warning | picture: what visibly changes | stay: the question still open, or the payoff that lands | note: what you changed, or why the warning is fine |
|---|---|---|---|---|---|---|
| 0–3 s | hook | What if the crossing button you keep pressing does nothing? |  | the whole crossing in sun: the last walkers hurry off it, you hurry in from the right and press; at 1.5 s the walk light turns to a steady red hand ('red · just missed it'), the cars start at 2 s, the camera pushes in to you | what if the button you keep pressing does nothing? you keep pressing anyway |  |
| 3–6 s | hook | You press the same button when you trade. |  | close on your hand on the button, the wait lamp lighting on each press; the camera rises to the billboard over the road, which wipes from a weather ad to a price chart ('the same button · when you trade') | what can a crossing button have to do with trading? |  |
| 6–9 s | lock | Here's why. In New York, three |  | the chart starts ticking; the camera swoops back down to the button and your hand; the '3 in 4' board opens on 'three' | 'here's why' promises the answer: three what? |  |
| 9–12 s | body1 | crossing buttons in four did nothing. The lights ran |  | four buttons on the board, three crossed out; the button's front plate swings open and a cut red wire drops out ('not connected'); the camera turns to the signal cabinet and its door opens | payoff: the buttons did nothing. Then what changes the light? |  |
| 12–15 s | body1 | on a timer. So when you trade, the price is |  | inside the cabinet a timer dial, green wedge and moving hand ('the timer', '32 s'); the camera rises to the chart over the red hand ('the price · is the light') | payoff: a timer. Now: how is the price the light? |  |
| 15–18 s | body1 | the light. You tap, refresh, and move your stop. |  | you in front of the chart, pressing three times ('tap', 'refresh', 'move stop'); a dashed STOP line moves down; an amber mark under the chart for every press | will your pressing move it? |  |
| 18–21 s | body1 | Then it moves, and it feels like you moved it. |  | a big green candle jumps; amber dots run from your button up to it ('you did that?') | did you? |  |
| 21–24 s | body1 | But it went green right after you pressed. |  | in on the chart: two presses, and twice a green candle lands right after; dots fly up from your button ('green · right after you pressed'); the music stops for a breath | rehook: surely that is proof? |  |
| 24–27 s | rehook | That feels like proof. It isn't. In |  | the camera drops from the chart past the red hand to your button; the plate swings open again on the loose wire ('it isn't · the wire is loose'); the dial at 17 s | payoff: it isn't. So what does all the pressing cost? |  |
| 27–30 s | body2 | one study, investors who went online traded |  | up over the crossing at golden hour; the study card: '1,607 investors · 1990s', phone → online, 'traded more' | what happened to them? |  |
| 30–33 s | body2 | more. They fell behind the market by more than three |  | two lines draw on the card, the market pulling away from 'them, online'; the red gap; the sky turns to sunset | behind by how much? |  |
| 33–36 s | body2 | percent a year. Ten presses won't make |  | '3%+ a year behind the market' and the source; down to you at the button: ten fast presses, ten amber dots, the dial keeping its own pace | payoff: 3% a year. Will ten presses help? |  |
| 36–39 s | lesson | it green sooner. Ten more trades won't either. |  | 'green still comes on the timer'; the second row fills red for ten trades; 'the price still moves on its own' | the same number on both sides: what is left? |  |
| 39–42 s | lesson | Maybe you were never steering. Maybe |  | dusk; the camera pulls back from you, still at the button; the last card's first line; the dial at 2 s | the felt line lands: you were never steering |  |
| 42–45 s | lesson | you were just pressing the button. |  | night; the cars stop; you press once more and the walk light comes on by itself (the dial: WALK); everyone starts to cross; the card's second line | payoff: the light came on the timer, right after your press |  |
| 45–46 s | end card | (no words) |  | you step off with the crowd; the check line fades in: 'Before you press: what happens if you don't?' | time to read the check and screenshot it |  |

Keyframes for the sheet: `node render.mjs keys 0,0.5,1,1.6,2.3,3.2,4.5,6,7.5,9,10.5,12,13.5,15,16.5,18,19.5,21,22.5,24,25.5,27,28.5,30,31.5,33,34.5,36,37.5,39,40.5,42,43.5,45 frames/k`
