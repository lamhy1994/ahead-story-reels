# Stay check

Fill `picture` and `stay` for every row while looking at the keyframe sheet (two frames a row: the times are below).
A row where nothing visibly changes, or where no question is open and nothing lands, is where a viewer swipes: rewrite, cut or move something until it has both.
Every warning needs a fix or a reason in `note`. `python3 staycheck.py --check` must print OK before posting.

| time | part | said | warning | picture: what visibly changes | stay: the question still open, or the payoff that lands | note: what you changed, or why the warning is fine |
|---|---|---|---|---|---|---|
| 0–3 s | hook | At your garage sale, every offer feels like an |  | Frame 0: the street of garage sales in morning light, a buyer already turning your $7 mug in her hands, two more walking in, one at the boxes, you behind the table; at 1.5 s three OFFER bubbles pop ($2? $3? $1?), a red ✕ after each, the camera pushes in | Why does every offer feel like an insult? (the $7 tag against $2, $3, $1) |  |
| 3–6 s | hook | insult. That's also why you're still holding |  | “insult”: the camera pulls back over the street as the buyers walk off; then close on you as you pick the mug up off the table and keep it | The jump: what has a garage sale got to do with your worst trade? |  |
| 6–9 s | lock | your worst trade. Here's why. In one study, |  | Your garage door wipes into a screen: YOU BOUGHT HERE, a red line falling, YOUR TRADE · STILL OPEN; on “Here's why” the camera flies up over the road and desks start popping up on it | Here's why: the reason is coming |  |
| 9–12 s | body1 | some students were handed a mug. Owners |  | A class of 20 students at desks fills the road; amber mugs drop onto every other desk; the board opens (“owners asked”) | What did the owners ask for the mug? |  |
| 12–15 s | body1 | asked about seven dollars to sell it. To everyone |  | $7 tags pop over every owner and on the board; on “everyone” the camera swings and everyone without a mug hops | And everyone else? |  |
| 15–18 s | body1 | else, the same mug was worth about three. |  | All the owners' mugs bounce on “same mug”; white $3 tags pop over the others and $3 lands on the board under $7 | Payoff: same mug, more than twice the price once it's yours | Weakest row before the fix: a camera swing and a faint glow, with the $3 only at the very end. Fixed: the others hop on “everyone”, the mugs bounce on “same”, then the $3 tags |
| 18–21 s | body1 | A trade works the same way. So once it's yours, |  | The class pops away and the camera drops back to your garage-door screen; the dashed amber YOUR PRICE line draws across the top | How does a trade do the same thing? |  |
| 21–24 s | body1 | the market's price feels like an insult. |  | THE MARKET'S PRICE box appears by the last price; on “insult” it flashes red, a ✕ pops and you shake your head, exactly as at the table | Payoff: the market's price is the buyer's $3 |  |
| 24–27 s | body1 | But holding feels like believing in it. It |  | Rehook: the music stops; close on you hugging the mug as it glows warm; the chip “it feels like believing in it” | It feels like belief. It isn't: then what is it? |  |
| 27–30 s | rehook | isn't. One class was handed mugs, another |  | “It isn't”: the glow cuts out and the camera flies straight up over the whole street; the desks pop up again; mugs drop onto the left half (CLASS 1 · HANDED MUGS) | What happens when the mugs are handed out at random? |  |
| 30–33 s | body2 | chocolate bars. Nine in ten kept whatever |  | Chocolate bars drop onto the right half (CLASS 2 · HANDED CHOCOLATE); the 89% / 90% board; one student in each class swaps (the item flies off, the other drops in) | Payoff coming: who keeps what? |  |
| 33–36 s | body2 | they got. You'd never pay seven dollars for |  | Nine in ten items glow (kept), SWAPPED tags over the two who traded; the camera swoops back down to you and the mug; a PAY $7? bubble pops | Payoff: people keep whatever they were handed. Now: you'd never pay seven... |  |
| 36–39 s | lesson | that mug, or open that trade today. You just |  | A ✕ on PAY $7?; the camera turns to the screen: OPEN THIS TRADE TODAY? and a big red NO on “today”; the light turns to sunset | Then why are you still holding both? |  |
| 39–42 s | lesson | won't let either go. Maybe it was never worth |  | The screen: YOUR TRADE / STILL OPEN, blinking; you shake your head on “go”; the camera pulls back as dusk falls; the last card appears (Maybe / It was never worth more.) | The felt line lands |  |
| 42–45 s | lesson | more. Maybe it was just yours. |  | Dusk: the string lights over your garage come on; the card's second line “It was just yours.”; you alone at the table with the mug | Payoff: it was never worth more, it was just yours |  |
| 45–46 s | end card | (no words) |  | The check line fades in under the card: “Before you hold: would you open it today?” | Something to use: the check |  |

Keyframes for the sheet: `node render.mjs keys 0,0.5,1,1.6,2.3,3.2,4.5,6,7.5,9,10.5,12,13.5,15,16.5,18,19.5,21,22.5,24,25.5,27,28.5,30,31.5,33,34.5,36,37.5,39,40.5,42,43.5,45 frames/k`
